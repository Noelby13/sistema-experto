import { faultKeywords } from '../knowledge-base/dictionary';
import { ClassificationResult } from '../types';

export class ClassifierService {
  classify(message: string): ClassificationResult {
    const normalized = message.toLowerCase();

    let bestMatch = 'consulta_general';
    let maxMatches = 0;

    for (const [category, keywords] of Object.entries(faultKeywords)) {
      let matches = 0;
      for (const keyword of keywords) {
        if (normalized.includes(keyword)) {
          matches++;
        }
      }

      if (matches > maxMatches) {
        maxMatches = matches;
        bestMatch = category;
      }
    }

    // Calculamos una confianza muy básica basada en la cantidad de matches
    let confidence = 0;
    if (maxMatches > 1) confidence = 0.9;
    else if (maxMatches === 1) confidence = 0.7;
    else confidence = 0.3; // Default

    // Mapeo simple a nombres bonitos
    const displayNames: Record<string, string> = {
      'soporte_tecnico': 'Soporte técnico',
      'devolucion': 'Devolución',
      'garantia': 'Garantía',
      'consulta_general': 'Consulta general',
      'entrega': 'Entrega'
    };

    return {
      category: displayNames[bestMatch] || 'Consulta general',
      confidence
    };
  }
}
