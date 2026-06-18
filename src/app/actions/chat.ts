"use server";

import { TicketUseCases } from "@/core/application/ticket.use-cases";

// Instancia global (o inyectada) del caso de uso
const ticketUseCases = new TicketUseCases();

export async function submitChatMessage(
  message: string, 
  userId: string = "cl_default_123", // Simplificado para el MVP
  productId?: string,
  ticketId?: string
) {
  try {
    const ticket = await ticketUseCases.processIncomingMessage(userId, message, productId, ticketId);
    
    // Retornamos los mensajes actualizados (del cliente + sistema si auto-respondió)
    return { success: true, ticketId: ticket.id, messages: ticket.messages, isAutoResponded: ticket.isAutoResponded, status: ticket.status };
  } catch (error) {
    console.error("Error processing chat message:", error);
    return { success: false, error: "Error interno del servidor" };
  }
}
