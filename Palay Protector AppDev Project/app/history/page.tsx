"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar, Trash2, AlertCircle, TrendingUp } from "lucide-react"
import { getDetectionHistory, clearDetectionHistory, type DetectionHistory } from "@/lib/db"
import Image from "next/image"
import Link from "next/link"

export default function HistoryPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [history, setHistory] = useState<DetectionHistory[]>([])
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      const userHistory = getDetectionHistory(user.id)
      setHistory(userHistory)
    }
  }, [user])

  const handleClearHistory = () => {
    if (user) {
      clearDetectionHistory(user.id)
      setHistory([])
      setShowClearConfirm(false)
    }
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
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
      <AppHeader title="Detection History" subtitle="Your past detections" />

      <main className="mx-auto max-w-lg space-y-6 p-4">
        {/* Stats Card */}
        {history.length > 0 && (
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Total Detections</p>
                  <p className="text-xs text-muted-foreground">All time</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-primary">{history.length}</p>
            </CardContent>
          </Card>
        )}

        {/* Clear History Button */}
        {history.length > 0 && !showClearConfirm && (
          <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowClearConfirm(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Clear History
          </Button>
        )}

        {/* Clear Confirmation */}
        {showClearConfirm && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="mb-3 text-sm">
                Are you sure you want to clear all detection history? This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="destructive" onClick={handleClearHistory}>
                  Yes, Clear All
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowClearConfirm(false)}>
                  Cancel
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* History List */}
        {history.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">No Detection History</p>
                <p className="text-pretty text-sm text-muted-foreground">
                  Start detecting diseases to see your history here
                </p>
              </div>
              <Link href="/detect">
                <Button>Start Detection</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {history.map((detection) => (
              <Card key={detection.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={detection.imageUrl || "/placeholder.svg"}
                        alt={detection.disease}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-foreground">{detection.disease}</h3>
                          <p className="text-xs text-muted-foreground">{formatDate(detection.timestamp)}</p>
                        </div>
                        <Badge variant={detection.confidence >= 90 ? "default" : "secondary"}>
                          {detection.confidence}%
                        </Badge>
                      </div>

                      {detection.symptoms && detection.symptoms.length > 0 && (
                        <p className="text-pretty text-xs text-muted-foreground line-clamp-2">
                          {detection.symptoms[0]}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
