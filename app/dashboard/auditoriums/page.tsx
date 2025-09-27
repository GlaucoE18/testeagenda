import { createClient } from "@/lib/supabase/server"
import { AuditoriumsTable } from "@/components/auditoriums/auditoriums-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Building2 } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function AuditoriumsPage() {
  const supabase = await createClient()

  // Check authentication and permissions
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (!profile || !["manager", "admin"].includes(profile.role)) {
    redirect("/dashboard")
  }

  // Fetch auditoriums with event counts
  const { data: auditoriums, error } = await supabase
    .from("auditoriums")
    .select(`
      *,
      events!inner(count)
    `)
    .order("name")

  if (error) {
    console.error("Error fetching auditoriums:", error)
  }

  // Get event counts for each auditorium
  const auditoriumsWithCounts = await Promise.all(
    (auditoriums || []).map(async (auditorium) => {
      const { count } = await supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .eq("auditorium_id", auditorium.id)
        .eq("status", "confirmed")

      return {
        ...auditorium,
        eventsCount: count || 0,
      }
    }),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Auditórios</h1>
          <p className="text-gray-600">Gerencie todos os auditórios da plataforma</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/auditoriums/create">
            <Plus className="mr-2 h-4 w-4" />
            Novo Auditório
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Auditórios</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditoriumsWithCounts.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Auditórios Ativos</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditoriumsWithCounts.filter((a) => a.is_active).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capacidade Total</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {auditoriumsWithCounts.reduce((sum, a) => sum + (a.capacity || 0), 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Auditoriums Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Auditórios</CardTitle>
        </CardHeader>
        <CardContent>
          <AuditoriumsTable auditoriums={auditoriumsWithCounts} userRole={profile.role} />
        </CardContent>
      </Card>
    </div>
  )
}
