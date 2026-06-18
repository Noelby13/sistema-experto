import { TicketUseCases } from "@/core/application/ticket.use-cases";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteAllTickets } from "@/app/actions/admin";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

const ticketUseCases = new TicketUseCases();

function getPriorityColor(priority: string | null) {
  switch (priority) {
    case 'CRITICA': return 'bg-red-500 hover:bg-red-600 text-white';
    case 'ALTA': return 'bg-orange-500 hover:bg-orange-600 text-white';
    case 'MEDIA': return 'bg-yellow-500 hover:bg-yellow-600 text-white';
    default: return 'bg-slate-500 hover:bg-slate-600 text-white';
  }
}

export default async function AdminDashboard() {
  const tickets = await ticketUseCases.getTicketsForAdmin();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold tracking-tight">Dashboard de Soporte</h1>
            <Badge variant="outline" className="text-slate-500">{tickets.length} Tickets Totales</Badge>
          </div>
          <form action={deleteAllTickets}>
            <Button variant="destructive" type="submit" className="gap-2">
              <Trash2 className="w-4 h-4" /> Borrar BD (Limpiar Tickets)
            </Button>
          </form>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tickets Recientes (Ordenados por Prioridad)</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Clasificación</TableHead>
                  <TableHead>Prioridad</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Hace</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((ticket: any) => {
                  let clientName = 'Cliente Anónimo';
                  if (ticket.decisions && ticket.decisions.length > 0) {
                    const reason = ticket.decisions[0].reason;
                    if (reason.includes('JSON: ')) {
                      try {
                        const parsed = JSON.parse(reason.split('JSON: ')[1]);
                        if (parsed.nombre) clientName = parsed.nombre;
                      } catch(e) {}
                    }
                  }

                  return (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-mono text-xs text-slate-500">{ticket.id.slice(0,8)}</TableCell>
                      <TableCell className="font-medium">{clientName}</TableCell>
                      <TableCell>{ticket.classification}</TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(ticket.priority)}>
                          {ticket.priority || 'BAJA'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono font-medium text-slate-500">
                        {ticket.priorityScore} pts
                      </TableCell>
                      <TableCell>
                        <Badge variant={ticket.status === 'RESOLVED' ? 'default' : 'secondary'} className={ticket.status === 'RESOLVED' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                          {ticket.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true, locale: es })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/admin/ticket/${ticket.id}`} className="text-indigo-600 hover:underline text-sm font-medium">
                          Ver Detalle &rarr;
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {tickets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                      No hay tickets registrados en el sistema.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
