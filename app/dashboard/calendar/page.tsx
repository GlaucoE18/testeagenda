"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { CalendarView } from "@/components/calendar/calendar-view"
import { WeekView } from "@/components/calendar/week-view"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Grid, Building2 } from "lucide-react"
import { useRouter } from "next/navigation"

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

interface Auditorium {
  id: string
  name: string
}

export default function CalendarPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [selectedAuditorium, setSelectedAuditorium] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [eventsResult, auditoriumsResult] = await Promise.all([
        supabase
          .from("events")
          .select(`
            *,
            auditoriums (id, name)
          `)
          .order("start_time", { ascending: true }),
        supabase.from("auditoriums").select("id, name").eq("is_active", true).order("name"),
      ])

      if (eventsResult.error) throw eventsResult.error
      if (auditoriumsResult.error) throw auditoriumsResult.error

      setEvents(eventsResult.data || [])
      setAuditoriums(auditoriumsResult.data || [])
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleEventClick = (event: Event) => {
    router.push(`/dashboard/events/${event.id}`)
  }

  const handleAuditoriumChange = (auditoriumId: string) => {
    setSelectedAuditorium(auditoriumId)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Calendário</h1>
        </div>
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-4 h-96">
              {[...Array(35)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendário</h1>
          <p className="text-gray-600">Visualize todos os eventos dos auditórios</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Building2 className="h-4 w-4" />
            <span>
              {selectedAuditorium === "all"
                ? "Todos os auditórios"
                : auditoriums.find((a) => a.id === selectedAuditorium)?.name}
            </span>
          </div>
        </div>
      </div>

      {/* Calendar Views */}
      <Tabs defaultValue="month" className="space-y-4">
        <TabsList>
          <TabsTrigger value="month" className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Mês</span>
          </TabsTrigger>
          <TabsTrigger value="week" className="flex items-center space-x-2">
            <Grid className="h-4 w-4" />
            <span>Semana</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="month">
          <CalendarView
            events={events}
            auditoriums={auditoriums}
            selectedAuditorium={selectedAuditorium}
            onAuditoriumChange={handleAuditoriumChange}
            onEventClick={handleEventClick}
          />
        </TabsContent>

        <TabsContent value="week">
          <WeekView events={events} selectedAuditorium={selectedAuditorium} onEventClick={handleEventClick} />
        </TabsContent>
      </Tabs>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Este Mês</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                events.filter((event) => {
                  const eventDate = new Date(event.start_time)
                  const now = new Date()
                  return (
                    eventDate.getMonth() === now.getMonth() &&
                    eventDate.getFullYear() === now.getFullYear() &&
                    (selectedAuditorium === "all" || event.auditoriums?.id === selectedAuditorium)
                  )
                }).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Confirmados</CardTitle>
            <div className="h-4 w-4 bg-green-500 rounded-full"></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                events.filter(
                  (event) =>
                    event.status === "confirmed" &&
                    (selectedAuditorium === "all" || event.auditoriums?.id === selectedAuditorium),
                ).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Pendentes</CardTitle>
            <div className="h-4 w-4 bg-yellow-500 rounded-full"></div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                events.filter(
                  (event) =>
                    event.status === "pending" &&
                    (selectedAuditorium === "all" || event.auditoriums?.id === selectedAuditorium),
                ).length
              }
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
