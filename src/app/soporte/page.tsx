"use client";

import { useState } from "react";
import { Send, Bot, User, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { submitChatMessage } from "@/app/actions/chat";

interface ChatMessage {
  id: string;
  sender: "CLIENT" | "SYSTEM" | "ADMIN";
  content: string;
}

export default function SoporteChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', sender: 'SYSTEM', content: '¡Hola! Soy el asistente virtual de la tienda. ¿En qué te puedo ayudar hoy con tus electrodomésticos?' }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [isResolved, setIsResolved] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");

    // Add user message optimistically
    const tempId = Date.now().toString();
    setMessages(prev => [...prev, { id: tempId, sender: "CLIENT", content: userMessage }]);
    setIsTyping(true);

    try {
      // Si ya hay un ticket creado, en un sistema real enviaríamos un mensaje al ticket existente.
      // Para este MVP, el primer mensaje crea el ticket y es evaluado por el sistema experto.
      if (!ticketId) {
        const response = await submitChatMessage(userMessage);
        if (response.success && response.messages) {
          setTicketId(response.ticketId!);

          // Reemplazamos los mensajes locales con los del servidor
          const newMessages = response.messages.map((m: any) => ({
            id: m.id,
            sender: m.sender as "CLIENT" | "SYSTEM" | "ADMIN",
            content: m.content
          }));

          // Mantener el mensaje de bienvenida
          setMessages([messages[0], ...newMessages]);

          if (response.isAutoResponded && response.status === 'RESOLVED') {
            setIsResolved(true);
          }
        }
      } else {
        // Enviar mensaje al ticket existente
        const response = await submitChatMessage(userMessage, "cl_default_123", undefined, ticketId);
        if (response.success && response.messages) {
          // Reemplazar todo con los mensajes del servidor
          const newMessages = response.messages.map((m: any) => ({
            id: m.id,
            sender: m.sender as "CLIENT" | "SYSTEM" | "ADMIN",
            content: m.content
          }));
          setMessages([messages[0], ...newMessages]);

          if (response.isAutoResponded && response.status === 'RESOLVED') {
            setIsResolved(true);
          }
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl h-[80vh] flex flex-col shadow-2xl border-slate-200 dark:border-slate-800">
        <CardHeader className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-full">
              <Bot className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Soporte Técnico</CardTitle>
              <p className="text-sm text-slate-500">Asistente Virtual de TecnoMundo de Willy</p>
            </div>
          </div>
          {ticketId && (
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-500 font-mono">Ticket: #{ticketId.slice(0, 8)}</span>
              {isResolved && <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Resuelto</span>}
            </div>
          )}
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden bg-slate-50/50 dark:bg-slate-950/50">
          <ScrollArea className="h-full p-6">
            <div className="flex flex-col gap-6">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'CLIENT' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar className="w-8 h-8">
                    {msg.sender === 'CLIENT' ? (
                      <div className="bg-indigo-600 w-full h-full flex items-center justify-center text-white"><User className="w-5 h-5" /></div>
                    ) : (
                      <div className="bg-blue-100 w-full h-full flex items-center justify-center text-blue-600"><Bot className="w-5 h-5" /></div>
                    )}
                  </Avatar>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.sender === 'CLIENT'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-bl-none text-slate-700 dark:text-slate-200'
                    }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-end gap-2">
                  <Avatar className="w-8 h-8"><div className="bg-blue-100 w-full h-full flex items-center justify-center text-blue-600"><Bot className="w-5 h-5" /></div></Avatar>
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center gap-1">
                    <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 rounded-b-xl">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex w-full items-center space-x-2"
          >
            <Input
              placeholder={isResolved ? "El ticket está resuelto." : "Escribe tu problema detalladamente..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-full bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
              disabled={isResolved || isTyping}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isResolved || isTyping}
              className="rounded-full bg-indigo-600 hover:bg-indigo-700"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
