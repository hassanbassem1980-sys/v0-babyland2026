"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  Users,
  DollarSign,
  FileText,
  ArrowUp,
  ArrowDown,
  Activity,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  lowStockProducts: number
  totalRevenue: number
  todayOrders: number
}

export function AdminDashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    totalRevenue: 0,
    todayOrders: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const supabase = createClient()

        // Fetch products stats
        const { count: totalProducts } = await supabase.from("products").select("*", { count: "exact", head: true })

        const { count: lowStockProducts } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .lte("stock_quantity", 5)

        // Fetch orders stats
        const { count: totalOrders } = await supabase.from("orders").select("*", { count: "exact", head: true })

        const { count: pendingOrders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("status", "pending")

        // Fetch today's orders
        const today = new Date().toISOString().split("T")[0]
        const { count: todayOrders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .gte("created_at", `${today}T00:00:00`)
          .lt("created_at", `${today}T23:59:59`)

        // Fetch revenue
        const { data: orders } = await supabase.from("orders").select("subtotal")
        const totalRevenue = orders?.reduce((sum, order) => sum + (order.subtotal || 0), 0) || 0

        setStats({
          totalProducts: totalProducts || 0,
          totalOrders: totalOrders || 0,
          pendingOrders: pendingOrders || 0,
          lowStockProducts: lowStockProducts || 0,
          totalRevenue,
          todayOrders: todayOrders || 0,
        })
      } catch (error) {
        console.error("Error fetching dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    {
      title: "إجمالي المنتجات",
      value: stats.totalProducts,
      icon: Package,
      color: "text-[var(--color-babyland-blue)]",
      bgColor: "bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100",
      borderColor: "border-[var(--color-babyland-blue)]",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "إجمالي الطلبات",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "text-[var(--color-babyland-pink)]",
      bgColor: "bg-gradient-to-br from-[var(--color-babyland-light-pink)] to-pink-100",
      borderColor: "border-[var(--color-babyland-pink)]",
      trend: "+8%",
      trendUp: true,
    },
    {
      title: "الطلبات المعلقة",
      value: stats.pendingOrders,
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-gradient-to-br from-orange-50 to-orange-100",
      borderColor: "border-orange-300",
      trend: "-3%",
      trendUp: false,
    },
    {
      title: "منتجات قليلة المخزون",
      value: stats.lowStockProducts,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-gradient-to-br from-red-50 to-red-100",
      borderColor: "border-red-300",
      trend: "+5%",
      trendUp: true,
      alert: true,
    },
    {
      title: "إجمالي الإيرادات",
      value: `${stats.totalRevenue.toLocaleString()} جنيه`,
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-gradient-to-br from-green-50 to-green-100",
      borderColor: "border-green-300",
      trend: "+15%",
      trendUp: true,
    },
    {
      title: "طلبات اليوم",
      value: stats.todayOrders,
      icon: TrendingUp,
      color: "text-[var(--color-babyland-blue)]",
      bgColor: "bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100",
      borderColor: "border-[var(--color-babyland-blue)]",
      trend: "+25%",
      trendUp: true,
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="shadow-lg animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <CardContent className="p-6">
              <div className="loading-shimmer h-20 rounded-lg"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="text-center">
        <h2 className="text-3xl font-bold gradient-text mb-3">نظرة عامة على المتجر</h2>
        <p className="text-muted-foreground text-lg">ملخص شامل لحالة المتجر والأداء</p>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon
          const TrendIcon = card.trendUp ? ArrowUp : ArrowDown
          return (
            <Card
              key={index}
              className={`hover-lift shadow-xl transition-all duration-300 border-2 ${card.borderColor} card-interactive animate-fade-in ${card.alert ? "animate-pulse-soft" : ""}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-right flex-1">
                    <p className="text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
                    <p className="text-3xl font-bold gradient-text">{card.value}</p>
                  </div>
                  <div className={`p-4 rounded-xl ${card.bgColor} shadow-lg hover-scale`}>
                    <Icon className={`h-8 w-8 ${card.color}`} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      card.trendUp ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    <TrendIcon className="h-3 w-3" />
                    <span>{card.trend}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Enhanced Quick Actions */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
          <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
            <Activity className="h-6 w-6" />
            <span className="gradient-text text-xl">إجراءات سريعة</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6 hover-lift shadow-lg transition-all duration-300 cursor-pointer border-2 border-[var(--color-babyland-blue)] hover:shadow-xl hover-glow card-interactive animate-fade-in">
              <div className="text-center">
                <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-4 rounded-xl mb-3 mx-auto w-fit hover-scale">
                  <Package className="h-8 w-8 text-[var(--color-babyland-blue)]" />
                </div>
                <p className="font-bold text-[var(--color-babyland-blue)]">إضافة منتج جديد</p>
                <p className="text-xs text-muted-foreground mt-1">إضافة منتج إلى المخزون</p>
              </div>
            </Card>

            <Card
              className="p-6 hover-lift shadow-lg transition-all duration-300 cursor-pointer border-2 border-[var(--color-babyland-pink)] hover:shadow-xl hover-glow card-interactive animate-fade-in"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="text-center">
                <div className="bg-gradient-to-br from-[var(--color-babyland-light-pink)] to-pink-100 p-4 rounded-xl mb-3 mx-auto w-fit hover-scale">
                  <ShoppingCart className="h-8 w-8 text-[var(--color-babyland-pink)]" />
                </div>
                <p className="font-bold text-[var(--color-babyland-pink)]">عرض الطلبات الجديدة</p>
                <p className="text-xs text-muted-foreground mt-1">إدارة الطلبات الواردة</p>
              </div>
            </Card>

            <Card
              className="p-6 hover-lift shadow-lg transition-all duration-300 cursor-pointer border-2 border-orange-300 hover:shadow-xl hover-glow card-interactive animate-fade-in"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="text-center">
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl mb-3 mx-auto w-fit hover-scale">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
                <p className="font-bold text-orange-600">تنبيهات المخزون</p>
                <p className="text-xs text-muted-foreground mt-1">مراجعة المنتجات المنخفضة</p>
              </div>
            </Card>

            <Card
              className="p-6 hover-lift shadow-lg transition-all duration-300 cursor-pointer border-2 border-green-300 hover:shadow-xl hover-glow card-interactive animate-fade-in"
              style={{ animationDelay: "0.3s" }}
            >
              <div className="text-center">
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl mb-3 mx-auto w-fit hover-scale">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <p className="font-bold text-green-600">إنشاء فاتورة</p>
                <p className="text-xs text-muted-foreground mt-1">إنشاء فاتورة جديدة</p>
              </div>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Activity Feed */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <CardHeader>
          <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
            <Activity className="h-5 w-5" />
            <span className="gradient-text">النشاط الأخير</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border-r-4 border-green-400 animate-fade-in">
              <div className="bg-green-100 p-2 rounded-full">
                <ShoppingCart className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1 text-right">
                <p className="font-medium text-green-800">طلب جديد تم استلامه</p>
                <p className="text-sm text-green-600">منذ 5 دقائق</p>
              </div>
            </div>

            <div
              className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg border-r-4 border-blue-400 animate-fade-in"
              style={{ animationDelay: "0.1s" }}
            >
              <div className="bg-blue-100 p-2 rounded-full">
                <Package className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1 text-right">
                <p className="font-medium text-blue-800">تم إضافة منتج جديد</p>
                <p className="text-sm text-blue-600">منذ 15 دقيقة</p>
              </div>
            </div>

            <div
              className="flex items-center gap-4 p-3 bg-orange-50 rounded-lg border-r-4 border-orange-400 animate-fade-in"
              style={{ animationDelay: "0.2s" }}
            >
              <div className="bg-orange-100 p-2 rounded-full">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </div>
              <div className="flex-1 text-right">
                <p className="font-medium text-orange-800">تنبيه: مخزون منخفض</p>
                <p className="text-sm text-orange-600">منذ ساعة</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
