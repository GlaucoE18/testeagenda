"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Calendar, Home, Building2, Users, Settings, LogOut, X, BarChart3 } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface SidebarProps {
  className?: string
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ className, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [userRole, setUserRole] = useState<string>("")

  useEffect(() => {
    getUserRole()
  }, [])

  const getUserRole = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

      if (profile) {
        setUserRole(profile.role)
      }
    }
  }

  const getNavigation = () => {
    const baseNavigation = [
      { name: "Dashboard", href: "/dashboard", icon: Home, roles: ["staff", "manager", "admin"] },
      { name: "Calendário", href: "/dashboard/calendar", icon: Calendar, roles: ["staff", "manager", "admin"] },
      { name: "Eventos", href: "/dashboard/events", icon: Calendar, roles: ["staff", "manager", "admin"] },
    ]

    const managerNavigation = [
      { name: "Auditórios", href: "/dashboard/auditoriums", icon: Building2, roles: ["manager", "admin"] },
      { name: "Estatísticas", href: "/dashboard/stats", icon: BarChart3, roles: ["manager", "admin"] },
    ]

    const adminNavigation = [
      { name: "Usuários", href: "/dashboard/admin/users", icon: Users, roles: ["admin"] },
      { name: "Configurações", href: "/dashboard/settings", icon: Settings, roles: ["admin"] },
    ]

    const allNavigation = [...baseNavigation, ...managerNavigation, ...adminNavigation]

    return allNavigation.filter((item) => item.roles.includes(userRole))
  }

  const navigation = getNavigation()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const handleNavClick = () => {
    if (onClose) {
      onClose()
    }
  }

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed left-0 top-0 z-50 h-full w-64 transform bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full",
          className,
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Agenda</h1>
                <p className="text-xs text-gray-500">Plataforma</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={handleNavClick}
                    className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-orange-50 text-orange-700 border-r-2 border-orange-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                    )}
                  >
                    <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </ScrollArea>

          <Separator />

          <div className="p-4">
            <div className="mb-3 px-3 py-2 bg-gray-50 rounded-md">
              <p className="text-xs text-gray-500">Logado como:</p>
              <p className="text-sm font-medium text-gray-900 truncate">
                {userRole === "admin" && "Administrador"}
                {userRole === "manager" && "Gerente"}
                {userRole === "staff" && "Funcionário"}
              </p>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-600 hover:text-gray-900"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
              Sair
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
