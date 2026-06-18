"use server";

import { prisma } from "@/core/infrastructure/prisma";
import { revalidatePath } from "next/cache";

export async function deleteAllTickets() {
  try {
    // Eliminar registros relacionados primero para evitar error P2003 (Foreign Key Constraint)
    await prisma.message.deleteMany({});
    await prisma.decisionHistory.deleteMany({});
    
    // Luego eliminar los tickets
    await prisma.ticket.deleteMany({});
    
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Error deleting all tickets:", error);
    return { success: false, error: "Error interno del servidor" };
  }
}
