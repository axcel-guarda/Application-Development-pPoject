"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AppHeader } from "@/components/app-header"
import { BottomNav } from "@/components/bottom-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, Upload, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import Image from "next/image"
import { diseases, saveDetectionHistory, getDiseaseById } from "@/lib/db"
import Link from "next/link"

export default function DetectPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<{
    disease: string
    confidence: number
    diseaseId: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyze = async () => {
    if (!selectedImage || !user) return

    setIsAnalyzing(true)

    // Simulate AI detection with random disease
    await new Promise((resolve) => setTimeout(resolve, 2500))

    const randomDisease = diseases[Math.floor(Math.random() * diseases.length)]
    const confidence = Math.floor(Math.random() * 20) + 80 // 80-100%

    const detectionResult = {
      disease: randomDisease.name,
      confidence,
      diseaseId: randomDisease.id,
    }

    setResult(detectionResult)
    setIsAnalyzing(false)

    // Save to history
    const diseaseData = getDiseaseById(randomDisease.id)
    saveDetectionHistory({
      userId: user.id,
      disease: randomDisease.name,
      confidence,
      imageUrl: selectedImage,
      timestamp: new Date().toISOString(),
      symptoms: diseaseData?.symptoms,
      treatment: diseaseData?.treatment,
    })
  }

  const handleReset = () => {
    setSelectedImage(null)
    setResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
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
      <AppHeader title="Disease Detection" subtitle="Upload or capture image" />

      <main className="mx-auto max-w-lg space-y-6 p-4">
        {!selectedImage ? (
          <Card>
            <CardHeader>
              <CardTitle>Upload Rice Plant Image</CardTitle>
              <CardDescription>Take a clear photo of the affected rice plant for accurate detection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="image-upload"
              />

              <div className="grid gap-3">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-auto flex-col gap-2 py-8"
                  variant="outline"
                >
                  <Upload className="h-8 w-8" />
                  <div className="text-center">
                    <p className="font-semibold">Upload from Gallery</p>
                    <p className="text-xs text-muted-foreground">Select an image from your device</p>
                  </div>
                </Button>

                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-auto flex-col gap-2 py-8"
                  variant="outline"
                >
                  <Camera className="h-8 w-8" />
                  <div className="text-center">
                    <p className="font-semibold">Take Photo</p>
                    <p className="text-xs text-muted-foreground">Capture using your camera</p>
                  </div>
                </Button>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  For best results, ensure good lighting and focus on affected areas
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={selectedImage || "/placeholder.svg"}
                    alt="Selected rice plant"
                    fill
                    className="object-cover"
                  />
                  {!result && !isAnalyzing && (
                    <button
                      onClick={handleReset}
                      className="absolute right-2 top-2 rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            {!result && !isAnalyzing && (
              <Button onClick={handleAnalyze} className="w-full" size="lg">
                <Camera className="mr-2 h-5 w-5" />
                Analyze Image
              </Button>
            )}

            {isAnalyzing && (
              <Card className="border-primary/50">
                <CardContent className="flex items-center gap-4 p-6">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <div>
                    <p className="font-semibold text-foreground">Analyzing image...</p>
                    <p className="text-sm text-muted-foreground">AI is detecting disease patterns</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {result && (
              <div className="space-y-4">
                <Card className="border-2 border-primary">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                      <CardTitle>Detection Complete</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Detected Disease</p>
                      <p className="text-2xl font-bold text-foreground">{result.disease}</p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Confidence Level</p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${result.confidence}%` }}
                          />
                        </div>
                        <span className="text-lg font-bold text-primary">{result.confidence}%</span>
                      </div>
                    </div>

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-sm">
                        This is an AI prediction. Consult with agricultural experts for confirmation.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>

                <div className="grid gap-3">
                  <Link href={`/library?disease=${result.diseaseId}`}>
                    <Button className="w-full" size="lg">
                      View Disease Details
                    </Button>
                  </Link>

                  <Button onClick={handleReset} variant="outline" size="lg" className="w-full bg-transparent">
                    Detect Another
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-base">Detection Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Capture clear, well-lit images of affected leaves</p>
            <p>• Focus on visible disease symptoms</p>
            <p>• Avoid blurry or dark images</p>
            <p>• Include close-up shots of lesions or spots</p>
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  )
}
