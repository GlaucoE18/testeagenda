"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, Users, MapPin, Calendar, DollarSign } from "lucide-react"
import { useRouter } from "next/navigation"

interface AuditoriumCardProps {
  auditorium: {
    id: string
    name: string
    description?: string
    capacity: number
    location: string
    equipment?: string[]
    hourly_rate?: number
    is_active: boolean
  }
  eventsCount?: number
}

export function AuditoriumCard({ auditorium, eventsCount = 0 }: AuditoriumCardProps) {
  const router = useRouter()

  const handleViewDetails = () => {
    console.log("[v0] AuditoriumCard - Navigating to details:", `/dashboard/auditoriums/${auditorium.id}`)
    router.push(`/dashboard/auditoriums/${auditorium.id}`)
  }

  const handleBookEvent = () => {
    console.log(
      "[v0] AuditoriumCard - Navigating to create event:",
      `/dashboard/events/create?auditorium=${auditorium.id}`,
    )
    router.push(`/dashboard/events/create?auditorium=${auditorium.id}`)
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="h-5 w-5 text-orange-600" />
            <CardTitle className="text-lg">{auditorium.name}</CardTitle>
          </div>
          <Badge variant={auditorium.is_active ? "default" : "secondary"}>
            {auditorium.is_active ? "Ativo" : "Inativo"}
          </Badge>
        </div>
        {auditorium.description && <p className="text-sm text-gray-600 mt-2">{auditorium.description}</p>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4 text-gray-500" />
            <span>{auditorium.capacity} pessoas</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="truncate">{auditorium.location}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span>{eventsCount} eventos</span>
          </div>
          {auditorium.hourly_rate && (
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <span>R$ {auditorium.hourly_rate}/hora</span>
            </div>
          )}
        </div>

        {auditorium.equipment && auditorium.equipment.length > 0 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Equipamentos:</p>
            <div className="flex flex-wrap gap-1">
              {auditorium.equipment.slice(0, 3).map((item, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {item}
                </Badge>
              ))}
              {auditorium.equipment.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{auditorium.equipment.length - 3} mais
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="flex space-x-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={handleViewDetails}>
            Ver Detalhes
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-orange-600 hover:bg-orange-700"
            onClick={handleBookEvent}
            disabled={!auditorium.is_active}
          >
            Agendar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
