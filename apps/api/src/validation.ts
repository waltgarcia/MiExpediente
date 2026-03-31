import { z } from "zod";

const vitalSignsSchema = z.object({
  heartRate: z.number().min(20).max(240).optional(),
  respiratoryRate: z.number().min(5).max(80).optional(),
  bloodPressure: z.string().min(3).max(20).optional(),
  temperature: z.number().min(30).max(45).optional(),
  oxygenSat: z.number().min(40).max(100).optional()
});

export const noteSchema = z.object({
  patientId: z.string().min(1),
  type: z.enum(["evolucion", "urgencias", "postoperatoria"]),
  diagnosis: z.string().min(3),
  treatment: z.string().min(3),
  signature: z.boolean(),
  prognosis: z.enum(["bueno", "reservado", "malo"]).optional(),
  motive: z.string().optional(),
  destination: z.string().optional(),
  findings: z.string().optional(),
  incidents: z.string().optional(),
  gauzeCount: z.enum(["correcto", "incorrecto"]).optional(),
  evolutionText: z.string().optional(),
  vitalSigns: vitalSignsSchema,
  offlineOrigin: z.boolean().optional()
});

export type NewNotePayload = z.infer<typeof noteSchema>;

export function validateNomRules(payload: NewNotePayload): string[] {
  const errors: string[] = [];

  if (!payload.signature) {
    errors.push("Registro obligatorio: firma del profesional");
  }

  if (payload.type === "urgencias") {
    if (!payload.motive?.trim()) errors.push("Urgencias requiere motivo");
    if (!payload.destination?.trim()) errors.push("Urgencias requiere destino");
    if (!payload.vitalSigns.heartRate || !payload.vitalSigns.respiratoryRate || !payload.vitalSigns.temperature) {
      errors.push("Urgencias requiere signos vitales minimos (FC, FR, Temp)");
    }
  }

  if (payload.type === "evolucion" && !payload.evolutionText?.trim()) {
    errors.push("Nota de evolucion requiere campo de evolucion");
  }

  if (payload.type === "postoperatoria") {
    if (!payload.findings?.trim()) errors.push("Postoperatoria requiere hallazgos");
    if (!payload.gauzeCount) errors.push("Postoperatoria requiere conteo de gasas/compresas");
  }

  return errors;
}
