"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Camera, BookOpen, History, TrendingUp, AlertTriangle, Leaf } from "lucide-react"
import Link from "next/link"
import { getDetectionHistory } from "@/lib/db"

export default function HomePage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [recentDetections, setRecentDetections] = useState(0)
  const [greeting, setGreeting] = useState("")

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user) {
      const history = getDetectionHistory(user.id)
      setRecentDetections(history.length)
    }

    const hour = new Date().getHours()
    if (hour < 12) setGreeting("Good morning")
    else if (hour < 18) setGreeting("Good afternoon")
    else setGreeting("Good evening")
  }, [user])

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Palay Protector" subtitle="Rice Disease Detection" />

      <main className="mx-auto max-w-lg space-y-6 p-4">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            {greeting}, {user.name.split(" ")[0]}
          </h2>
          <p className="text-pretty text-muted-foreground">Protect your rice crops with AI-powered disease detection</p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-3">
          <Link href="/detect" className="block">
            <Card className="cursor-pointer border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 transition-all hover:border-primary/40 hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Camera className="h-7 w-7" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Detect Disease</h3>
                  <p className="text-sm text-muted-foreground">Upload or capture rice plant image</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <Link href="/library">
              <Card className="cursor-pointer transition-all hover:shadow-md">
                <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                    <BookOpen className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">Disease Library</h3>
                    <p className="text-xs text-muted-foreground">Browse diseases</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/history">
              <Card className="cursor-pointer transition-all hover:shadow-md">
                <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                    <History className="h-6 w-6 text-secondary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">History</h3>
                    <p className="text-xs text-muted-foreground">View detections</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Activity</CardTitle>
            <CardDescription>Detection statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Total Detections</p>
                  <p className="text-xs text-muted-foreground">All time</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-primary">{recentDetections}</p>
            </div>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Quick Tip</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-pretty text-sm text-muted-foreground">
              For best results, take clear photos of affected leaves in good lighting. Capture close-up shots showing
              disease symptoms clearly.
            </p>
          </CardContent>
        </Card>

        {/* Common Diseases Alert */}
        <Card className="border-l-4 border-l-destructive/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <CardTitle className="text-lg">Disease Alert</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-pretty text-sm text-muted-foreground">
              Rice blast and bacterial leaf blight are common during rainy season. Monitor your crops regularly and
              detect early for better management.
            </p>
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  )
}
