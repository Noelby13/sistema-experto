import { prisma } from '../infrastructure/prisma';
import { InferenceEngine } from '../../expert-system/inference-engine/engine';
import { TicketData } from '../domain/ticket.types';
import { LlmService } from '../infrastructure/llm.service';

export class TicketUseCases {
  private engine = new InferenceEngine();
  private llmService = new LlmService();

  async processIncomingMessage(userId: string, content: string, productId?: string, ticketId?: string) {
    // 1. Obtener información del producto para el contexto si existe
    let category;
    let isWarrantyActive = false;
    
    if (productId) {
      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (product) {
        category = product.category;
        // Lógica simplificada de garantía: si se creó hace menos de 1 año
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        isWarrantyActive = product.createdAt > oneYearAgo;
      }
    }

    // 1.5 Obtener historial si existe el ticket
    let history: {role: string, content: string}[] = [];
    if (ticketId) {
      const existingTicket = await prisma.ticket.findUnique({
        where: { id: ticketId },
        include: { messages: { orderBy: { createdAt: 'asc' } } }
      });
      if (existingTicket) {
        history = existingTicket.messages.map(m => ({
          role: m.sender === 'CLIENT' ? 'user' : 'assistant',
          content: m.content
        }));
      }
    }

    // 2. Extraer datos con el LLM (Híbrido Secuencial) pasando el historial
    const llmResult = await this.llmService.processMessage(content, history);

    // 3. Ejecutar Sistema Experto inyectando extractedData
    const inferenceResult = this.engine.evaluate(content, {
      product: productId,
      category,
      isWarrantyActive,
      extractedData: llmResult.extracted_data
    });

    // 4. Actualizar o Crear el Ticket en base de datos
    let ticket;
    if (ticketId) {
      // Agregar mensajes al ticket existente
      ticket = await prisma.ticket.update({
        where: { id: ticketId },
        data: {
          classification: inferenceResult.classification,
          priority: inferenceResult.priority,
          priorityScore: inferenceResult.priorityScore,
          messages: {
            create: [
              { sender: 'CLIENT', content },
              { sender: 'SYSTEM', content: llmResult.reply }
            ]
          },
          decisions: {
            create: {
              action: 'LLM_AND_EVALUATION',
              reason: inferenceResult.explanation.join(' | ') + ` | JSON: ${JSON.stringify(llmResult.extracted_data)}`,
              rulesApplied: JSON.stringify(inferenceResult.rulesApplied)
            }
          }
        },
        include: { messages: true }
      });
    } else {
      ticket = await prisma.ticket.create({
        data: {
          userId,
          productId,
          classification: inferenceResult.classification,
          priority: inferenceResult.priority,
          priorityScore: inferenceResult.priorityScore,
          isAutoResponded: true, // Siempre respondemos con el LLM
          status: 'OPEN', // Podría ser RESOLVED si el LLM resuelve o depende de reglas
          messages: {
            create: [
              { sender: 'CLIENT', content },
              { sender: 'SYSTEM', content: llmResult.reply }
            ]
          },
          decisions: {
            create: {
              action: 'LLM_AND_EVALUATION',
              reason: inferenceResult.explanation.join(' | ') + ` | JSON: ${JSON.stringify(llmResult.extracted_data)}`,
              rulesApplied: JSON.stringify(inferenceResult.rulesApplied)
            }
          }
        },
        include: {
          messages: true
        }
      });
    }

    return ticket;
  }

  async getTicketsForAdmin() {
    return prisma.ticket.findMany({
      include: { 
        user: true, 
        product: true, 
        decisions: { orderBy: { createdAt: 'desc' } } 
      },
      orderBy: [
        { priorityScore: 'desc' },
        { createdAt: 'asc' }
      ]
    });
  }

  async getTicketDetails(ticketId: string) {
    return prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        decisions: { orderBy: { createdAt: 'desc' } },
        user: true,
        product: true
      }
    });
  }
}
