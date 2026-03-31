import express from "express";
import cors from "cors";
import helmet from "helmet";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { authRequired, roleRequired, signToken } from "./auth.js";
import { appendAudit, auditEvents, notes, patients, users } from "./data.js";
import { noteSchema, validateNomRules } from "./validation.js";

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "miexpediente-api" });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  const user = users.find((item) => item.email.toLowerCase() === (email || "").toLowerCase());
  if (!user) {
    res.status(401).json({ message: "Credenciales invalidas" });
    return;
  }

  const isValid = await bcrypt.compare(password || "", user.passwordHash);
  if (!isValid) {
    res.status(401).json({ message: "Credenciales invalidas" });
    return;
  }

  const token = signToken({ sub: user.id, name: user.fullName, role: user.role });
  appendAudit(user.id, user.fullName, "login");

  res.json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  });
});

app.get("/patients", authRequired, (req, res) => {
  const actor = (req as express.Request & { user: { sub: string; name: string; role: string } }).user;
  appendAudit(actor.sub, actor.name, "patients.list");
  res.json({ items: patients });
});

app.get("/patients/:patientId/record", authRequired, (req, res) => {
  const actor = (req as express.Request & { user: { sub: string; name: string; role: string } }).user;
  const patient = patients.find((item) => item.id === req.params.patientId);

  if (!patient) {
    res.status(404).json({ message: "Paciente no encontrado" });
    return;
  }

  appendAudit(actor.sub, actor.name, "record.view", { patientId: patient.id });
  res.json({
    patient,
    sections: {
      historiaClinica: "Resumen colapsable en esta iteracion",
      procedimientos: "Modulo pre/trans/post operatorio base",
      enfermeria: "Signos vitales y administracion",
      estudios: "Laboratorio y gabinete",
      documentosLegales: "Consentimientos y egresos"
    }
  });
});

app.get("/patients/:patientId/notes", authRequired, (req, res) => {
  const actor = (req as express.Request & { user: { sub: string; name: string; role: string } }).user;
  const type = String(req.query.type || "").trim();

  let items = notes.filter((item) => item.patientId === req.params.patientId);
  if (type) {
    items = items.filter((item) => item.type === type);
  }

  appendAudit(actor.sub, actor.name, "notes.list", { patientId: req.params.patientId, filterType: type || null });
  res.json({ items });
});

app.post("/notes", authRequired, roleRequired("medico", "enfermeria"), (req, res) => {
  const actor = (req as express.Request & { user: { sub: string; name: string; role: string } }).user;
  const parsed = noteSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Payload invalido", details: parsed.error.flatten() });
    return;
  }

  const patient = patients.find((item) => item.id === parsed.data.patientId);
  if (!patient) {
    res.status(404).json({ message: "Paciente no encontrado" });
    return;
  }

  const nomErrors = validateNomRules(parsed.data);
  if (nomErrors.length > 0) {
    res.status(422).json({ message: "Validacion NOM-004", errors: nomErrors });
    return;
  }

  const note = {
    id: uuid(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdByUserId: actor.sub,
    createdByName: actor.name,
    ...parsed.data
  };

  notes.unshift(note);
  appendAudit(actor.sub, actor.name, "notes.create", { patientId: note.patientId, type: note.type });
  res.status(201).json({ item: note });
});

app.post("/sync/notes", authRequired, roleRequired("medico", "enfermeria"), (req, res) => {
  const actor = (req as express.Request & { user: { sub: string; name: string; role: string } }).user;
  const payload = req.body as { notes?: unknown[] };

  const incoming = Array.isArray(payload.notes) ? payload.notes : [];
  const accepted: string[] = [];
  const rejected: Array<{ index: number; reason: string }> = [];

  incoming.forEach((raw, index) => {
    const parsed = noteSchema.safeParse(raw);
    if (!parsed.success) {
      rejected.push({ index, reason: "Payload invalido" });
      return;
    }

    const nomErrors = validateNomRules(parsed.data);
    if (nomErrors.length > 0) {
      rejected.push({ index, reason: nomErrors.join("; ") });
      return;
    }

    const note = {
      id: uuid(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdByUserId: actor.sub,
      createdByName: actor.name,
      ...parsed.data
    };

    notes.unshift(note);
    accepted.push(note.id);
  });

  appendAudit(actor.sub, actor.name, "notes.sync", { accepted: accepted.length, rejected: rejected.length });
  res.json({ accepted, rejected });
});

app.get("/audit", authRequired, roleRequired("administrativo"), (_req, res) => {
  res.json({ items: auditEvents.slice(0, 200) });
});

app.listen(PORT, () => {
  console.log(`API lista en http://localhost:${PORT}`);
});
