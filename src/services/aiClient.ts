import { UserRole } from '../types';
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
interface ClinicalBlock {
  respiratory?: string;
  hemodynamics?: string;
  sedation?: string;
  mobility?: string;
  risks?: string;
  plan?: string;
}

// Process unit handoff with clinical structure and role-specific prioritization
export async function processUnitHandoff(handoffText: string, role: UserRole): Promise<ProcessedHandoff> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  if (!handoffText.trim()) {
    return {
      improvedUnitPass: '',
      clinicalNote: '',
      whatsappNote: '',
      warnings: [{
        message: 'No se ingresó texto para procesar.',
        severity: 'info'
      }]
    };
  }

  // Parse beds from text
  const bedMatches = handoffText.match(/cama\s*\d+|c\d+/gi) || [];
  const uniqueBeds = [...new Set(bedMatches.map(b => b.toLowerCase()))];
  const warnings: Warning[] = [];
  let improvedUnitPass = '';
  let clinicalNote = '';
  let whatsappNote = '';
  if (uniqueBeds.length === 0) {
    // No beds detected - still process but add suggestion
    warnings.push({
      message: 'No se detectaron camas específicas. Considera mencionar "Cama 1", "Cama 2", etc. para mejor organización.',
      severity: 'suggestion'
    });
    improvedUnitPass = `PASE DE UNIDAD\n\n${handoffText}\n\n---\nSugerencia: Estructura por camas para mejor claridad.`;
    clinicalNote = `PASE DE UNIDAD - ${new Date().toLocaleDateString('es-ES')}
Rol: ${getRoleLabel(role)}

${handoffText}

Nota: Pase general sin desglose por cama.`;
    whatsappNote = `📋 PASE DE UNIDAD
${handoffText.slice(0, 250)}${handoffText.length > 250 ? '...' : ''}`;
  } else {
    // Process each detected bed with clinical structure
    const bedData: any[] = [];
    uniqueBeds.forEach(bedName => {
      // Extract content for this bed
      const bedIndex = handoffText.toLowerCase().indexOf(bedName);
      const nextBedIndex = uniqueBeds.map(b => handoffText.toLowerCase().indexOf(b, bedIndex + 1)).filter(i => i > bedIndex).sort((a, b) => a - b)[0] || handoffText.length;
      const bedContent = handoffText.slice(bedIndex, nextBedIndex).trim();

      // Extract patient identification
      const patientName = extractPatientName(bedContent);
      const criticalState = extractCriticalState(bedContent);

      // Analyze clinical blocks
      const blocks = analyzeClinicalBlocks(bedContent);

      // Generate role-specific warnings
      generateRoleWarnings(bedName, blocks, role, warnings);
      bedData.push({
        bed: bedName,
        content: bedContent,
        patientName,
        criticalState,
        blocks
      });
    });

    // Generate improved unit pass with clinical structure
    improvedUnitPass = bedData.map(bed => {
      const bedTitle = bed.bed.toUpperCase();
      const patient = bed.patientName ? ` - ${bed.patientName}` : '';
      const state = bed.criticalState ? ` · ${bed.criticalState}` : '';
      let structured = `${bedTitle}${patient}${state}\n\n`;

      // Add clinical blocks based on role priority
      const orderedBlocks = getOrderedBlocks(bed.blocks, role);
      orderedBlocks.forEach(([key, value]) => {
        if (value) {
          structured += `${getBlockLabel(key)}: ${value}\n`;
        }
      });
      return structured;
    }).join('\n---\n\n');

    // Generate clinical note (HCE format)
    clinicalNote = `PASE DE UNIDAD - ${new Date().toLocaleDateString('es-ES')}
Rol: ${getRoleLabel(role)}

${bedData.map(bed => {
      const bedTitle = bed.bed.toUpperCase();
      const patient = bed.patientName ? ` - ${bed.patientName}` : '';
      const state = bed.criticalState ? ` (${bed.criticalState})` : '';
      let note = `${bedTitle}${patient}${state}\n`;
      const orderedBlocks = getOrderedBlocks(bed.blocks, role);
      orderedBlocks.forEach(([key, value]) => {
        if (value) {
          note += `• ${getBlockLabel(key)}: ${value}\n`;
        }
      });
      return note;
    }).join('\n')}`;

    // Generate WhatsApp format
    whatsappNote = bedData.map(bed => {
      const bedTitle = bed.bed.toUpperCase();
      const patient = bed.patientName ? ` - ${bed.patientName}` : '';
      const state = bed.criticalState ? `\n📋 ${bed.criticalState}` : '';
      const keyInfo = getKeyInfoForRole(bed.blocks, role);
      return `🏥 ${bedTitle}${patient}${state}\n${keyInfo}`;
    }).join('\n\n');
  }
  return {
    improvedUnitPass,
    clinicalNote,
    whatsappNote,
    warnings
  };
}

// Helper functions
function extractPatientName(content: string): string {
  // Look for common patterns: "Apellido", "Paciente X", etc.
  const patterns = [/(?:paciente|pac|pt)\s+([a-záéíóúñ]+)/i, /^[a-záéíóúñ]+(?=\s|,|\.|\n)/i];
  for (const pattern of patterns) {
    const match = content.match(pattern);
    if (match) return match[1] || match[0];
  }
  return '';
}
function extractCriticalState(content: string): string {
  const states = ['sdra', 'shock séptico', 'shock', 'sepsis', 'neumonía', 'insuficiencia respiratoria', 'postoperatorio', 'trauma'];
  const lowerContent = content.toLowerCase();
  for (const state of states) {
    if (lowerContent.includes(state)) {
      return state.charAt(0).toUpperCase() + state.slice(1);
    }
  }
  return '';
}
function analyzeClinicalBlocks(content: string): ClinicalBlock {
  const blocks: ClinicalBlock = {};

  // Respiratory
  if (/vm|ventilación|respirador|peep|fio2|modo|sat/i.test(content)) {
    blocks.respiratory = extractBlock(content, ['vm', 'ventilación', 'peep', 'fio2', 'sat']);
  }

  // Hemodynamics
  if (/norad|dobu|hemodin|presión|pa|fc|drogas/i.test(content)) {
    blocks.hemodynamics = extractBlock(content, ['norad', 'presión', 'pa', 'fc', 'drogas']);
  }

  // Sedation
  if (/fentanilo|midazolam|propofol|sedación|analgesia/i.test(content)) {
    blocks.sedation = extractBlock(content, ['fentanilo', 'midazolam', 'propofol', 'sedación']);
  }

  // Mobility
  if (/movilización|kinesio|fisio|sedestación|deambula/i.test(content)) {
    blocks.mobility = extractBlock(content, ['movilización', 'kinesio', 'sedestación']);
  }

  // Risks
  if (/riesgo|alerta|complicación|vigilar/i.test(content)) {
    blocks.risks = extractBlock(content, ['riesgo', 'alerta', 'complicación']);
  }

  // Plan
  if (/plan|continuar|evaluar|destete|suspender|iniciar/i.test(content)) {
    blocks.plan = extractBlock(content, ['plan', 'continuar', 'evaluar', 'destete']);
  }
  return blocks;
}
function extractBlock(content: string, keywords: string[]): string {
  const sentences = content.split(/[.;]\s*/);
  const relevant = sentences.filter(s => keywords.some(k => s.toLowerCase().includes(k)));
  return relevant.join('. ').slice(0, 150);
}
function getOrderedBlocks(blocks: ClinicalBlock, role: UserRole): [string, string][] {
  const entries = Object.entries(blocks).filter(([_, v]) => v);

  // Reorder based on role priority
  const priority: Record<UserRole, string[]> = {
    medico: ['respiratory', 'hemodynamics', 'sedation', 'risks', 'plan', 'mobility'],
    kinesiologia: ['respiratory', 'mobility', 'sedation', 'hemodynamics', 'plan', 'risks'],
    enfermeria: ['hemodynamics', 'sedation', 'respiratory', 'mobility', 'risks', 'plan']
  };
  return entries.sort((a, b) => {
    const aIndex = priority[role].indexOf(a[0]);
    const bIndex = priority[role].indexOf(b[0]);
    return aIndex - bIndex;
  });
}
function getBlockLabel(key: string): string {
  const labels: Record<string, string> = {
    respiratory: 'Respiratorio',
    hemodynamics: 'Hemodinamia',
    sedation: 'Sedoanalgesia',
    mobility: 'Movilización',
    risks: 'Riesgos',
    plan: 'Plan'
  };
  return labels[key] || key;
}
function getKeyInfoForRole(blocks: ClinicalBlock, role: UserRole): string {
  const ordered = getOrderedBlocks(blocks, role);
  const top2 = ordered.slice(0, 2);
  return top2.map(([k, v]) => `${getBlockLabel(k)}: ${v.slice(0, 60)}...`).join('\n');
}
function generateRoleWarnings(bedName: string, blocks: ClinicalBlock, role: UserRole, warnings: Warning[]) {
  const bedLabel = bedName.charAt(0).toUpperCase() + bedName.slice(1);
  if (!blocks.respiratory && (role === 'kinesiologia' || role === 'medico')) {
    warnings.push({
      bed: bedName,
      message: `${bedLabel}: Considera agregar parámetros respiratorios.`,
      severity: 'suggestion',
      roleSpecific: ['kinesiologia', 'medico']
    });
  }
  if (!blocks.hemodynamics && role === 'medico') {
    warnings.push({
      bed: bedName,
      message: `${bedLabel}: Podrías incluir estado hemodinámico.`,
      severity: 'suggestion',
      roleSpecific: ['medico']
    });
  }
  if (!blocks.plan && role === 'medico') {
    warnings.push({
      bed: bedName,
      message: `${bedLabel}: Considera agregar plan del día.`,
      severity: 'info',
      roleSpecific: ['medico']
    });
  }
}
function getRoleLabel(role: UserRole): string {
  const labels = {
    medico: 'Médico',
    enfermeria: 'Enfermería',
    kinesiologia: 'Kinesiología'
  };
  return labels[role];
}