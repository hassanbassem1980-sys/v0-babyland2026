"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Minus, Package, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Product {
  id: string
  code: string
  name: string
  description: string
  price: number
  image_url: string | null
  stock_quantity: number
  created_at: string
  updated_at: string
}

interface StockAlert {
  id: string
  product_id: string
  product_code: string
  product_name: string
  current_stock: number
  alert_threshold: number
  is_resolved: boolean
  created_at: string
  resolved_at: string | null
}

interface StockAdjustment {
  product_id: string
  adjustment_type: "increase" | "decrease"
  quantity: number
  reason: string
}

export function StockManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [alerts, setAlerts] = useState<StockAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isAdjustmentOpen, setIsAdjustmentOpen] = useState(false)
  const [adjustmentData, setAdjustmentData] = useState<StockAdjustment>({
    product_id: "",
    adjustment_type: "increase",
    quantity: 0,
    reason: "",
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const supabase = createClient()

      // Fetch products
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*")
        .order("stock_quantity", { ascending: true })

      if (productsError) throw productsError

      // Fetch stock alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from("stock_alerts")
        .select("*")
        .eq("is_resolved", false)
        .order("created_at", { ascending: false })

      if (alertsError) throw alertsError

      setProducts(productsData || [])
      setAlerts(alertsData || [])
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStockAdjustment = (product: Product, type: "increase" | "decrease") => {
    setSelectedProduct(product)
    setAdjustmentData({
      product_id: product.id,
      adjustment_type: type,
      quantity: 0,
      reason: "",
    })
    setIsAdjustmentOpen(true)
  }

  const submitStockAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedProduct || adjustmentData.quantity <= 0) return

    setSubmitting(true)

    try {
      const supabase = createClient()

      // Calculate new stock quantity
      const newQuantity =
        adjustmentData.adjustment_type === "increase"
          ? selectedProduct.stock_quantity + adjustmentData.quantity
          : Math.max(0, selectedProduct.stock_quantity - adjustmentData.quantity)

      // Update product stock
      const { error: updateError } = await supabase
        .from("products")
        .update({ stock_quantity: newQuantity })
        .eq("id", selectedProduct.id)

      if (updateError) throw updateError

      // Refresh data
      await fetchData()

      // Close dialog
      setIsAdjustmentOpen(false)
      setSelectedProduct(null)
      setAdjustmentData({
        product_id: "",
        adjustment_type: "increase",
        quantity: 0,
        reason: "",
      })
    } catch (error) {
      console.error("Error adjusting stock:", error)
      alert("حدث خطأ في تعديل المخزون")
    } finally {
      setSubmitting(false)
    }
  }

  const resolveAlert = async (alertId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("stock_alerts")
        .update({ is_resolved: true, resolved_at: new Date().toISOString() })
        .eq("id", alertId)

      if (error) throw error

      // Remove from local state
      setAlerts((prev) => prev.filter((alert) => alert.id !== alertId))
    } catch (error) {
      console.error("Error resolving alert:", error)
      alert("حدث خطأ في حل التنبيه")
    }
  }

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) {
      return { label: "نفد المخزون", color: "bg-red-100 text-red-800", icon: AlertTriangle }
    } else if (quantity <= 5) {
      return { label: "مخزون قليل", color: "bg-yellow-100 text-yellow-800", icon: AlertTriangle }
    } else if (quantity <= 20) {
      return { label: "مخزون متوسط", color: "bg-blue-100 text-blue-800", icon: Package }
    } else {
      return { label: "مخزون جيد", color: "bg-green-100 text-green-800", icon: Package }
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const lowStockProducts = products.filter((product) => product.stock_quantity <= 5)
  const outOfStockProducts = products.filter((product) => product.stock_quantity === 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-babyland-blue)] mx-auto mb-4"></div>
          <p>جاري تحميل بيانات المخزون...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-right text-[var(--color-babyland-blue)]">إدارة المخزون</h2>
        <p className="text-muted-foreground text-right">مراقبة وإدارة مستويات المخزون</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">إجمالي المنتجات</p>
                <p className="text-2xl font-bold">{products.length}</p>
              </div>
              <div className="p-2 bg-[var(--color-babyland-light-blue)] rounded-lg">
                <Package className="h-6 w-6 text-[var(--color-babyland-blue)]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">مخزون قليل</p>
                <p className="text-2xl font-bold text-yellow-600">{lowStockProducts.length}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">نفد المخزون</p>
                <p className="text-2xl font-bold text-red-600">{outOfStockProducts.length}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">التنبيهات النشطة</p>
                <p className="text-2xl font-bold text-[var(--color-babyland-pink)]">{alerts.length}</p>
              </div>
              <div className="p-2 bg-[var(--color-babyland-light-pink)] rounded-lg">
                <AlertTriangle className="h-6 w-6 text-[var(--color-babyland-pink)]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="stock" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="alerts">التنبيهات ({alerts.length})</TabsTrigger>
          <TabsTrigger value="stock">إدارة المخزون</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="البحث في المنتجات (الاسم أو الكود)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 text-right"
                />
              </div>
            </CardContent>
          </Card>

          {/* Stock Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <Package className="h-5 w-5" />
                مستويات المخزون ({filteredProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredProducts.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">لا توجد منتجات</h3>
                  <p className="text-muted-foreground">لم يتم العثور على منتجات تطابق البحث</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">الإجراءات</TableHead>
                        <TableHead className="text-right">حالة المخزون</TableHead>
                        <TableHead className="text-right">الكمية المتوفرة</TableHead>
                        <TableHead className="text-right">السعر</TableHead>
                        <TableHead className="text-right">اسم المنتج</TableHead>
                        <TableHead className="text-right">الكود</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => {
                        const status = getStockStatus(product.stock_quantity)
                        const StatusIcon = status.icon
                        return (
                          <TableRow key={product.id}>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStockAdjustment(product, "increase")}
                                  className="bg-green-50 hover:bg-green-100"
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStockAdjustment(product, "decrease")}
                                  className="bg-red-50 hover:bg-red-100"
                                  disabled={product.stock_quantity === 0}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={status.color}>
                                <StatusIcon className="h-3 w-3 ml-1" />
                                {status.label}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span
                                className={`font-bold ${
                                  product.stock_quantity === 0
                                    ? "text-red-600"
                                    : product.stock_quantity <= 5
                                      ? "text-yellow-600"
                                      : "text-green-600"
                                }`}
                              >
                                {product.stock_quantity}
                              </span>
                            </TableCell>
                            <TableCell>{product.price} جنيه</TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>
                              <code className="bg-muted px-2 py-1 rounded text-sm">{product.code}</code>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                تنبيهات المخزون ({alerts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {alerts.length === 0 ? (
                <div className="text-center py-12">
                  <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">لا توجد تنبيهات</h3>
                  <p className="text-muted-foreground">جميع المنتجات لديها مخزون كافي</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {alerts.map((alert) => (
                    <Card key={alert.id} className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => resolveAlert(alert.id)}
                            className="bg-green-50 hover:bg-green-100"
                          >
                            حل التنبيه
                          </Button>

                          <div className="text-right flex-1 mr-4">
                            <div className="flex items-center gap-2 justify-end mb-2">
                              <Badge className="bg-red-100 text-red-800">مخزون قليل: {alert.current_stock}</Badge>
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            </div>
                            <h4 className="font-semibold">{alert.product_name}</h4>
                            <p className="text-sm text-muted-foreground">كود: {alert.product_code}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(alert.created_at).toLocaleDateString("ar-EG")}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustmentOpen} onOpenChange={setIsAdjustmentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-right">
              {adjustmentData.adjustment_type === "increase" ? "زيادة المخزون" : "تقليل المخزون"}
            </DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <form onSubmit={submitStockAdjustment} className="space-y-4">
              <div className="text-right p-4 bg-muted rounded-lg">
                <h4 className="font-semibold">{selectedProduct.name}</h4>
                <p className="text-sm text-muted-foreground">كود: {selectedProduct.code}</p>
                <p className="text-sm">المخزون الحالي: {selectedProduct.stock_quantity}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-right">
                  الكمية *
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={adjustmentData.quantity}
                  onChange={(e) =>
                    setAdjustmentData({ ...adjustmentData, quantity: Number.parseInt(e.target.value) || 0 })
                  }
                  className="text-right"
                  placeholder="أدخل الكمية"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason" className="text-right">
                  السبب
                </Label>
                <Input
                  id="reason"
                  value={adjustmentData.reason}
                  onChange={(e) => setAdjustmentData({ ...adjustmentData, reason: e.target.value })}
                  className="text-right"
                  placeholder="سبب التعديل (اختياري)"
                />
              </div>

              {adjustmentData.quantity > 0 && (
                <div className="p-3 bg-blue-50 rounded-lg text-right">
                  <p className="text-sm">
                    المخزون بعد التعديل:{" "}
                    <span className="font-bold">
                      {adjustmentData.adjustment_type === "increase"
                        ? selectedProduct.stock_quantity + adjustmentData.quantity
                        : Math.max(0, selectedProduct.stock_quantity - adjustmentData.quantity)}
                    </span>
                  </p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAdjustmentOpen(false)}
                  className="flex-1 bg-transparent"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={submitting || adjustmentData.quantity <= 0}
                  className={`flex-1 ${
                    adjustmentData.adjustment_type === "increase"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {submitting ? "جاري التحديث..." : adjustmentData.adjustment_type === "increase" ? "زيادة" : "تقليل"}
                  {adjustmentData.adjustment_type === "increase" ? (
                    <TrendingUp className="h-4 w-4 mr-2" />
                  ) : (
                    <TrendingDown className="h-4 w-4 mr-2" />
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
