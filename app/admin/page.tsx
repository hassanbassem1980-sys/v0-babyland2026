"use client"

import { useState, useEffect } from "react"
import { AdminLogin } from "@/components/admin-login"
import { AdminHeader } from "@/components/admin-header"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminDashboardOverview } from "@/components/admin-dashboard-overview"
import { ProductManagement } from "@/components/product-management"
import { OrderManagement } from "@/components/order-management"
import { StockManagement } from "@/components/stock-management"
import { DepositsManagement } from "@/components/deposits-management"
import { NewCustomersExport } from "@/components/new-customers-export"
import { TotalSales } from "@/components/total-sales"
import { adminAuth } from "@/lib/admin-auth"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeSection, setActiveSection] = useState("dashboard")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check authentication status on mount
    const checkAuth = () => {
      const authenticated = adminAuth.isAuthenticated()
      setIsAuthenticated(authenticated)
      setLoading(false)

      // Extend session if authenticated
      if (authenticated) {
        adminAuth.extendSession()
      }
    }

    checkAuth()
  }, [])

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setActiveSection("dashboard")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-[var(--color-babyland-blue)] border-t-transparent mx-auto mb-6 shadow-lg"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-[var(--color-babyland-pink)] opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold gradient-text mb-2">جاري التحميل...</h2>
          <p className="text-muted-foreground">يرجى الانتظار</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <AdminDashboardOverview />
      case "products":
        return <ProductManagement />
      case "orders":
        return <OrderManagement />
      case "invoices":
        return (
          <div className="text-center py-16 animate-fade-in">
            <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-8 rounded-2xl shadow-xl max-w-md mx-auto">
              <h2 className="text-2xl font-bold gradient-text mb-4">الفواتير</h2>
              <p className="text-muted-foreground text-lg">يمكنك إنشاء الفواتير من قسم إدارة الطلبات</p>
            </div>
          </div>
        )
      case "stock":
        return <StockManagement />
      case "alerts":
        return <StockManagement />
      case "deposits":
        return <DepositsManagement />
      case "new-customers":
        return <NewCustomersExport />
      case "sales":
        return <TotalSales />
      default:
        return <AdminDashboardOverview />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] animate-fade-in">
      <AdminHeader onLogout={handleLogout} />

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 animate-slide-up">
            <div className="min-h-[600px]">{renderContent()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
