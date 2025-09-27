"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, MapPin, Users, Edit, Trash2, ArrowLeft, Building2 } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface EventDetails {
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
    capacity: number
    equipment?: string[]
  }
  profiles?: {
    full_name: string
    email: string
  }
}

const statusConfig = {
  pending: { label: "Pendente", color: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "Confirmado", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800" },
}

export default function EventDetailsPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<EventDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchEvent()
  }, [params.id])

  const isValidUUID = (id: string): boolean => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    return uuidRegex.test(id)
  }

  const fetchEvent = async () => {
    try {
      if (params.id === "create") {
        router.replace("/dashboard/events/create")
        return
      }

      if (!isValidUUID(params.id)) {
        router.push("/dashboard/events")
        return
      }

      const { data, error } = await supabase
        .from("events")
        .select(`
          *,
          auditoriums (name, location, capacity, equipment),
          profiles (full_name, email)
        `)
        .eq("id", params.id)
        .single()

      if (error) throw error
      setEvent(data)
    } catch (error) {
      console.error("Error fetching event:", error)
      router.push("/dashboard/events")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir este evento?")) return

    try {
      const { error } = await supabase.from("events").delete().eq("id", params.id)
      if (error) throw error

      router.push("/dashboard/events")
      router.refresh()

      // Show success message after navigation
      setTimeout(() => {
        alert("Evento excluído com sucesso!")
      }, 100)
    } catch (error) {
      console.error("Error deleting event:", error)
      alert("Erro ao excluir evento")
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded w-2/3"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Evento não encontrado</h2>
        <p className="text-gray-600 mb-4">O evento que você está procurando não existe.</p>
        <Button asChild>
          <Link href="/dashboard/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Eventos
          </Link>
        </Button>
      </div>
    )
  }

  const startDate = new Date(event.start_time)
  const endDate = new Date(event.end_time)
  const status = statusConfig[event.status]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-4 mb-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/events">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Link>
            </Button>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
          {event.description && <p className="text-gray-600 mt-2">{event.description}</p>}
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/events/${event.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event Details */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Evento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Data</p>
                      <p className="text-sm text-gray-600">
                        {format(startDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Horário</p>
                      <p className="text-sm text-gray-600">
                        {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  {event.attendees_count && (
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">Participantes</p>
                        <p className="text-sm text-gray-600">{event.attendees_count} pessoas</p>
                      </div>
                    </div>
                  )}
                  {event.profiles && (
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">Organizador</p>
                        <p className="text-sm text-gray-600">{event.profiles.full_name}</p>
                        <p className="text-xs text-gray-500">{event.profiles.email}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Auditorium Info */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Auditório</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {event.auditoriums && (
                <>
                  <div>
                    <h3 className="font-semibold text-lg">{event.auditoriums.name}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                      <MapPin className="h-4 w-4" />
                      <span>{event.auditoriums.location}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Capacidade:</span>
                      <span className="text-sm font-medium">{event.auditoriums.capacity} pessoas</span>
                    </div>
                  </div>

                  {event.auditoriums.equipment && event.auditoriums.equipment.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Equipamentos:</p>
                        <div className="flex flex-wrap gap-1">
                          {event.auditoriums.equipment.map((item, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
