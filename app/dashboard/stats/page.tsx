"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Building2, Users, TrendingUp, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

interface Stats {
  totalEvents: number
  totalAuditoriums: number
  totalUsers: number
  monthlyRevenue: number
  eventsByStatus: { status: string; count: number }[]
  eventsByAuditorium: { auditorium_name: string; count: number }[]
  monthlyEvents: { month: string; count: number }[]
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("30")
  const [userRole, setUserRole] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkAccess()
    fetchStats()
  }, [selectedPeriod])

  const checkAccess = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (!profile || !["manager", "admin"].includes(profile.role)) {
      router.push("/dashboard")
      return
    }

    setUserRole(profile.role)
  }

  const fetchStats = async () => {
    try {
      setIsLoading(true)

      // Buscar estatísticas básicas
      const { data: events } = await supabase
        .from("events")
        .select("*, auditoriums(name)")
        .gte("created_at", new Date(Date.now() - Number.parseInt(selectedPeriod) * 24 * 60 * 60 * 1000).toISOString())

      const { data: auditoriums } = await supabase.from("auditoriums").select("*")
      const { data: users } = await supabase.from("profiles").select("*")

      if (events && auditoriums && users) {
        const eventsByStatus = events.reduce((acc: any[], event) => {
          const existing = acc.find((item) => item.status === event.status)
          if (existing) {
            existing.count++
          } else {
            acc.push({ status: event.status, count: 1 })
          }
          return acc
        }, [])

        const eventsByAuditorium = events.reduce((acc: any[], event) => {
          const auditoriumName = event.auditoriums?.name || "Sem auditório"
          const existing = acc.find((item) => item.auditorium_name === auditoriumName)
          if (existing) {
            existing.count++
          } else {
            acc.push({ auditorium_name: auditoriumName, count: 1 })
          }
          return acc
        }, [])

        const monthlyRevenue = events.reduce((sum, event) => sum + (event.total_cost || 0), 0)

        setStats({
          totalEvents: events.length,
          totalAuditoriums: auditoriums.length,
          totalUsers: users.length,
          monthlyRevenue,
          eventsByStatus,
          eventsByAuditorium,
          monthlyEvents: [],
        })
      }
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateReport = async () => {
    // Implementar geração de relatório
    console.log("Gerando relatório para o período:", selectedPeriod)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando estatísticas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Estatísticas</h1>
          <p className="text-gray-600">Relatórios e análises do sistema</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Últimos 7 dias</SelectItem>
              <SelectItem value="30">Últimos 30 dias</SelectItem>
              <SelectItem value="90">Últimos 90 dias</SelectItem>
              <SelectItem value="365">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={generateReport} className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Gerar Relatório
          </Button>
        </div>
      </div>

      {stats && (
        <>
          {/* Cards de estatísticas principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Eventos</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalEvents}</div>
                <p className="text-xs text-muted-foreground">Últimos {selectedPeriod} dias</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Auditórios</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAuditoriums}</div>
                <p className="text-xs text-muted-foreground">Disponíveis</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Cadastrados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">R$ {stats.monthlyRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Últimos {selectedPeriod} dias</p>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos e tabelas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Eventos por Status</CardTitle>
                <CardDescription>Distribuição dos eventos por status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.eventsByStatus.map((item) => (
                    <div key={item.status} className="flex justify-between items-center">
                      <span className="capitalize">{item.status}</span>
                      <span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Eventos por Auditório</CardTitle>
                <CardDescription>Utilização dos auditórios</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.eventsByAuditorium.map((item) => (
                    <div key={item.auditorium_name} className="flex justify-between items-center">
                      <span>{item.auditorium_name}</span>
                      <span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
