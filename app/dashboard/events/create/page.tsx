"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { EventForm } from "@/components/events/event-form"
import { useRouter, useSearchParams } from "next/navigation"

interface Auditorium {
  id: string
  name: string
  location: string
  capacity: number
}

export default function CreateEventPage() {
  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const preselectedAuditorium = searchParams.get("auditorium")

  useEffect(() => {
    fetchAuditoriums()
  }, [])

  const fetchAuditoriums = async () => {
    try {
      const { data, error } = await supabase
        .from("auditoriums")
        .select("id, name, location, capacity")
        .eq("is_active", true)
        .order("name")

      if (error) throw error
      setAuditoriums(data || [])
    } catch (error) {
      console.error("Error fetching auditoriums:", error)
    }
  }

  const handleSubmit = async (eventData: any) => {
    setLoading(true)
    console.log("[v0] Creating event with data:", eventData)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      console.log("[v0] Current user:", user?.id)
      if (!user) throw new Error("User not authenticated")

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, phone")
        .eq("id", user.id)
        .single()

      const { data, error } = await supabase
        .from("events")
        .insert({
          ...eventData,
          organizer_name: profile?.full_name || "Nome não informado",
          organizer_email: profile?.email || user.email || "",
          organizer_phone: profile?.phone || "",
          created_by: user.id,
        })
        .select()
        .single()

      console.log("[v0] Insert result:", { data, error })
      if (error) throw error

      console.log("[v0] Event created successfully, redirecting...")
      router.push("/dashboard/events")
      router.refresh()
    } catch (error) {
      console.error("Error creating event:", error)
      alert(`Erro ao criar evento: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    router.push("/dashboard/events")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Novo Evento</h1>
        <p className="text-gray-600">Crie um novo evento para um auditório</p>
      </div>

      <EventForm
        auditoriums={auditoriums}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={loading}
        preselectedAuditorium={preselectedAuditorium || undefined}
      />
    </div>
  )
}
