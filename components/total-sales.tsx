"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Calendar,
  Download,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Target,
  Users,
  Activity,
  Filter,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface SalesData {
  date: string
  orders_count: number
  total_sales: number
  total_deposits: number
  remaining_amount: number
  avg_order_value: number
}

interface ProductSales {
  product_name: string
  product_code: string
  quantity_sold: number
  total_revenue: number
  orders_count: number
}

interface CustomerAnalytics {
  total_customers: number
  returning_customers: number
  new_customers: number
  avg_orders_per_customer: number
}

export function TotalSales() {
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [productSales, setProductSales] = useState<ProductSales[]>([])
  const [customerAnalytics, setCustomerAnalytics] = useState<CustomerAnalytics>({
    total_customers: 0,
    returning_customers: 0,
    new_customers: 0,
    avg_orders_per_customer: 0,
  })
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState("")
  const [dateRange, setDateRange] = useState("all")
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    fetchSalesData()
    fetchProductSales()
    fetchCustomerAnalytics()
  }, [])

  const fetchSalesData = async () => {
    try {
      const supabase = createClient()
      const { data: orders, error } = await supabase
        .from("orders")
        .select("created_at, subtotal, deposit_amount, total_after_deposit, status")
        .order("created_at", { ascending: false })

      if (error) throw error

      // Group sales by date
      const salesMap = new Map<string, SalesData>()

      orders?.forEach((order) => {
        const date = new Date(order.created_at).toISOString().split("T")[0]

        if (!salesMap.has(date)) {
          salesMap.set(date, {
            date,
            orders_count: 0,
            total_sales: 0,
            total_deposits: 0,
            remaining_amount: 0,
            avg_order_value: 0,
          })
        }

        const dayData = salesMap.get(date)!
        dayData.orders_count++
        dayData.total_sales += order.subtotal
        dayData.total_deposits += order.deposit_amount
        dayData.remaining_amount += order.total_after_deposit
      })

      // Calculate average order value
      salesMap.forEach((data) => {
        data.avg_order_value = data.orders_count > 0 ? data.total_sales / data.orders_count : 0
      })

      setSalesData(
        Array.from(salesMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      )
    } catch (error) {
      console.error("Error fetching sales data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchProductSales = async () => {
    try {
      const supabase = createClient()
      const { data: orderItems, error } = await supabase
        .from("order_items")
        .select("product_name, product_code, quantity, product_price, line_total")

      if (error) throw error

      const productMap = new Map<string, ProductSales>()

      orderItems?.forEach((item) => {
        const key = `${item.product_code}-${item.product_name}`
        if (!productMap.has(key)) {
          productMap.set(key, {
            product_name: item.product_name,
            product_code: item.product_code,
            quantity_sold: 0,
            total_revenue: 0,
            orders_count: 0,
          })
        }

        const productData = productMap.get(key)!
        productData.quantity_sold += item.quantity
        productData.total_revenue += item.line_total
        productData.orders_count++
      })

      setProductSales(
        Array.from(productMap.values())
          .sort((a, b) => b.total_revenue - a.total_revenue)
          .slice(0, 10),
      )
    } catch (error) {
      console.error("Error fetching product sales:", error)
    }
  }

  const fetchCustomerAnalytics = async () => {
    try {
      const supabase = createClient()
      const { data: orders, error } = await supabase.from("orders").select("customer_name, created_at")

      if (error) throw error

      const customerMap = new Map<string, number>()
      orders?.forEach((order) => {
        const count = customerMap.get(order.customer_name) || 0
        customerMap.set(order.customer_name, count + 1)
      })

      const totalCustomers = customerMap.size
      const returningCustomers = Array.from(customerMap.values()).filter((count) => count > 1).length
      const newCustomers = totalCustomers - returningCustomers
      const avgOrdersPerCustomer = orders ? orders.length / totalCustomers : 0

      setCustomerAnalytics({
        total_customers: totalCustomers,
        returning_customers: returningCustomers,
        new_customers: newCustomers,
        avg_orders_per_customer: Math.round(avgOrdersPerCustomer * 10) / 10,
      })
    } catch (error) {
      console.error("Error fetching customer analytics:", error)
    }
  }

  const getOverallTotals = () => {
    return salesData.reduce(
      (totals, day) => ({
        orders_count: totals.orders_count + day.orders_count,
        total_sales: totals.total_sales + day.total_sales,
        total_deposits: totals.total_deposits + day.total_deposits,
        remaining_amount: totals.remaining_amount + day.remaining_amount,
        avg_order_value: 0, // Will calculate separately
      }),
      { orders_count: 0, total_sales: 0, total_deposits: 0, remaining_amount: 0, avg_order_value: 0 },
    )
  }

  const getFilteredData = () => {
    let filtered = salesData

    if (selectedDate) {
      filtered = filtered.filter((data) => data.date === selectedDate)
    }

    if (dateRange !== "all") {
      const now = new Date()
      const filterDate = new Date()

      switch (dateRange) {
        case "today":
          filterDate.setHours(0, 0, 0, 0)
          filtered = filtered.filter((data) => new Date(data.date) >= filterDate)
          break
        case "week":
          filterDate.setDate(now.getDate() - 7)
          filtered = filtered.filter((data) => new Date(data.date) >= filterDate)
          break
        case "month":
          filterDate.setMonth(now.getMonth() - 1)
          filtered = filtered.filter((data) => new Date(data.date) >= filterDate)
          break
      }
    }

    return filtered
  }

  const exportSalesData = () => {
    const csvContent = [
      ["التاريخ", "عدد الطلبات", "إجمالي المبيعات", "إجمالي الودائع", "المبلغ المتبقي", "متوسط قيمة الطلب"],
      ...filteredData.map((data) => [
        new Date(data.date).toLocaleDateString("ar-EG"),
        data.orders_count,
        data.total_sales,
        data.total_deposits,
        data.remaining_amount,
        Math.round(data.avg_order_value),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `sales_report_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const filteredData = getFilteredData()
  const totals = getOverallTotals()
  totals.avg_order_value = totals.orders_count > 0 ? totals.total_sales / totals.orders_count : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center animate-fade-in">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-[var(--color-babyland-blue)] border-t-transparent mx-auto mb-6 shadow-lg"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-[var(--color-babyland-pink)] opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold gradient-text mb-2">جاري تحميل بيانات المبيعات...</h2>
          <p className="text-muted-foreground">يرجى الانتظار</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold gradient-text mb-3">تحليل المبيعات الشامل</h2>
        <p className="text-muted-foreground text-lg">تحليل متقدم لجميع المبيعات والطلبات والعملاء</p>
      </div>

      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover-lift shadow-xl transition-all duration-300 border-2 border-[var(--color-babyland-blue)] card-interactive animate-fade-in">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-[var(--color-babyland-blue)] mb-1">إجمالي المبيعات</p>
                <p className="text-3xl font-bold gradient-text">{totals.total_sales.toLocaleString()} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-4 rounded-xl shadow-lg hover-scale">
                <TrendingUp className="h-8 w-8 text-[var(--color-babyland-blue)]" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <ArrowUp className="h-3 w-3" />
                <span>+18%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-green-300 card-interactive animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-green-600 mb-1">إجمالي الطلبات</p>
                <p className="text-3xl font-bold text-green-700">{totals.orders_count.toLocaleString()}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl shadow-lg hover-scale">
                <ShoppingCart className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <ArrowUp className="h-3 w-3" />
                <span>+12%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-[var(--color-babyland-pink)] card-interactive animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-[var(--color-babyland-pink)] mb-1">إجمالي الودائع</p>
                <p className="text-3xl font-bold text-[var(--color-babyland-pink)]">
                  {totals.total_deposits.toLocaleString()} جنيه
                </p>
              </div>
              <div className="bg-gradient-to-br from-[var(--color-babyland-light-pink)] to-pink-100 p-4 rounded-xl shadow-lg hover-scale">
                <DollarSign className="h-8 w-8 text-[var(--color-babyland-pink)]" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <ArrowUp className="h-3 w-3" />
                <span>+15%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-orange-300 card-interactive animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-orange-600 mb-1">متوسط قيمة الطلب</p>
                <p className="text-3xl font-bold text-orange-700">{Math.round(totals.avg_order_value)} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl shadow-lg hover-scale">
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                <ArrowDown className="h-3 w-3" />
                <span>-2%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Filters */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
          <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
            <Filter className="h-5 w-5" />
            <span className="gradient-text">فلاتر التحليل</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-right text-[var(--color-babyland-blue)]">
                اختر التاريخ
              </label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-right focus-ring hover-lift transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-right text-[var(--color-babyland-blue)]">
                الفترة الزمنية
              </label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="text-right focus-ring hover-lift transition-all duration-200">
                  <SelectValue placeholder="اختر الفترة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الفترات</SelectItem>
                  <SelectItem value="today">اليوم</SelectItem>
                  <SelectItem value="week">آخر أسبوع</SelectItem>
                  <SelectItem value="month">آخر شهر</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={exportSalesData}
                className="w-full btn-primary hover-lift shadow-lg hover:shadow-xl transition-all duration-300 focus-ring"
              >
                <Download className="h-4 w-4 ml-2" />
                تصدير التقرير
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Analytics Tabs */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)]">
            <TabsTrigger value="overview" className="font-medium">
              نظرة عامة
            </TabsTrigger>
            <TabsTrigger value="daily" className="font-medium">
              المبيعات اليومية
            </TabsTrigger>
            <TabsTrigger value="products" className="font-medium">
              أفضل المنتجات
            </TabsTrigger>
            <TabsTrigger value="customers" className="font-medium">
              تحليل العملاء
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">أعلى مبيعات يومية</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-blue)]">
                  {Math.max(...salesData.map((d) => d.total_sales), 0).toLocaleString()} جنيه
                </p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.1s" }}>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Activity className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">متوسط الطلبات اليومية</h3>
                <p className="text-2xl font-bold text-green-600">
                  {salesData.length > 0 ? Math.round(totals.orders_count / salesData.length) : 0}
                </p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.2s" }}>
                <div className="bg-gradient-to-br from-[var(--color-babyland-light-pink)] to-pink-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Users className="h-6 w-6 text-[var(--color-babyland-pink)]" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">إجمالي العملاء</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-pink)]">
                  {customerAnalytics.total_customers}
                </p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.3s" }}>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Target className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">معدل الإنجاز</h3>
                <p className="text-2xl font-bold text-orange-600">
                  {totals.total_deposits > 0 ? Math.round((totals.total_deposits / totals.total_sales) * 100) : 0}%
                </p>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="daily" className="p-6">
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                تفاصيل المبيعات اليومية ({filteredData.length} يوم)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredData.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <ShoppingCart className="h-20 w-20 mx-auto mb-6 text-muted-foreground animate-bounce-gentle" />
                  <h3 className="text-xl font-bold mb-4 gradient-text">لا توجد مبيعات</h3>
                  <p className="text-muted-foreground text-lg">لم يتم العثور على مبيعات تطابق الفلاتر المحددة</p>
                </div>
              ) : (
                <div className="overflow-x-auto custom-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">متوسط قيمة الطلب</TableHead>
                        <TableHead className="text-right">المبلغ المتبقي</TableHead>
                        <TableHead className="text-right">إجمالي الودائع</TableHead>
                        <TableHead className="text-right">إجمالي المبيعات</TableHead>
                        <TableHead className="text-right">عدد الطلبات</TableHead>
                        <TableHead className="text-right">التاريخ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData.map((data, index) => (
                        <TableRow
                          key={data.date}
                          className="hover:bg-[var(--color-babyland-light-blue)]/20 transition-colors animate-fade-in"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          <TableCell className="font-medium text-orange-600">
                            {Math.round(data.avg_order_value).toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-medium text-blue-600">
                            {data.remaining_amount.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-medium text-[var(--color-babyland-pink)]">
                            {data.total_deposits.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-bold gradient-text text-lg">
                            {data.total_sales.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="bg-green-50 text-green-700 font-medium px-3 py-1">
                              {data.orders_count}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {new Date(data.date).toLocaleDateString("ar-EG")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </TabsContent>

          <TabsContent value="products" className="p-6">
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                أفضل المنتجات مبيعاً (أعلى 10 منتجات)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {productSales.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <BarChart3 className="h-20 w-20 mx-auto mb-6 text-muted-foreground animate-bounce-gentle" />
                  <h3 className="text-xl font-bold mb-4 gradient-text">لا توجد بيانات منتجات</h3>
                  <p className="text-muted-foreground text-lg">لم يتم العثور على بيانات مبيعات المنتجات</p>
                </div>
              ) : (
                <div className="overflow-x-auto custom-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">عدد الطلبات</TableHead>
                        <TableHead className="text-right">إجمالي الإيرادات</TableHead>
                        <TableHead className="text-right">الكمية المباعة</TableHead>
                        <TableHead className="text-right">اسم المنتج</TableHead>
                        <TableHead className="text-right">كود المنتج</TableHead>
                        <TableHead className="text-right">الترتيب</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productSales.map((product, index) => (
                        <TableRow
                          key={product.product_code}
                          className="hover:bg-[var(--color-babyland-light-blue)]/20 transition-colors animate-fade-in"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          <TableCell>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              {product.orders_count}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-bold gradient-text text-lg">
                            {product.total_revenue.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-medium text-green-600">
                            {product.quantity_sold.toLocaleString()}
                          </TableCell>
                          <TableCell className="font-medium">{product.product_name}</TableCell>
                          <TableCell>
                            <code className="bg-muted px-2 py-1 rounded text-sm">{product.product_code}</code>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                index === 0
                                  ? "bg-yellow-100 text-yellow-800"
                                  : index === 1
                                    ? "bg-gray-100 text-gray-800"
                                    : index === 2
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-[var(--color-babyland-light-blue)] text-[var(--color-babyland-blue)]"
                              }
                            >
                              #{index + 1}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </TabsContent>

          <TabsContent value="customers" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in">
                <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Users className="h-6 w-6 text-[var(--color-babyland-blue)]" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">إجمالي العملاء</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-blue)]">
                  {customerAnalytics.total_customers}
                </p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.1s" }}>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">العملاء المتكررون</h3>
                <p className="text-2xl font-bold text-green-600">{customerAnalytics.returning_customers}</p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.2s" }}>
                <div className="bg-gradient-to-br from-[var(--color-babyland-light-pink)] to-pink-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Users className="h-6 w-6 text-[var(--color-babyland-pink)]" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">العملاء الجدد</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-pink)]">
                  {customerAnalytics.new_customers}
                </p>
              </Card>

              <Card className="p-4 text-center hover-lift shadow-lg animate-fade-in" style={{ animationDelay: "0.3s" }}>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 rounded-xl mb-3 mx-auto w-fit">
                  <Target className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="font-bold text-lg gradient-text mb-2">متوسط الطلبات للعميل</h3>
                <p className="text-2xl font-bold text-orange-600">{customerAnalytics.avg_orders_per_customer}</p>
              </Card>
            </div>

            <Card className="p-6 text-center">
              <h3 className="text-xl font-bold gradient-text mb-4">معدل الاحتفاظ بالعملاء</h3>
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[var(--color-babyland-blue)] to-[var(--color-babyland-pink)] p-1">
                  <div className="bg-white rounded-full w-full h-full flex items-center justify-center">
                    <span className="text-2xl font-bold gradient-text">
                      {customerAnalytics.total_customers > 0
                        ? Math.round((customerAnalytics.returning_customers / customerAnalytics.total_customers) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">من العملاء يعودون للشراء مرة أخرى</p>
            </Card>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}
