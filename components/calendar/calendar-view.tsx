"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, CalendarIcon, Building2, Clock, Plus } from "lucide-react"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"

interface Event {
  id: string
  title: string
  start_time: string
  end_time: string
  status: "pending" | "confirmed" | "cancelled"
  auditoriums?: {
    id: string
    name: string
  }
}

interface CalendarViewProps {
  events: Event[]
  auditoriums: Array<{ id: string; name: string }>
  selectedAuditorium?: string
  onAuditoriumChange?: (auditoriumId: string) => void
  onEventClick?: (event: Event) => void
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
}

export function CalendarView({
  events,
  auditoriums,
  selectedAuditorium,
  onAuditoriumChange,
  onEventClick,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [view, setView] = useState<"month" | "week">("month")

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const filteredEvents = events.filter((event) => {
    if (selectedAuditorium && selectedAuditorium !== "all") {
      return event.auditoriums?.id === selectedAuditorium
    }
    return true
  })

  const getEventsForDate = (date: Date) => {
    return filteredEvents.filter((event) => isSameDay(new Date(event.start_time), date))
  }

  const getEventsForSelectedDate = () => {
    if (!selectedDate) return []
    return getEventsForDate(selectedDate)
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(direction === "prev" ? subMonths(currentDate, 1) : addMonths(currentDate, 1))
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5" />
                <span>Calendário de Eventos</span>
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Select value={selectedAuditorium || "all"} onValueChange={onAuditoriumChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Todos os auditórios" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os auditórios</SelectItem>
                    {auditoriums.map((auditorium) => (
                      <SelectItem key={auditorium.id} value={auditorium.id}>
                        {auditorium.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button asChild size="sm">
                  <Link href="/dashboard/events/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo
                  </Link>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-xl font-semibold">{format(currentDate, "MMMM 'de' yyyy", { locale: ptBR })}</h2>
              <Button variant="outline" size="sm" onClick={() => navigateMonth("next")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day) => {
                const dayEvents = getEventsForDate(day)
                const isSelected = selectedDate && isSameDay(day, selectedDate)
                const isToday = isSameDay(day, new Date())

                return (
                  <div
                    key={day.toISOString()}
                    className={`min-h-[100px] p-2 border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                      isSelected ? "bg-orange-50 border-orange-200" : ""
                    } ${isToday ? "bg-orange-25 border-orange-100" : ""}`}
                    onClick={() => setSelectedDate(day)}
                  >
                    <div className={`text-sm font-medium mb-1 ${isToday ? "text-orange-600" : "text-gray-900"}`}>
                      {format(day, "d")}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((event) => (
                        <div
                          key={event.id}
                          className={`text-xs p-1 rounded border cursor-pointer hover:opacity-80 ${
                            statusColors[event.status]
                          }`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onEventClick?.(event)
                          }}
                        >
                          <div className="truncate font-medium">{event.title}</div>
                          <div className="truncate text-xs opacity-75">
                            {format(new Date(event.start_time), "HH:mm")}
                          </div>
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-gray-500 text-center">+{dayEvents.length - 2} mais</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Selected Date Events */}
      <div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5" />
              <span>{selectedDate ? format(selectedDate, "dd 'de' MMM", { locale: ptBR }) : "Selecione uma data"}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDate ? (
              <div className="space-y-3">
                {getEventsForSelectedDate().length > 0 ? (
                  getEventsForSelectedDate().map((event) => (
                    <div
                      key={event.id}
                      className="p-3 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow cursor-pointer"
                      onClick={() => onEventClick?.(event)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-sm">{event.title}</h4>
                        <Badge className={`text-xs ${statusColors[event.status]}`}>
                          {event.status === "pending" && "Pendente"}
                          {event.status === "confirmed" && "Confirmado"}
                          {event.status === "cancelled" && "Cancelado"}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>
                            {format(new Date(event.start_time), "HH:mm")} - {format(new Date(event.end_time), "HH:mm")}
                          </span>
                        </div>
                        {event.auditoriums && (
                          <div className="flex items-center space-x-2">
                            <Building2 className="h-3 w-3" />
                            <span>{event.auditoriums.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CalendarIcon className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    <p className="text-sm">Nenhum evento nesta data</p>
                    <Button asChild size="sm" className="mt-3">
                      <Link href="/dashboard/events/new">Criar Evento</Link>
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">Clique em uma data para ver os eventos</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
