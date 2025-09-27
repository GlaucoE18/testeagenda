"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addWeeks,
  subWeeks,
  isSameDay,
  parseISO,
  differenceInMinutes,
} from "date-fns"
import { ptBR } from "date-fns/locale"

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

interface WeekViewProps {
  events: Event[]
  selectedAuditorium?: string
  onEventClick?: (event: Event) => void
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
}

const timeSlots = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, "0")}:00`)

export function WeekView({ events, selectedAuditorium, onEventClick }: WeekViewProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const filteredEvents = events.filter((event) => {
    if (selectedAuditorium && selectedAuditorium !== "all") {
      return event.auditoriums?.id === selectedAuditorium
    }
    return true
  })

  const getEventsForDay = (day: Date) => {
    return filteredEvents.filter((event) => isSameDay(parseISO(event.start_time), day))
  }

  const getEventPosition = (event: Event) => {
    const startTime = parseISO(event.start_time)
    const endTime = parseISO(event.end_time)
    const startHour = startTime.getHours()
    const startMinute = startTime.getMinutes()
    const duration = differenceInMinutes(endTime, startTime)

    const top = (startHour * 60 + startMinute) * (60 / 60) // 60px per hour
    const height = Math.max(duration * (60 / 60), 30) // minimum 30px height

    return { top, height }
  }

  const navigateWeek = (direction: "prev" | "next") => {
    setCurrentWeek(direction === "prev" ? subWeeks(currentWeek, 1) : addWeeks(currentWeek, 1))
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Visualização Semanal</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => navigateWeek("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {format(weekStart, "dd MMM", { locale: ptBR })} - {format(weekEnd, "dd MMM yyyy", { locale: ptBR })}
            </span>
            <Button variant="outline" size="sm" onClick={() => navigateWeek("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-8 gap-1">
          {/* Time column */}
          <div className="space-y-1">
            <div className="h-12 border-b border-gray-200"></div>
            {timeSlots.map((time) => (
              <div key={time} className="h-15 text-xs text-gray-500 text-right pr-2 border-b border-gray-100">
                {time}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => {
            const dayEvents = getEventsForDay(day)
            const isToday = isSameDay(day, new Date())

            return (
              <div key={day.toISOString()} className="relative">
                {/* Day header */}
                <div
                  className={`h-12 text-center border-b border-gray-200 flex flex-col justify-center ${
                    isToday ? "bg-orange-50 text-orange-600 font-semibold" : ""
                  }`}
                >
                  <div className="text-xs">{format(day, "EEE", { locale: ptBR })}</div>
                  <div className="text-sm">{format(day, "dd")}</div>
                </div>

                {/* Time slots */}
                <div className="relative" style={{ height: `${24 * 60}px` }}>
                  {timeSlots.map((time) => (
                    <div key={time} className="h-15 border-b border-gray-100"></div>
                  ))}

                  {/* Events */}
                  {dayEvents.map((event) => {
                    const { top, height } = getEventPosition(event)
                    return (
                      <div
                        key={event.id}
                        className={`absolute left-0 right-0 mx-1 p-1 rounded text-xs cursor-pointer hover:opacity-80 ${
                          statusColors[event.status]
                        }`}
                        style={{ top: `${top}px`, height: `${height}px`, zIndex: 10 }}
                        onClick={() => onEventClick?.(event)}
                      >
                        <div className="font-medium truncate">{event.title}</div>
                        <div className="text-xs opacity-75 truncate">
                          {format(parseISO(event.start_time), "HH:mm")} - {format(parseISO(event.end_time), "HH:mm")}
                        </div>
                        {event.auditoriums && (
                          <div className="text-xs opacity-75 truncate">{event.auditoriums.name}</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
