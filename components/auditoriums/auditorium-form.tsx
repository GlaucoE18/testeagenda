"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Save } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface Auditorium {
  id?: string
  name: string
  capacity: number
  location?: string
  description?: string
  is_active: boolean
}

interface AuditoriumFormProps {
  auditorium?: Auditorium
}

export function AuditoriumForm({ auditorium }: AuditoriumFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<Auditorium>({
    name: auditorium?.name || "",
    capacity: auditorium?.capacity || 0,
    location: auditorium?.location || "",
    description: auditorium?.description || "",
    is_active: auditorium?.is_active ?? true,
  })

  const router = useRouter()
  const isEditing = !!auditorium?.id

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()

    try {
      // Validate form
      if (!formData.name.trim()) {
        toast.error("Nome é obrigatório")
        return
      }

      if (formData.capacity <= 0) {
        toast.error("Capacidade deve ser maior que zero")
        return
      }

      const auditoriumData = {
        name: formData.name.trim(),
        capacity: formData.capacity,
        location: formData.location?.trim() || null,
        description: formData.description?.trim() || null,
        is_active: formData.is_active,
      }

      if (isEditing) {
        // Update existing auditorium
        const { error } = await supabase.from("auditoriums").update(auditoriumData).eq("id", auditorium.id)

        if (error) throw error

        toast.success("Auditório atualizado com sucesso")
        router.push(`/dashboard/auditoriums/${auditorium.id}`)
      } else {
        // Create new auditorium
        const { data, error } = await supabase.from("auditoriums").insert([auditoriumData]).select().single()

        if (error) throw error

        toast.success("Auditório criado com sucesso")
        router.push(`/dashboard/auditoriums/${data.id}`)
      }

      router.refresh()
    } catch (error) {
      console.error("Error saving auditorium:", error)
      toast.error(
        isEditing ? `Erro ao atualizar auditório: ${error.message}` : `Erro ao criar auditório: ${error.message}`,
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof Auditorium, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Auditório *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Ex: Auditório Principal"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Capacidade *</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity || ""}
                onChange={(e) => handleInputChange("capacity", Number.parseInt(e.target.value) || 0)}
                placeholder="Ex: 100"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                placeholder="Ex: Prédio A - 2º Andar"
              />
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Descreva as características do auditório..."
                rows={4}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => handleInputChange("is_active", checked)}
              />
              <Label htmlFor="is_active">Auditório ativo</Label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end space-x-4 pt-6 border-t">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isEditing ? "Atualizando..." : "Criando..."}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {isEditing ? "Atualizar Auditório" : "Criar Auditório"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
