"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useRouter } from "next/navigation"

interface Profile {
  id: string
  email: string
  full_name: string
  role: string
  department: string
  is_active: boolean
  created_at: string
}

export default function UsersManagementPage() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null)
  const [newRole, setNewRole] = useState("")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkAdminAccess()
    fetchProfiles()
  }, [])

  const checkAdminAccess = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (!profile || profile.role !== "admin") {
      router.push("/dashboard")
      return
    }
  }

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setProfiles(data || [])
    } catch (error) {
      console.error("Erro ao buscar perfis:", error)
      setError("Erro ao carregar usuários")
    } finally {
      setIsLoading(false)
    }
  }

  const updateUserRole = async () => {
    if (!selectedUser || !newRole) return

    try {
      const { error } = await supabase.rpc("promote_user_to_admin", {
        user_email: selectedUser.email,
      })

      if (error) throw error

      // Atualizar localmente
      setProfiles(profiles.map((p) => (p.id === selectedUser.id ? { ...p, role: newRole } : p)))

      setSelectedUser(null)
      setNewRole("")
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error)
      setError("Erro ao atualizar permissões do usuário")
    }
  }

  const getRoleBadge = (role: string) => {
    const variants = {
      admin: "destructive",
      manager: "default",
      staff: "secondary",
    } as const

    const labels = {
      admin: "Administrador",
      manager: "Gerente",
      staff: "Funcionário",
    }

    return <Badge variant={variants[role as keyof typeof variants]}>{labels[role as keyof typeof labels]}</Badge>
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando usuários...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gerenciar Usuários</h1>
        <p className="text-gray-600">Gerencie permissões e acesso dos usuários do sistema</p>
      </div>

      {error && <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">{error}</div>}

      <div className="grid gap-4">
        {profiles.map((profile) => (
          <Card key={profile.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{profile.full_name}</h3>
                    {getRoleBadge(profile.role)}
                  </div>
                  <p className="text-gray-600">{profile.email}</p>
                  <p className="text-sm text-gray-500">{profile.department}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedUser(profile)
                          setNewRole(profile.role)
                        }}
                      >
                        Editar Permissões
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Editar Permissões</DialogTitle>
                        <DialogDescription>Altere as permissões de {profile.full_name}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Nova Função</Label>
                          <Select value={newRole} onValueChange={setNewRole}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="staff">Funcionário</SelectItem>
                              <SelectItem value="manager">Gerente</SelectItem>
                              <SelectItem value="admin">Administrador</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setSelectedUser(null)}>
                            Cancelar
                          </Button>
                          <Button onClick={updateUserRole}>Salvar Alterações</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
