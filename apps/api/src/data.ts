import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import type { AuditEvent, ClinicalNote, Patient, User } from "./types.js";

const hash = bcrypt.hashSync("Demo123!", 10);

export const users: User[] = [
  {
    id: "u1",
    fullName: "Dra. Ana Ruiz",
    email: "medico@hospital.local",
    passwordHash: hash,
    role: "medico"
  },
  {
    id: "u2",
    fullName: "Enf. Jose Mendez",
    email: "enfermeria@hospital.local",
    passwordHash: hash,
    role: "enfermeria"
  },
  {
    id: "u3",
    fullName: "Admin Laura Soto",
    email: "admin@hospital.local",
    passwordHash: hash,
    role: "administrativo"
  }
];

export const patients: Patient[] = [
  {
    id: "p1",
    expedienteId: "EXP-0001",
    fullName: "Carlos Hernandez",
    age: 54,
    diagnosis: "Diabetes mellitus tipo 2 descontrolada",
    location: "Cama 12A",
    allergies: ["Penicilina"],
    contact: "Esposa: Maria Hernandez"
  },
  {
    id: "p2",
    expedienteId: "EXP-0002",
    fullName: "Laura Jimenez",
    age: 33,
    diagnosis: "Postoperatorio de colecistectomia",
    location: "Cama 07B",
    allergies: ["Ninguna reportada"],
    contact: "Hermana: Paola Jimenez"
  }
];

export const notes: ClinicalNote[] = [];
export const auditEvents: AuditEvent[] = [];

export function appendAudit(userId: string, userName: string, action: string, metadata?: Record<string, unknown>) {
  auditEvents.unshift({
    id: uuid(),
    userId,
    userName,
    action,
    timestamp: new Date().toISOString(),
    metadata
  });
}
