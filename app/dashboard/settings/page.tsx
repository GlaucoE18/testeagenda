"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Settings, Save, Bell, Shield, Database, Palette } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    siteName: "Agenda Plataforma",
    siteDescription: "Sistema de gerenciamento de auditórios",
    emailNotifications: true,
    pushNotifications: false,
    maintenanceMode: false,
    maxEventsPerDay: 10,
    bookingAdvanceDays: 30,
    autoApproval: false,
  })
  const { toast } = useToast()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("system_settings").select("*").single()

      if (data && !error) {
        setSettings((prev) => ({ ...prev, ...data.settings }))
      }
    } catch (error) {
      console.error("Error loading settings:", error)
    }
  }

  const saveSettings = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("system_settings").upsert({
        id: 1,
        settings: settings,
        updated_at: new Date().toISOString(),
      })

      if (error) throw error

      toast({
        title: "Configurações salvas",
        description: "As configurações foram atualizadas com sucesso.",
      })
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updateSetting = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center space-x-2">
            <Settings className="h-8 w-8" />
            <span>Configurações</span>
          </h1>
          <p className="text-gray-600 text-sm md:text-base">Gerencie as configurações do sistema</p>
        </div>
        <Badge variant="secondary" className="w-fit">
          <Shield className="h-3 w-3 mr-1" />
          Admin Only
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Configurações Gerais</span>
            </CardTitle>
            <CardDescription>Configure as informações básicas do sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Nome do Sistema</Label>
              <Input
                id="siteName"
                value={settings.siteName}
                onChange={(e) => updateSetting("siteName", e.target.value)}
                placeholder="Nome do sistema"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="siteDescription">Descrição</Label>
              <Textarea
                id="siteDescription"
                value={settings.siteDescription}
                onChange={(e) => updateSetting("siteDescription", e.target.value)}
                placeholder="Descrição do sistema"
                rows={3}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Modo de Manutenção</Label>
                <p className="text-sm text-gray-500">Ativar para bloquear acesso ao sistema</p>
              </div>
              <Switch
                checked={settings.maintenanceMode}
                onCheckedChange={(checked) => updateSetting("maintenanceMode", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notificações</span>
            </CardTitle>
            <CardDescription>Configure as preferências de notificação</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Notificações por Email</Label>
                <p className="text-sm text-gray-500">Enviar notificações importantes por email</p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => updateSetting("emailNotifications", checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Notificações Push</Label>
                <p className="text-sm text-gray-500">Enviar notificações push no navegador</p>
              </div>
              <Switch
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => updateSetting("pushNotifications", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Booking Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Configurações de Reserva</span>
            </CardTitle>
            <CardDescription>Configure as regras de reserva de auditórios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="maxEvents">Máximo de Eventos por Dia</Label>
              <Input
                id="maxEvents"
                type="number"
                value={settings.maxEventsPerDay}
                onChange={(e) => updateSetting("maxEventsPerDay", Number.parseInt(e.target.value))}
                min="1"
                max="50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="advanceDays">Dias de Antecedência para Reserva</Label>
              <Input
                id="advanceDays"
                type="number"
                value={settings.bookingAdvanceDays}
                onChange={(e) => updateSetting("bookingAdvanceDays", Number.parseInt(e.target.value))}
                min="1"
                max="365"
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Aprovação Automática</Label>
                <p className="text-sm text-gray-500">Aprovar reservas automaticamente</p>
              </div>
              <Switch
                checked={settings.autoApproval}
                onCheckedChange={(checked) => updateSetting("autoApproval", checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>Informações do Sistema</CardTitle>
            <CardDescription>Informações sobre o sistema atual</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-gray-500">Versão</p>
                <p className="text-gray-900">1.0.0</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Última Atualização</p>
                <p className="text-gray-900">Hoje</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Usuários Ativos</p>
                <p className="text-gray-900">12</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Auditórios</p>
                <p className="text-gray-900">5</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={loading} className="w-full md:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Salvando..." : "Salvar Configurações"}
        </Button>
      </div>
    </div>
  )
}
