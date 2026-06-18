import { Rule, InferenceContext } from '../types';

export const priorityRules: Rule[] = [
  {
    id: 'R_CRITICAL_GAS',
    name: 'Fuga de Gas o Humo',
    description: 'El cliente reporta una situación de alto riesgo como fuga de gas o humo.',
    priorityScore: 100,
    condition: (ctx: InferenceContext) => 
      ctx.extractedData?.riesgo_critico === true || 
      (!ctx.extractedData && (ctx.normalizedMessage.includes('gas') || ctx.normalizedMessage.includes('humo')))
  },
  {
    id: 'R_HIGH_POWER',
    name: 'Fallo de Encendido',
    description: 'El electrodoméstico no enciende en absoluto.',
    priorityScore: 50,
    condition: (ctx: InferenceContext) => 
      ctx.extractedData?.falla_encendido === true || 
      (!ctx.extractedData && (ctx.normalizedMessage.includes('no enciende') || ctx.normalizedMessage.includes('no prende')))
  },
  {
    id: 'R_WARRANTY_ACTIVE',
    name: 'Garantía Activa',
    description: 'El producto se encuentra dentro del periodo de garantía.',
    priorityScore: 20,
    condition: (ctx: InferenceContext) => ctx.isWarrantyActive === true
  },
  {
    id: 'R_CLIENT_VIP',
    name: 'Cliente Frecuente',
    description: 'El cliente es considerado frecuente (VIP).',
    priorityScore: 10,
    condition: (ctx: InferenceContext) => ctx.clientType === 'FRECUENTE'
  },
  {
    id: 'R_GENERAL_QUERY',
    name: 'Consulta General',
    description: 'Es solo una consulta general o de horarios.',
    priorityScore: 5,
    condition: (ctx: InferenceContext) => 
      ctx.category === 'Consulta general'
  }
];
