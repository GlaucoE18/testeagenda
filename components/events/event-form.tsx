"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

interface EventFormProps {
  event?: {
    id: string
    title: string
    description?: string
    start_time: string
    end_time: string
    auditorium_id: string
    expected_attendees?: number
    status: string
  }
  auditoriums: Array<{
    id: string
    name: string
    location: string
    capacity: number
  }>
  onSubmit: (data: any) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  preselectedAuditorium?: string
}

export function EventForm({
  event,
  auditoriums,
  onSubmit,
  onCancel,
  isLoading,
  preselectedAuditorium,
}: EventFormProps) {
  const [formData, setFormData] = useState({
    title: event?.title || "",
    description: event?.description || "",
    auditorium_id: event?.auditorium_id || preselectedAuditorium || "",
    expected_attendees: event?.expected_attendees || 0,
    status: event?.status || "pending",
    start_date: event ? new Date(event.start_time) : undefined,
    start_time: event ? format(new Date(event.start_time), "HH:mm") : "",
    end_time: event ? format(new Date(event.end_time), "HH:mm") : "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [calendarOpen, setCalendarOpen] = useState(false)
  const calendarRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        buttonRef.current &&
        !calendarRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setCalendarOpen(false)
      }
    }

    if (calendarOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [calendarOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Form submitted, validating...")
    if (!validateForm()) return

    console.log("[v0] Form validation passed, creating event...")
    const startDateTime = new Date(formData.start_date!)
    const [startHour, startMin] = formData.start_time.split(":").map(Number)
    startDateTime.setHours(startHour, startMin, 0, 0)

    const endDateTime = new Date(formData.start_date!)
    const [endHour, endMin] = formData.end_time.split(":").map(Number)
    endDateTime.setHours(endHour, endMin, 0, 0)

    console.log("[v0] Submitting event data:", {
      title: formData.title,
      auditorium_id: formData.auditorium_id,
      start_time: startDateTime.toISOString(),
      end_time: endDateTime.toISOString(),
    })

    await onSubmit({
      title: formData.title,
      description: formData.description,
      auditorium_id: formData.auditorium_id,
      expected_attendees: formData.expected_attendees,
      status: formData.status,
      start_time: startDateTime.toISOString(),
      end_time: endDateTime.toISOString(),
    })
  }

  const handleDateSelect = (date: Date | undefined) => {
    console.log("[v0] Date selected:", date)
    setFormData({ ...formData, start_date: date })
    setCalendarOpen(false)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = "Título é obrigatório"
    if (!formData.auditorium_id) newErrors.auditorium_id = "Auditório é obrigatório"
    if (!formData.start_date) newErrors.start_date = "Data é obrigatória"
    if (!formData.start_time) newErrors.start_time = "Horário de início é obrigatório"
    if (!formData.end_time) newErrors.end_time = "Horário de fim é obrigatório"

    if (formData.start_time && formData.end_time) {
      const [startHour, startMin] = formData.start_time.split(":").map(Number)
      const [endHour, endMin] = formData.end_time.split(":").map(Number)
      const startMinutes = startHour * 60 + startMin
      const endMinutes = endHour * 60 + endMin

      if (endMinutes <= startMinutes) {
        newErrors.end_time = "Horário de fim deve ser posterior ao início"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{event ? "Editar Evento" : "Novo Evento"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={errors.title ? "border-red-500" : ""}
            />
            {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Auditório *</Label>
            <Select
              value={formData.auditorium_id}
              onValueChange={(value) => setFormData({ ...formData, auditorium_id: value })}
            >
              <SelectTrigger className={errors.auditorium_id ? "border-red-500" : ""}>
                <SelectValue placeholder="Selecione um auditório" />
              </SelectTrigger>
              <SelectContent>
                {auditoriums.map((auditorium) => (
                  <SelectItem key={auditorium.id} value={auditorium.id}>
                    {auditorium.name} - {auditorium.location} (Cap: {auditorium.capacity})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.auditorium_id && <p className="text-sm text-red-500">{errors.auditorium_id}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Data *</Label>
              <div className="relative">
                <Button
                  ref={buttonRef}
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-10",
                    !formData.start_date && "text-muted-foreground",
                    errors.start_date && "border-red-500",
                  )}
                  type="button"
                  onClick={() => {
                    console.log("[v0] Calendar button clicked, current open state:", calendarOpen)
                    setCalendarOpen(!calendarOpen)
                  }}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.start_date ? (
                    format(formData.start_date, "dd/MM/yyyy", { locale: ptBR })
                  ) : (
                    <span>Selecionar data</span>
                  )}
                </Button>

                {calendarOpen && (
                  <div
                    ref={calendarRef}
                    className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-200 rounded-md shadow-lg p-3"
                    style={{ minWidth: "280px" }}
                  >
                    <Calendar
                      mode="single"
                      selected={formData.start_date}
                      onSelect={handleDateSelect}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </div>
                )}
              </div>
              {errors.start_date && <p className="text-sm text-red-500">{errors.start_date}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="start_time">Início *</Label>
              <div className="relative">
                <Input
                  id="start_time"
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className={cn("w-full cursor-pointer", errors.start_time && "border-red-500")}
                  style={{
                    colorScheme: "light",
                  }}
                />
              </div>
              {errors.start_time && <p className="text-sm text-red-500">{errors.start_time}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_time">Fim *</Label>
              <div className="relative">
                <Input
                  id="end_time"
                  type="time"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className={cn("w-full cursor-pointer", errors.end_time && "border-red-500")}
                  style={{
                    colorScheme: "light",
                  }}
                />
              </div>
              {errors.end_time && <p className="text-sm text-red-500">{errors.end_time}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expected_attendees">Número de Participantes</Label>
              <Input
                id="expected_attendees"
                type="number"
                min="0"
                value={formData.expected_attendees}
                onChange={(e) => setFormData({ ...formData, expected_attendees: Number.parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex space-x-4 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Salvando..." : event ? "Atualizar Evento" : "Criar Evento"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
