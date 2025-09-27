import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Building2, Users, MapPin } from "lucide-react"
import Link from "next/link"
import { redirect, notFound } from "next/navigation"
import { DeleteAuditoriumButton } from "@/components/auditoriums/delete-auditorium-button"

interface AuditoriumDetailsPageProps {
  params: {
    id: string
  }
}

export default async function AuditoriumDetailsPage({ params }: AuditoriumDetailsPageProps) {
  if (params.id === "new") {
    redirect("/dashboard/auditoriums/create")
  }

  const supabase = await createClient()

  // Check authentication and permissions
  const {
    data: { user },
  } = await supabase.auth.getUser()

  console.log("[v0] AuditoriumDetailsPage - User:", user?.id, "Auditorium ID:", params.id)

  if (!user) {
    console.log("[v0] AuditoriumDetailsPage - No user, redirecting to login")
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  console.log("[v0] AuditoriumDetailsPage - Profile:", profile)

  if (!profile || !["manager", "admin"].includes(profile.role)) {
    console.log("[v0] AuditoriumDetailsPage - Insufficient permissions, redirecting to dashboard")
    redirect("/dashboard")
  }

  // Fetch auditorium details
  const { data: auditorium, error } = await supabase.from("auditoriums").select("*").eq("id", params.id).single()

  if (error) {
    console.log("[v0] Error fetching auditorium:", error)
    if (error.code === "PGRST116") {
      // No rows returned
      notFound()
    }
    // For other errors, also show not found to avoid exposing internal errors
    notFound()
  }

  if (!auditorium) {
    notFound()
  }

  // Get events count
  const { count: eventsCount } = await supabase
    .from("events")
    .select("*", { count: "exact", head: true })
    .eq("auditorium_id", auditorium.id)

  // Get recent events
  const { data: recentEvents } = await supabase
    .from("events")
    .select("*")
    .eq("auditorium_id", auditorium.id)
    .order("start_time", { ascending: false })
    .limit(5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/auditoriums">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{auditorium.name}</h1>
            <p className="text-gray-600">Detalhes do auditório</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button asChild>
            <Link href={`/dashboard/auditoriums/${auditorium.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </Button>
          {profile.role === "admin" && (
            <DeleteAuditoriumButton auditoriumId={auditorium.id} auditoriumName={auditorium.name} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Auditorium Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Informações Gerais</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nome</label>
                  <p className="text-lg font-semibold">{auditorium.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge variant={auditorium.is_active ? "default" : "secondary"}>
                      {auditorium.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Capacidade</label>
                  <p className="text-lg font-semibold flex items-center">
                    <Users className="mr-2 h-4 w-4" />
                    {auditorium.capacity} pessoas
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Localização</label>
                  <p className="text-lg font-semibold flex items-center">
                    <MapPin className="mr-2 h-4 w-4" />
                    {auditorium.location || "Não informado"}
                  </p>
                </div>
              </div>
              {auditorium.description && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Descrição</label>
                  <p className="mt-1 text-gray-900">{auditorium.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Events */}
          <Card>
            <CardHeader>
              <CardTitle>Eventos Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              {recentEvents && recentEvents.length > 0 ? (
                <div className="space-y-3">
                  {recentEvents.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(event.start_time).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <Badge variant={event.status === "confirmed" ? "default" : "secondary"}>
                        {event.status === "confirmed" ? "Confirmado" : "Pendente"}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">Nenhum evento encontrado</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">{eventsCount || 0}</p>
                <p className="text-sm text-gray-500">Total de Eventos</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{auditorium.capacity}</p>
                <p className="text-sm text-gray-500">Capacidade Máxima</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
