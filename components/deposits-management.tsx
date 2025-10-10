"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, CreditCard, TrendingUp, Download, Filter, ArrowUp, Banknote, Smartphone, Wallet } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface DepositData {
  date: string
  cash: number
  instapay: number
  vodafone_cash: number
  total: number
  orders_count: number
}

interface DetailedDeposit {
  id: string
  order_number: number
  customer_name: string
  deposit_method: string
  deposit_amount: number
  created_at: string
  order_total: number
}

export function DepositsManagement() {
  const [deposits, setDeposits] = useState<DepositData[]>([])
  const [detailedDeposits, setDetailedDeposits] = useState<DetailedDeposit[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedMethod, setSelectedMethod] = useState("all")
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    fetchDeposits()
    fetchDetailedDeposits()
  }, [])

  const fetchDeposits = async () => {
    try {
      const supabase = createClient()
      const { data: orders, error } = await supabase
        .from("orders")
        .select("created_at, deposit_method, deposit_amount")
        .gt("deposit_amount", 0)
        .order("created_at", { ascending: false })

      if (error) throw error

      // Group deposits by date and method
      const depositsMap = new Map<string, DepositData>()

      orders?.forEach((order) => {
        const date = new Date(order.created_at).toISOString().split("T")[0]

        if (!depositsMap.has(date)) {
          depositsMap.set(date, {
            date,
            cash: 0,
            instapay: 0,
            vodafone_cash: 0,
            total: 0,
            orders_count: 0,
          })
        }

        const dayData = depositsMap.get(date)!
        dayData.orders_count++
        dayData.total += order.deposit_amount

        switch (order.deposit_method.toLowerCase()) {
          case "cash":
          case "كاش":
            dayData.cash += order.deposit_amount
            break
          case "instapay":
          case "انستاباي":
            dayData.instapay += order.deposit_amount
            break
          case "vodafone cash":
          case "فودافون كاش":
            dayData.vodafone_cash += order.deposit_amount
            break
        }
      })

      setDeposits(
        Array.from(depositsMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      )
    } catch (error) {
      console.error("Error fetching deposits:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDetailedDeposits = async () => {
    try {
      const supabase = createClient()
      const { data: orders, error } = await supabase
        .from("orders")
        .select("id, order_number, customer_name, deposit_method, deposit_amount, created_at, subtotal")
        .gt("deposit_amount", 0)
        .order("created_at", { ascending: false })

      if (error) throw error

      const detailed =
        orders?.map((order) => ({
          id: order.id,
          order_number: order.order_number,
          customer_name: order.customer_name,
          deposit_method: order.deposit_method,
          deposit_amount: order.deposit_amount,
          created_at: order.created_at,
          order_total: order.subtotal,
        })) || []

      setDetailedDeposits(detailed)
    } catch (error) {
      console.error("Error fetching detailed deposits:", error)
    }
  }

  const getTotalsByMethod = () => {
    return deposits.reduce(
      (totals, day) => ({
        cash: totals.cash + day.cash,
        instapay: totals.instapay + day.instapay,
        vodafone_cash: totals.vodafone_cash + day.vodafone_cash,
        total: totals.total + day.total,
        orders_count: totals.orders_count + day.orders_count,
      }),
      { cash: 0, instapay: 0, vodafone_cash: 0, total: 0, orders_count: 0 },
    )
  }

  const filteredDeposits = deposits.filter((deposit) => {
    const matchesDate = !selectedDate || deposit.date === selectedDate
    const matchesMethod =
      selectedMethod === "all" ||
      (selectedMethod === "cash" && deposit.cash > 0) ||
      (selectedMethod === "instapay" && deposit.instapay > 0) ||
      (selectedMethod === "vodafone_cash" && deposit.vodafone_cash > 0)

    return matchesDate && matchesMethod
  })

  const filteredDetailedDeposits = detailedDeposits.filter((deposit) => {
    const depositDate = new Date(deposit.created_at).toISOString().split("T")[0]
    const matchesDate = !selectedDate || depositDate === selectedDate
    const matchesMethod =
      selectedMethod === "all" ||
      (selectedMethod === "cash" &&
        (deposit.deposit_method.toLowerCase() === "cash" || deposit.deposit_method === "كاش")) ||
      (selectedMethod === "instapay" &&
        (deposit.deposit_method.toLowerCase() === "instapay" || deposit.deposit_method === "انستاباي")) ||
      (selectedMethod === "vodafone_cash" &&
        (deposit.deposit_method.toLowerCase() === "vodafone cash" || deposit.deposit_method === "فودافون كاش"))

    return matchesDate && matchesMethod
  })

  const totals = getTotalsByMethod()

  const exportDeposits = () => {
    const BOM = "\uFEFF"
    const csvContent = [
      ["رقم الطلب", "اسم العميل", "التاريخ", "الوقت", "مبلغ الوديعة", "طريقة الدفع", "إجمالي الطلب", "المبلغ المتبقي"],
      ...filteredDetailedDeposits.map((deposit) => {
        const date = new Date(deposit.created_at)
        return [
          deposit.order_number,
          deposit.customer_name,
          date.toLocaleDateString("ar-EG"),
          date.toLocaleTimeString("ar-EG"),
          `${deposit.deposit_amount} جنيه`,
          deposit.deposit_method,
          `${deposit.order_total} جنيه`,
          `${deposit.order_total - deposit.deposit_amount} جنيه`,
        ]
      }),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `deposits_detailed_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center animate-fade-in">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-[var(--color-babyland-blue)] border-t-transparent mx-auto mb-6 shadow-lg"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-[var(--color-babyland-pink)] opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold gradient-text mb-2">جاري تحميل بيانات الودائع...</h2>
          <p className="text-muted-foreground">يرجى الانتظار</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold gradient-text mb-3">إدارة الودائع</h2>
        <p className="text-muted-foreground text-lg">عرض وتحليل جميع الودائع حسب طريقة الدفع والتاريخ</p>
      </div>

      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover-lift shadow-xl transition-all duration-300 border-2 border-green-300 card-interactive animate-fade-in">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-green-600 mb-1">إجمالي الكاش</p>
                <p className="text-3xl font-bold text-green-700">{totals.cash.toLocaleString()} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl shadow-lg hover-scale">
                <Banknote className="h-8 w-8 text-green-600" />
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
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-blue-300 card-interactive animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-blue-600 mb-1">إجمالي انستاباي</p>
                <p className="text-3xl font-bold text-blue-700">{totals.instapay.toLocaleString()} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl shadow-lg hover-scale">
                <Smartphone className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                <ArrowUp className="h-3 w-3" />
                <span>+8%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-red-300 card-interactive animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-red-600 mb-1">إجمالي فودافون كاش</p>
                <p className="text-3xl font-bold text-red-700">{totals.vodafone_cash.toLocaleString()} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl shadow-lg hover-scale">
                <Wallet className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                <ArrowUp className="h-3 w-3" />
                <span>+5%</span>
              </div>
              <span className="text-xs text-muted-foreground">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover-lift shadow-xl transition-all duration-300 border-2 border-[var(--color-babyland-blue)] card-interactive animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <p className="text-sm font-medium text-[var(--color-babyland-blue)] mb-1">إجمالي الودائع</p>
                <p className="text-3xl font-bold gradient-text">{totals.total.toLocaleString()} جنيه</p>
              </div>
              <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-4 rounded-xl shadow-lg hover-scale">
                <TrendingUp className="h-8 w-8 text-[var(--color-babyland-blue)]" />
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
      </div>

      {/* Enhanced Filters */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
          <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
            <Filter className="h-5 w-5" />
            <span className="gradient-text">فلاتر البحث</span>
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
                طريقة الدفع
              </label>
              <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                <SelectTrigger className="text-right focus-ring hover-lift transition-all duration-200">
                  <SelectValue placeholder="اختر طريقة الدفع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الطرق</SelectItem>
                  <SelectItem value="cash">كاش فقط</SelectItem>
                  <SelectItem value="instapay">انستاباي فقط</SelectItem>
                  <SelectItem value="vodafone_cash">فودافون كاش فقط</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={exportDeposits}
                className="w-full btn-primary hover-lift shadow-lg hover:shadow-xl transition-all duration-300 focus-ring"
              >
                <Download className="h-4 w-4 ml-2" />
                تصدير البيانات
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Tabs for different views */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)]">
            <TabsTrigger value="overview" className="font-medium">
              نظرة عامة
            </TabsTrigger>
            <TabsTrigger value="daily" className="font-medium">
              تفاصيل يومية
            </TabsTrigger>
            <TabsTrigger value="transactions" className="font-medium">
              المعاملات الفردية
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-4 text-center hover-lift shadow-lg">
                <h3 className="font-bold text-lg gradient-text mb-2">متوسط الوديعة اليومية</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-blue)]">
                  {deposits.length > 0 ? Math.round(totals.total / deposits.length).toLocaleString() : 0} جنيه
                </p>
              </Card>
              <Card className="p-4 text-center hover-lift shadow-lg">
                <h3 className="font-bold text-lg gradient-text mb-2">أعلى وديعة يومية</h3>
                <p className="text-2xl font-bold text-green-600">
                  {Math.max(...deposits.map((d) => d.total), 0).toLocaleString()} جنيه
                </p>
              </Card>
              <Card className="p-4 text-center hover-lift shadow-lg">
                <h3 className="font-bold text-lg gradient-text mb-2">إجمالي الطلبات</h3>
                <p className="text-2xl font-bold text-[var(--color-babyland-pink)]">
                  {totals.orders_count.toLocaleString()} طلب
                </p>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="daily" className="p-6">
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                تفاصيل الودائع اليومية ({filteredDeposits.length} يوم)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredDeposits.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <Calendar className="h-20 w-20 mx-auto mb-6 text-muted-foreground animate-bounce-gentle" />
                  <h3 className="text-xl font-bold mb-4 gradient-text">لا توجد ودائع</h3>
                  <p className="text-muted-foreground text-lg">لم يتم العثور على ودائع تطابق الفلاتر المحددة</p>
                </div>
              ) : (
                <div className="overflow-x-auto custom-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">عدد الطلبات</TableHead>
                        <TableHead className="text-right">الإجمالي</TableHead>
                        <TableHead className="text-right">فودافون كاش</TableHead>
                        <TableHead className="text-right">انستاباي</TableHead>
                        <TableHead className="text-right">كاش</TableHead>
                        <TableHead className="text-right">التاريخ</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDeposits.map((deposit, index) => (
                        <TableRow
                          key={deposit.date}
                          className="hover:bg-[var(--color-babyland-light-blue)]/20 transition-colors animate-fade-in"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          <TableCell>
                            <Badge
                              variant="outline"
                              className="bg-[var(--color-babyland-light-blue)] text-[var(--color-babyland-blue)]"
                            >
                              {deposit.orders_count}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-bold gradient-text text-lg">
                            {deposit.total.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="text-red-600 font-medium">
                            {deposit.vodafone_cash > 0 ? `${deposit.vodafone_cash.toLocaleString()} جنيه` : "-"}
                          </TableCell>
                          <TableCell className="text-blue-600 font-medium">
                            {deposit.instapay > 0 ? `${deposit.instapay.toLocaleString()} جنيه` : "-"}
                          </TableCell>
                          <TableCell className="text-green-600 font-medium">
                            {deposit.cash > 0 ? `${deposit.cash.toLocaleString()} جنيه` : "-"}
                          </TableCell>
                          <TableCell className="font-medium">
                            {new Date(deposit.date).toLocaleDateString("ar-EG")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </TabsContent>

          <TabsContent value="transactions" className="p-6">
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                المعاملات الفردية ({filteredDetailedDeposits.length} معاملة)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredDetailedDeposits.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <CreditCard className="h-20 w-20 mx-auto mb-6 text-muted-foreground animate-bounce-gentle" />
                  <h3 className="text-xl font-bold mb-4 gradient-text">لا توجد معاملات</h3>
                  <p className="text-muted-foreground text-lg">لم يتم العثور على معاملات تطابق الفلاتر المحددة</p>
                </div>
              ) : (
                <div className="overflow-x-auto custom-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">المبلغ المتبقي</TableHead>
                        <TableHead className="text-right">إجمالي الطلب</TableHead>
                        <TableHead className="text-right">مبلغ الوديعة</TableHead>
                        <TableHead className="text-right">طريقة الدفع</TableHead>
                        <TableHead className="text-right">اسم العميل</TableHead>
                        <TableHead className="text-right">التاريخ والوقت</TableHead>
                        <TableHead className="text-right">رقم الطلب</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredDetailedDeposits.map((deposit, index) => (
                        <TableRow
                          key={deposit.id}
                          className="hover:bg-[var(--color-babyland-light-blue)]/20 transition-colors animate-fade-in"
                          style={{ animationDelay: `${index * 0.02}s` }}
                        >
                          <TableCell className="font-medium text-[var(--color-babyland-pink)]">
                            {(deposit.order_total - deposit.deposit_amount).toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-medium text-[var(--color-babyland-blue)]">
                            {deposit.order_total.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell className="font-bold gradient-text">
                            {deposit.deposit_amount.toLocaleString()} جنيه
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                deposit.deposit_method.toLowerCase().includes("cash") ||
                                deposit.deposit_method.includes("كاش")
                                  ? "bg-green-100 text-green-700"
                                  : deposit.deposit_method.toLowerCase().includes("instapay") ||
                                      deposit.deposit_method.includes("انستاباي")
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-red-100 text-red-700"
                              }
                            >
                              {deposit.deposit_method}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{deposit.customer_name}</TableCell>
                          <TableCell className="text-sm">
                            {new Date(deposit.created_at).toLocaleString("ar-EG")}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              #{deposit.order_number}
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
        </Tabs>
      </Card>
    </div>
  )
}
