export type UserRole = 'medico' | 'enfermeria' | 'kinesiologia';
export interface User {
  name: string;
  role: UserRole | null;
}
export interface Institution {
  id: string;
  name: string;
}
export interface Unit {
  id: string;
  name: string;
  beds: number;
}
export interface ProcessedHandoff {
  improvedUnitPass: string;
  clinicalNote: string;
  whatsappNote: string;
  warnings: Warning[];
}
export interface Warning {
  bed?: string;
  message: string;
  severity: 'info' | 'suggestion';
  roleSpecific?: UserRole[];
}