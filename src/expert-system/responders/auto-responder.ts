import { ClassificationResult } from '../types';
import { responses } from '../knowledge-base/dictionary';

export class AutoResponderService {
  shouldAutoRespond(classification: ClassificationResult): { isAutoResponded: boolean; suggestedResponse?: string } {
    // Si la confianza es alta (>= 0.8) y tenemos una respuesta predefinida
    if (classification.confidence >= 0.8) {
      if (classification.category === 'Consulta general' && responses.horarios) {
        return { isAutoResponded: true, suggestedResponse: responses.horarios };
      }
      if (classification.category === 'Devolución' && responses.devolucion) {
        return { isAutoResponded: true, suggestedResponse: responses.devolucion };
      }
    }
    
    // Si no, sugerimos la por defecto pero no auto-respondemos
    return { isAutoResponded: false, suggestedResponse: responses.default };
  }
}
