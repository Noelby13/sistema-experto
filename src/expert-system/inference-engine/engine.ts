import { ClassifierService } from '../classifiers/classifier.service';
import { ScoringService } from '../prioritizers/scoring.service';
import { AutoResponderService } from '../responders/auto-responder.ts';
import { InferenceContext, InferenceResult } from '../types';

export class InferenceEngine {
  private classifier = new ClassifierService();
  private scorer = new ScoringService();
  private responder = new AutoResponderService();

  public evaluate(rawMessage: string, contextOverrides: Partial<InferenceContext> = {}): InferenceResult {
    // 1. Preparar contexto
    const context: InferenceContext = {
      message: rawMessage,
      normalizedMessage: rawMessage.toLowerCase(),
      ...contextOverrides
    };

    // 2. Clasificar
    let classificationResult;
    if (context.extractedData && context.extractedData.intencion) {
      // Usar la intención extraída por el LLM si está disponible
      const categoryMapping: Record<string, string> = {
        'soporte_tecnico': 'Soporte técnico',
        'devolucion': 'Devolución',
        'garantia': 'Garantía',
        'consulta_general': 'Consulta general',
        'otro': 'Otro'
      };
      const mappedCategory = categoryMapping[context.extractedData.intencion] || 'Otro';
      classificationResult = { category: mappedCategory, confidence: 1.0 };
    } else {
      // Fallback al clasificador clásico basado en reglas simples
      classificationResult = this.classifier.classify(context.message);
    }
    
    context.category = classificationResult.category; // Actualizar contexto con la clasificación

    // 3. Priorizar
    const scoringResult = this.scorer.evaluateRules(context);

    // 4. Determinar Respuesta Automática
    const responseResult = this.responder.shouldAutoRespond(classificationResult);

    return {
      classification: classificationResult.category,
      priority: scoringResult.priority,
      priorityScore: scoringResult.totalScore,
      rulesApplied: scoringResult.rulesApplied,
      explanation: scoringResult.explanation,
      isAutoResponded: responseResult.isAutoResponded,
      suggestedResponse: responseResult.suggestedResponse
    };
  }
}
