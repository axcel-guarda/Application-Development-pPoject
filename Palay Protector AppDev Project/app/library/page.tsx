"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, ChevronDown, ChevronUp, AlertCircle, Leaf, Shield, Droplets } from "lucide-react"
import { diseases, type Disease } from "@/lib/db"

export default function LibraryPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading: authLoading } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filteredDiseases, setFilteredDiseases] = useState<Disease[]>(diseases)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    const diseaseParam = searchParams.get("disease")
    if (diseaseParam) {
      setExpandedId(diseaseParam)
      // Scroll to the disease card after a short delay
      setTimeout(() => {
        const element = document.getElementById(`disease-${diseaseParam}`)
        element?.scrollIntoView({ behavior: "smooth", block: "center" })
      }, 100)
    }
  }, [searchParams])

  useEffect(() => {
    const filtered = diseases.filter(
      (disease) =>
        disease.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        disease.scientificName.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setFilteredDiseases(filtered)
  }, [searchQuery])

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Disease Library" subtitle="Browse rice diseases" />

      <main className="mx-auto max-w-lg space-y-6 p-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search diseases..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Disease Cards */}
        <div className="space-y-4">
          {filteredDiseases.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No diseases found</p>
              </CardContent>
            </Card>
          ) : (
            filteredDiseases.map((disease) => {
              const isExpanded = expandedId === disease.id

              return (
                <Card
                  key={disease.id}
                  id={`disease-${disease.id}`}
                  className={isExpanded ? "border-2 border-primary" : ""}
                >
                  <CardHeader className="cursor-pointer" onClick={() => toggleExpand(disease.id)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{disease.name}</CardTitle>
                        <CardDescription className="mt-1 italic">{disease.scientificName}</CardDescription>
                      </div>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </CardHeader>

                  {isExpanded && (
                    <CardContent className="space-y-6 border-t pt-6">
                      {/* Description */}
                      <div>
                        <p className="text-pretty text-sm text-muted-foreground">{disease.description}</p>
                      </div>

                      {/* Symptoms */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
                            <AlertCircle className="h-4 w-4 text-destructive" />
                          </div>
                          <h3 className="font-semibold text-foreground">Symptoms</h3>
                        </div>
                        <ul className="space-y-2 pl-10">
                          {disease.symptoms.map((symptom, index) => (
                            <li key={index} className="text-sm text-muted-foreground">
                              • {symptom}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Treatment */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            <Droplets className="h-4 w-4 text-primary" />
                          </div>
                          <h3 className="font-semibold text-foreground">Treatment</h3>
                        </div>
                        <p className="text-pretty pl-10 text-sm text-muted-foreground">{disease.treatment}</p>
                      </div>

                      {/* Prevention */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/50">
                            <Shield className="h-4 w-4 text-accent-foreground" />
                          </div>
                          <h3 className="font-semibold text-foreground">Prevention</h3>
                        </div>
                        <ul className="space-y-2 pl-10">
                          {disease.prevention.map((method, index) => (
                            <li key={index} className="text-sm text-muted-foreground">
                              • {method}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  )}
                </Card>
              )
            })
          )}
        </div>

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardContent className="flex items-start gap-3 p-4">
            <Leaf className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Early Detection is Key</p>
              <p className="text-pretty text-xs text-muted-foreground">
                Regular monitoring and early detection of rice diseases can significantly reduce crop losses and improve
                yield quality.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  )
}
