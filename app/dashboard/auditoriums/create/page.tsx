import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AuditoriumForm } from "@/components/auditoriums/auditorium-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function CreateAuditoriumPage() {
  const supabase = await createClient()

  // Check authentication and permissions
  const {
    data: { user },
  } = await supabase.auth.getUser()

  console.log("[v0] CreateAuditoriumPage - User:", user?.id)

  if (!user) {
    console.log("[v0] CreateAuditoriumPage - No user, redirecting to login")
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  console.log("[v0] CreateAuditoriumPage - Profile:", profile)

  if (!profile || !["manager", "admin"].includes(profile.role)) {
    console.log("[v0] CreateAuditoriumPage - Insufficient permissions, redirecting to dashboard")
    redirect("/dashboard")
  }

  console.log("[v0] CreateAuditoriumPage - Access granted")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/auditoriums">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Novo Auditório</h1>
          <p className="text-gray-600">Criar um novo auditório</p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <AuditoriumForm />
      </div>
    </div>
  )
}
