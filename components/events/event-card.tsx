"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Users, Edit, Trash2, Eye } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface EventCardProps {
  event: {
    id: string
    title: string
    description?: string
    start_time: string
    end_time: string
    status: "pending" | "confirmed" | "cancelled"
    attendees_count?: number
    auditoriums?: {
      name: string
      location: string
    }
    profiles?: {
      full_name: string
    }
  }
  onView?: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

const statusConfig = {
  pending: { label: "Pendente", color: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "Confirmado", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800" },
}

export function EventCard({ event, onView, onEdit, onDelete }: EventCardProps) {
  const startDate = new Date(event.start_time)
  const endDate = new Date(event.end_time)
  const status = statusConfig[event.status]

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">{event.title}</CardTitle>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="icon" onClick={() => onView?.(event.id)}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onEdit?.(event.id)}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete?.(event.id)}>
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {event.description && <p className="text-sm text-gray-600">{event.description}</p>}

        <div className="grid grid-cols-1 gap-2 text-sm">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>{format(startDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span>
              {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
            </span>
          </div>
          {event.auditoriums && (
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="truncate">
                {event.auditoriums.name} - {event.auditoriums.location}
              </span>
            </div>
          )}
          {event.attendees_count && (
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span>{event.attendees_count} participantes</span>
            </div>
          )}
        </div>

        {event.profiles && (
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">Organizador: {event.profiles.full_name}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
