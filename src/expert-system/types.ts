export type PriorityLevel = 'CRITICA' | 'ALTA' | 'MEDIA' | 'BAJA';

export interface Rule {
  id: string;
  name: string;
  description: string;
  priorityScore: number;
  condition: (context: InferenceContext) => boolean;
}

export interface InferenceContext {
  message: string;
  normalizedMessage: string;
  product?: string;
  category?: string;
  isWarrantyActive?: boolean;
  clientType?: string; // e.g. FRECUENTE
  extractedData?: Record<string, any>; // Agregado para el modelo Híbrido
}

export interface ClassificationResult {
  category: string;
  confidence: number;
}

export interface InferenceResult {
  classification: string;
  priority: PriorityLevel;
  priorityScore: number;
  isAutoResponded: boolean;
  suggestedResponse?: string;
  rulesApplied: string[];
  explanation: string[];
}
