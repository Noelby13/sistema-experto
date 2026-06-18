export interface TicketData {
  id: string;
  userId: string;
  productId?: string | null;
  status: string;
  classification?: string | null;
  priority?: string | null;
  priorityScore: number;
  isAutoResponded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageData {
  id: string;
  ticketId: string;
  sender: string;
  content: string;
  createdAt: Date;
}
