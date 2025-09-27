"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { EventForm } from "@/components/events/event-form"
import { useRouter } from "next/navigation"

interface Auditorium {
  id: string
  name: string
  location: string
  capacity: number
}

interface Event {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  auditorium_id: string
  attendees_count?: number
  status: string
}

export default function EditEventPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<Event | null>(null)
  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [params.id])

  const fetchData = async () => {
    try {
      const [eventResult, auditoriumsResult] = await Promise.all([
        supabase.from("events").select("*").eq("id", params.id).single(),
        supabase.from("auditoriums").select("id, name, location, capacity").eq("is_active", true).order("name"),
      ])

      if (eventResult.error) throw eventResult.error
      if (auditoriumsResult.error) throw auditoriumsResult.error

      setEvent(eventResult.data)
      setAuditoriums(auditoriumsResult.data || [])
    } catch (error) {
      console.error("Error fetching data:", error)
      router.push("/dashboard/events")
    } finally {
      setFetchLoading(false)
    }
  }

  const handleSubmit = async (eventData: any) => {
    setLoading(true)
    try {
      const { error } = await supabase.from("events").update(eventData).eq("id", params.id)

      if (error) throw error

      router.push(`/dashboard/events/${params.id}`)
    } catch (error) {
      console.error("Error updating event:", error)
      alert("Erro ao atualizar evento")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    router.push(`/dashboard/events/${params.id}`)
  }

  if (fetchLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="w-full max-w-2xl mx-auto">
          <div className="animate-pulse bg-gray-200 rounded-lg h-96"></div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Evento não encontrado</h2>
        <p className="text-gray-600">O evento que você está tentando editar não existe.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Editar Evento</h1>
        <p className="text-gray-600">Atualize as informações do evento</p>
      </div>

      <EventForm
        event={event}
        auditoriums={auditoriums}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={loading}
      />
    </div>
  )
}
