import { createClient } from "@/lib/supabase/server"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { AuditoriumCard } from "@/components/dashboard/auditorium-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, Building2 } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get statistics
  const [
    { count: totalAuditoriums },
    { count: totalEvents },
    { count: totalUsers },
    { data: auditoriums },
    { data: recentEvents },
  ] = await Promise.all([
    supabase.from("auditoriums").select("*", { count: "exact", head: true }),
    supabase.from("events").select("*", { count: "exact", head: true }).eq("status", "confirmed"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("auditoriums").select("*").eq("is_active", true).limit(6),
    supabase
      .from("events")
      .select(`
        *,
        auditoriums (name)
      `)
      .eq("status", "confirmed")
      .gte("start_time", new Date().toISOString())
      .order("start_time", { ascending: true })
      .limit(5),
  ])

  const stats = {
    totalAuditoriums: totalAuditoriums || 0,
    totalEvents: totalEvents || 0,
    totalUsers: totalUsers || 0,
    occupancyRate: 75, // This would be calculated based on actual usage
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 text-sm md:text-base">Visão geral do sistema de gerenciamento de auditórios</p>
        </div>
        <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3">
          <Button asChild className="w-full md:w-auto">
            <Link href="/dashboard/events/create">
              <Calendar className="mr-2 h-4 w-4" />
              Novo Evento
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full md:w-auto bg-transparent">
            <Link href="/dashboard/auditoriums/create">
              <Plus className="mr-2 h-4 w-4" />
              Novo Auditório
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Auditoriums Section */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader className="flex flex-col space-y-2 md:flex-row md:items-center md:justify-between md:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Auditórios Disponíveis</span>
              </CardTitle>
              <Button asChild variant="outline" size="sm" className="w-full md:w-auto bg-transparent">
                <Link href="/dashboard/auditoriums">Ver Todos</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {auditoriums?.map((auditorium) => (
                  <AuditoriumCard key={auditorium.id} auditorium={auditorium} eventsCount={0} />
                ))}
              </div>
              {(!auditoriums || auditoriums.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  <Building2 className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>Nenhum auditório encontrado</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Events */}
        <div>
          <Card>
            <CardHeader className="flex flex-col space-y-2 md:flex-row md:items-center md:justify-between md:space-y-0">
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Próximos Eventos</span>
              </CardTitle>
              <Button asChild variant="outline" size="sm" className="w-full md:w-auto bg-transparent">
                <Link href="/dashboard/events">Ver Todos</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentEvents?.map((event) => (
                  <div key={event.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-orange-600 rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{event.title}</p>
                      <p className="text-xs text-gray-500">{event.auditoriums?.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(event.start_time).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {(!recentEvents || recentEvents.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    <p className="text-sm">Nenhum evento próximo</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
