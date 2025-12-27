/**
 * Storage Service
 * Handles local persistence of handoff data
 * Uses localStorage for MVP, ready to migrate to backend
 */

interface SavedHandoff {
  unitId: string;
  unitName: string;
  handoffText: string;
  improvedPass: string;
  clinicalNote: string;
  whatsappNote: string;
  timestamp: Date;
  role: string;
}
const STORAGE_PREFIX = 'carepass';
class StorageService {
  private getKey(unitId: string): string {
    return `${STORAGE_PREFIX}:lastPass:${unitId}`;
  }
  saveHandoff(unitId: string, data: Omit<SavedHandoff, 'timestamp'>): void {
    const savedData: SavedHandoff = {
      ...data,
      timestamp: new Date()
    };
    try {
      localStorage.setItem(this.getKey(unitId), JSON.stringify(savedData));
      console.log('[Storage] Handoff saved for unit:', unitId);
    } catch (error) {
      console.error('[Storage] Error saving handoff:', error);
    }
  }
  loadHandoff(unitId: string): SavedHandoff | null {
    try {
      const data = localStorage.getItem(this.getKey(unitId));
      if (!data) return null;
      const parsed = JSON.parse(data);
      parsed.timestamp = new Date(parsed.timestamp);
      return parsed;
    } catch (error) {
      console.error('[Storage] Error loading handoff:', error);
      return null;
    }
  }
  clearHandoff(unitId: string): void {
    try {
      localStorage.removeItem(this.getKey(unitId));
      console.log('[Storage] Handoff cleared for unit:', unitId);
    } catch (error) {
      console.error('[Storage] Error clearing handoff:', error);
    }
  }
  getTimeSinceLastSave(unitId: string): string | null {
    const saved = this.loadHandoff(unitId);
    if (!saved) return null;
    const now = new Date();
    const diff = now.getTime() - saved.timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'hace menos de 1 minuto';
    if (minutes === 1) return 'hace 1 minuto';
    if (minutes < 60) return `hace ${minutes} minutos`;
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return 'hace 1 hora';
    return `hace ${hours} horas`;
  }
}
export const storage = new StorageService();