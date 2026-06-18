import { priorityRules } from '../rules/priority-rules';
import { InferenceContext, PriorityLevel } from '../types';

export class ScoringService {
  evaluateRules(context: InferenceContext) {
    let totalScore = 0;
    const rulesApplied: string[] = [];
    const explanation: string[] = [];

    for (const rule of priorityRules) {
      if (rule.condition(context)) {
        totalScore += rule.priorityScore;
        rulesApplied.push(rule.id);
        explanation.push(`[${rule.id}] ${rule.name} (+${rule.priorityScore}): ${rule.description}`);
      }
    }

    let priority: PriorityLevel = 'BAJA';
    if (totalScore >= 100) {
      priority = 'CRITICA';
    } else if (totalScore >= 50) {
      priority = 'ALTA';
    } else if (totalScore >= 20) {
      priority = 'MEDIA';
    }

    return {
      priority,
      totalScore,
      rulesApplied,
      explanation
    };
  }
}
