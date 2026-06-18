import { TicketUseCases } from "@/core/application/ticket.use-cases";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { ArrowLeft, Bot, User, ShieldCheck, BrainCircuit, ListChecks, Zap, CheckCircle2, Activity } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const ticketUseCases = new TicketUseCases();

export default async function TicketDetail({ params }: { params: { id: string } }) {
  const { id } = await params;
  const ticket = await ticketUseCases.getTicketDetails(id);

  if (!ticket) {
    return <div className="p-8">Ticket no encontrado</div>;
  }

  // Extraer datos del JSON si existen
  let extractedData: any = {};
  let rulesApplied: string[] = [];

  if (ticket.decisions && ticket.decisions.length > 0) {
    const reasonParts = ticket.decisions[0].reason.split(' | ');
    rulesApplied = reasonParts.filter(r => !r.startsWith('JSON: '));
    const jsonPart = reasonParts.find(r => r.startsWith('JSON: '));

    if (jsonPart) {
      try {
        extractedData = JSON.parse(jsonPart.replace('JSON: ', ''));
      } catch (e) { }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link href="/admin" className="text-sm text-indigo-600 hover:underline flex items-center gap-1 mb-4">
            <ArrowLeft className="w-4 h-4" /> Volver al Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold tracking-tight">Ticket #{ticket.id.slice(0, 8)}</h1>
            <Badge variant={ticket.status === 'RESOLVED' ? 'default' : 'secondary'} className={ticket.status === 'RESOLVED' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
              {ticket.status}
            </Badge>
          </div>
          <p className="text-slate-500 mt-1">Creado hace {formatDistanceToNow(new Date(ticket.createdAt), { locale: es })}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Historial de Chat */}
          <Card className="md:col-span-2 shadow-sm border-slate-200 dark:border-slate-800">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-500" /> Historial de Conversación
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 bg-slate-50/50 dark:bg-slate-950/50">
              <ScrollArea className="h-[600px] p-6">
                <div className="space-y-6">
                  {ticket.messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'CLIENT' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <Avatar className="w-8 h-8">
                        {msg.sender === 'CLIENT' ? (
                          <div className="bg-indigo-600 w-full h-full flex items-center justify-center text-white"><User className="w-4 h-4" /></div>
                        ) : (
                          <div className="bg-blue-100 w-full h-full flex items-center justify-center text-blue-600"><Bot className="w-4 h-4" /></div>
                        )}
                      </Avatar>
                      <div className={`max-w-[80%] p-4 rounded-2xl text-sm shadow-sm ${msg.sender === 'CLIENT' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-bl-none'}`}>
                        {msg.content}
                        <span className={`block text-[10px] mt-2 ${msg.sender === 'CLIENT' ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Pipeline Analítico (Motor de Inferencia) */}
          <div className="space-y-6">
            <Card className="border-indigo-100 shadow-md dark:border-indigo-900/50 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
              <CardHeader className="bg-indigo-50/50 dark:bg-indigo-900/20 border-b border-indigo-100/50 dark:border-indigo-900/50 rounded-t-xl pb-4">
                <CardTitle className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300">
                  <ShieldCheck className="w-5 h-5" />
                  Motor de Inferencia
                </CardTitle>
                <CardDescription></CardDescription>
              </CardHeader>
              <CardContent className="pt-6">

                {/* Paso 1: Extracción NLP */}
                <div className="relative pl-6 pb-6 border-l-2 border-indigo-100 dark:border-indigo-900/50 ml-3">
                  <div className="absolute -left-[17px] top-0 bg-indigo-100 dark:bg-indigo-900/50 p-1.5 rounded-full">
                    <BrainCircuit className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">1. Extracción de Información </h4>
                  <p className="text-xs text-slate-500 mb-3">Entidades detectadas en lenguaje natural.</p>

                  <div className="flex flex-wrap gap-2">
                    {Object.entries(extractedData).map(([key, value]) => {
                      // Ignoramos datos nulos o vacíos en la visualización
                      if (value === null || value === undefined || value === '') return null;
                      return (
                        <Badge key={key} variant="secondary" className="font-mono text-xs font-normal border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                          <span className="text-slate-400 mr-1">{key}:</span>
                          <span className={typeof value === 'boolean' ? (value ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold') : 'text-slate-700 dark:text-slate-200 font-medium'}>
                            {String(value)}
                          </span>
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                {/* Paso 2: Clasificador Simbólico */}
                <div className="relative pl-6 pb-6 border-l-2 border-indigo-100 dark:border-indigo-900/50 ml-3">
                  <div className="absolute -left-[17px] top-0 bg-blue-100 dark:bg-blue-900/50 p-1.5 rounded-full">
                    <ListChecks className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">2. Clasificación de Intención</h4>
                  <p className="text-xs text-slate-500 mb-2">Mapeo a la base de conocimiento.</p>
                  <Badge className="bg-blue-500 hover:bg-blue-600">
                    {ticket.classification || 'Desconocida'}
                  </Badge>
                </div>

                {/* Paso 3: Motor de Reglas (Scoring) */}
                <div className="relative pl-6 pb-6 border-l-2 border-transparent ml-3">
                  <div className="absolute -left-[17px] top-0 bg-amber-100 dark:bg-amber-900/50 p-1.5 rounded-full">
                    <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">3. Evaluación de Prioridad )</h4>
                  <p className="text-xs text-slate-500 mb-3">Reglas activadas que determinan la prioridad.</p>

                  {rulesApplied.length > 0 ? (
                    <ul className="space-y-2">
                      {rulesApplied.map((r, i) => {
                        // Resaltar los puntos si están presentes ej: (+50)
                        const scoreMatch = r.match(/\(\+[0-9]+\)/);
                        const points = scoreMatch ? scoreMatch[0] : '';
                        const text = r.replace(points, '');

                        return (
                          <li key={i} className="text-xs p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 flex flex-col gap-1">
                            <div className="flex justify-between items-start">
                              <span className="font-mono text-amber-800 dark:text-amber-300 flex-1">{text}</span>
                              {points && <Badge variant="outline" className="bg-white dark:bg-slate-900 text-amber-600 font-bold border-amber-200">{points}</Badge>}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <div className="text-xs p-2 rounded bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-500 italic">
                      No se activaron reglas de penalización de prioridad.
                    </div>
                  )}
                </div>

              </CardContent>
              <CardFooter className="bg-slate-50 dark:bg-slate-900/50 rounded-b-xl border-t border-slate-100 dark:border-slate-800 p-6 flex flex-col items-start gap-4">
                <div className="w-full flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-slate-400" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Veredicto Final:</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-mono font-bold text-slate-700 dark:text-slate-200">{ticket.priorityScore}</span>
                    <span className="text-xs text-slate-400 uppercase">Pts</span>
                  </div>
                </div>

                <div className="w-full flex gap-2">
                  <Badge className={`w-full justify-center py-1.5 text-sm ${ticket.priority === 'CRITICA' ? 'bg-red-500' : ticket.priority === 'ALTA' ? 'bg-orange-500' : ticket.priority === 'MEDIA' ? 'bg-yellow-500' : 'bg-slate-500'}`}>
                    Prioridad {ticket.priority}
                  </Badge>
                </div>

                {ticket.isAutoResponded && (
                  <div className="w-full mt-2 flex items-start gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded border border-emerald-100 dark:border-emerald-900">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>El sistema experto respondió automáticamente con alta confianza basándose en la base de conocimiento.</p>
                  </div>
                )}
              </CardFooter>
            </Card>

            {/* Datos del Cliente */}
            <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4" /> Datos de Contacto Extraídos
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Nombre del Cliente</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{extractedData.nombre || 'No proporcionado'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Correo Electrónico</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{extractedData.correo || 'No proporcionado'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Factura / Ticket</p>
                  <p className="font-mono font-medium text-slate-800 dark:text-slate-200">{extractedData.factura || 'No proporcionado'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
