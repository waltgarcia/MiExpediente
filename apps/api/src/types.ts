export type Role = "medico" | "enfermeria" | "administrativo";

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export interface Patient {
  id: string;
  expedienteId: string;
  fullName: string;
  age: number;
  diagnosis: string;
  location: string;
  allergies: string[];
  contact: string;
}

export type NoteType = "evolucion" | "urgencias" | "postoperatoria";

export interface VitalSigns {
  heartRate?: number;
  respiratoryRate?: number;
  bloodPressure?: string;
  temperature?: number;
  oxygenSat?: number;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  type: NoteType;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string;
  createdByName: string;
  signature: boolean;
  diagnosis: string;
  treatment: string;
  prognosis?: "bueno" | "reservado" | "malo";
  motive?: string;
  destination?: string;
  findings?: string;
  incidents?: string;
  gauzeCount?: "correcto" | "incorrecto";
  evolutionText?: string;
  vitalSigns: VitalSigns;
  offlineOrigin?: boolean;
}

export interface AuditEvent {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}
