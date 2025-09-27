"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Eye, Edit, MoreHorizontal, Search, Users, MapPin } from "lucide-react"
import Link from "next/link"
import { DeleteAuditoriumButton } from "./delete-auditorium-button"

interface Auditorium {
  id: string
  name: string
  capacity: number
  location?: string
  description?: string
  is_active: boolean
  eventsCount: number
  created_at: string
}

interface AuditoriumsTableProps {
  auditoriums: Auditorium[]
  userRole: string
}

export function AuditoriumsTable({ auditoriums, userRole }: AuditoriumsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredAuditoriums = auditoriums.filter(
    (auditorium) =>
      auditorium.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (auditorium.location && auditorium.location.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar auditórios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Capacidade</TableHead>
              <TableHead>Localização</TableHead>
              <TableHead>Eventos</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAuditoriums.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {searchTerm ? "Nenhum auditório encontrado" : "Nenhum auditório cadastrado"}
                </TableCell>
              </TableRow>
            ) : (
              filteredAuditoriums.map((auditorium) => (
                <TableRow key={auditorium.id}>
                  <TableCell className="font-medium">
                    <div>
                      <p className="font-semibold">{auditorium.name}</p>
                      {auditorium.description && (
                        <p className="text-sm text-muted-foreground truncate max-w-xs">{auditorium.description}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                      {auditorium.capacity}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                      {auditorium.location || "Não informado"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{auditorium.eventsCount} eventos</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={auditorium.is_active ? "default" : "secondary"}>
                      {auditorium.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div suppressHydrationWarning>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/auditoriums/${auditorium.id}`} className="flex items-center">
                              <Eye className="mr-2 h-4 w-4" />
                              Ver detalhes
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/auditoriums/${auditorium.id}/edit`} className="flex items-center">
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          {userRole === "admin" && (
                            <DropdownMenuItem asChild>
                              <DeleteAuditoriumButton
                                auditoriumId={auditorium.id}
                                auditoriumName={auditorium.name}
                                variant="menu"
                              />
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
