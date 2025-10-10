"use client"

import { Button } from "@/components/ui/button"
import { LogOut, Settings, Bell, User } from "lucide-react"
import { adminAuth } from "@/lib/admin-auth"

interface AdminHeaderProps {
  onLogout: () => void
}

export function AdminHeader({ onLogout }: AdminHeaderProps) {
  const handleLogout = () => {
    adminAuth.logout()
    onLogout()
  }

  return (
    <header className="bg-white/90 backdrop-blur-md shadow-xl border-b-4 border-[var(--color-babyland-blue)] sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center gap-2 bg-white/50 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-300 hover-lift focus-ring shadow-md"
            >
              <LogOut className="h-4 w-4" />
              <span className="font-medium">تسجيل الخروج</span>
            </Button>
          </div>

          <div className="text-center">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
              alt="Babyland Logo"
              className="h-16 w-16 mx-auto mb-2 rounded-full border-4 border-[var(--color-babyland-blue)] shadow-xl hover-lift hover-glow animate-pulse-soft"
            />
            <h1 className="text-2xl font-bold gradient-text tracking-wide">لوحة التحكم</h1>
            <p className="text-sm text-[var(--color-babyland-pink)] font-medium">بيبي لاند - إدارة المتجر</p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="relative hover:bg-[var(--color-babyland-light-blue)] hover:text-[var(--color-babyland-blue)] transition-all duration-300 hover-scale focus-ring"
              title="الإشعارات"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse"></span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-[var(--color-babyland-light-blue)] hover:text-[var(--color-babyland-blue)] transition-all duration-300 hover-scale focus-ring"
              title="الإعدادات"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-blue-100 rounded-full shadow-md">
              <User className="h-4 w-4 text-[var(--color-babyland-blue)]" />
              <span className="text-sm font-medium text-[var(--color-babyland-blue)]">المدير</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
