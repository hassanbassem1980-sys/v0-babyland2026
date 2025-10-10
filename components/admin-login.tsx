"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lock, Eye, EyeOff } from "lucide-react"
import { adminAuth } from "@/lib/admin-auth"

interface AdminLoginProps {
  onLogin: () => void
}

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Simulate loading for better UX
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (adminAuth.login(password)) {
      onLogin()
    } else {
      setError("كلمة المرور غير صحيحة")
      setPassword("")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
              alt="Babyland Logo"
              className="h-20 w-20 mx-auto rounded-full border-2 border-[var(--color-babyland-blue)]"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-[var(--color-babyland-blue)]">لوحة التحكم</CardTitle>
          <p className="text-[var(--color-babyland-pink)]">بيبي لاند - إدارة المتجر</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-right flex items-center gap-2">
                <Lock className="h-4 w-4" />
                كلمة المرور
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="text-right pr-10"
                  placeholder="أدخل كلمة المرور"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 h-auto p-1"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive text-right">{error}</p>}
            </div>

            <Button
              type="submit"
              className="w-full bg-[var(--color-babyland-blue)] hover:bg-[var(--color-babyland-blue)]/90"
              disabled={loading}
            >
              {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">للوصول إلى لوحة التحكم، يرجى إدخال كلمة المرور الصحيحة</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
