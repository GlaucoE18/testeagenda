import { createClient } from "@/lib/supabase/server"
import { AuditoriumForm } from "@/components/auditoriums/auditorium-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect, notFound } from "next/navigation"

interface EditAuditoriumPageProps {
  params: {
    id: string
  }
}

export default async function EditAuditoriumPage({ params }: EditAuditoriumPageProps) {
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

  // Fetch auditorium data
  const { data: auditorium, error } = await supabase.from("auditoriums").select("*").eq("id", params.id).single()

  if (error || !auditorium) {
    notFound()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/dashboard/auditoriums/${params.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Editar Auditório</h1>
          <p className="text-gray-600">Atualize as informações do auditório</p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Informações do Auditório</CardTitle>
        </CardHeader>
        <CardContent>
          <AuditoriumForm auditorium={auditorium} />
        </CardContent>
      </Card>
    </div>
  )
}
