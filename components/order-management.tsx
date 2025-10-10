"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search,
  Eye,
  Trash2,
  FileText,
  Download,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Package,
  User,
  ShoppingCart,
  Edit,
  Save,
  Minus,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Order {
  id: string
  order_number: number
  customer_name: string
  shop_name: string | null
  phone_number: string
  address: string
  delivery_date: string
  shipping_company: string | null
  deposit_method: string
  deposit_amount: number
  subtotal: number
  total_after_deposit: number
  status: string
  created_at: string
  updated_at: string
  is_old_customer: boolean
}

interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product_code: string
  product_name: string
  product_price: number
  quantity: number
  line_total: number
}

interface OrderWithItems extends Order {
  order_items: OrderItem[]
}

const statusOptions = [
  { value: "pending", label: "معلق", color: "bg-yellow-100 text-yellow-800" },
  { value: "confirmed", label: "مؤكد", color: "bg-blue-100 text-blue-800" },
  { value: "shipped", label: "تم الشحن", color: "bg-purple-100 text-purple-800" },
  { value: "delivered", label: "تم التسليم", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "ملغي", color: "bg-red-100 text-red-800" },
]

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedOrder, setEditedOrder] = useState<OrderWithItems | null>(null)
  const [availableProducts, setAvailableProducts] = useState<any[]>([])
  const [productSearchTerm, setProductSearchTerm] = useState("")

  useEffect(() => {
    fetchOrders()
    fetchAvailableProducts()
  }, [])

  const fetchOrders = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error("Error fetching orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableProducts = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("products").select("*")
      if (error) throw error
      setAvailableProducts(data || [])
    } catch (error) {
      console.error("Error fetching products:", error)
    }
  }

  const fetchOrderDetails = async (orderId: string) => {
    try {
      const supabase = createClient()

      // Fetch order with items
      const { data: order, error: orderError } = await supabase.from("orders").select("*").eq("id", orderId).single()

      if (orderError) throw orderError

      const { data: items, error: itemsError } = await supabase.from("order_items").select("*").eq("order_id", orderId)

      if (itemsError) throw itemsError

      setSelectedOrder({
        ...order,
        order_items: items || [],
      })
    } catch (error) {
      console.error("Error fetching order details:", error)
      alert("حدث خطأ في تحميل تفاصيل الطلب")
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", orderId)

      if (error) throw error

      // Update local state
      setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)))

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus })
      }
    } catch (error) {
      console.error("Error updating order status:", error)
      alert("حدث خطأ في تحديث حالة الطلب")
    }
  }

  const deleteOrder = async (orderId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟ سيتم حذف جميع العناصر المرتبطة به.")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("orders").delete().eq("id", orderId)

      if (error) throw error

      setOrders((prev) => prev.filter((order) => order.id !== orderId))

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null)
        setIsDetailsOpen(false)
      }
    } catch (error) {
      console.error("Error deleting order:", error)
      alert("حدث خطأ في حذف الطلب")
    }
  }

  const handleViewDetails = async (order: Order) => {
    await fetchOrderDetails(order.id)
    setIsDetailsOpen(true)
  }

  const handleGenerateInvoice = async (order: Order) => {
    await fetchOrderDetails(order.id)
    setIsInvoiceOpen(true)
  }

  const startEditing = () => {
    if (selectedOrder) {
      setEditedOrder({ ...selectedOrder })
      setIsEditing(true)
    }
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setEditedOrder(null)
    setProductSearchTerm("") // Clear search when cancelling edit
  }

  const updateOrderItem = (itemId: string, field: string, value: any) => {
    if (!editedOrder) return

    const updatedItems = editedOrder.order_items.map((item) => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value }
        if (field === "quantity" || field === "product_price") {
          updatedItem.line_total = updatedItem.quantity * updatedItem.product_price
        }
        return updatedItem
      }
      return item
    })

    const subtotal = updatedItems.reduce((sum, item) => sum + item.line_total, 0)
    const totalAfterDeposit = subtotal - editedOrder.deposit_amount

    setEditedOrder({
      ...editedOrder,
      order_items: updatedItems,
      subtotal,
      total_after_deposit: totalAfterDeposit,
    })
  }

  const removeOrderItem = (itemId: string) => {
    if (!editedOrder) return

    const updatedItems = editedOrder.order_items.filter((item) => item.id !== itemId)
    const subtotal = updatedItems.reduce((sum, item) => sum + item.line_total, 0)
    const totalAfterDeposit = subtotal - editedOrder.deposit_amount

    setEditedOrder({
      ...editedOrder,
      order_items: updatedItems,
      subtotal,
      total_after_deposit: totalAfterDeposit,
    })
  }

  const addOrderItem = (productId: string) => {
    if (!editedOrder) return

    const product = availableProducts.find((p) => p.id === productId)
    if (!product) return

    const newItem = {
      id: `temp_${Date.now()}`,
      order_id: editedOrder.id,
      product_id: product.id,
      product_code: product.code,
      product_name: product.name,
      product_price: product.price,
      quantity: 1,
      line_total: product.price,
    }

    const updatedItems = [...editedOrder.order_items, newItem]
    const subtotal = updatedItems.reduce((sum, item) => sum + item.line_total, 0)
    const totalAfterDeposit = subtotal - editedOrder.deposit_amount

    setEditedOrder({
      ...editedOrder,
      order_items: updatedItems,
      subtotal,
      total_after_deposit: totalAfterDeposit,
    })
    setProductSearchTerm("")
  }

  const parseQuantityMultiplier = (description: string): number => {
    const match = description.match(/(\d+)\/(\d+)/)
    if (match) {
      return Number.parseInt(match[2], 10)
    }
    return 1
  }

  const calculateInvoiceQuantity = (item: OrderItem, product: any): number => {
    const multiplier = product?.description ? parseQuantityMultiplier(product.description) : 1
    return item.quantity * multiplier
  }

  const saveOrderChanges = async () => {
    if (!editedOrder) return

    try {
      const supabase = createClient()

      // Update order
      const { error: orderError } = await supabase
        .from("orders")
        .update({
          customer_name: editedOrder.customer_name,
          shop_name: editedOrder.shop_name,
          phone_number: editedOrder.phone_number,
          address: editedOrder.address,
          delivery_date: editedOrder.delivery_date,
          shipping_company: editedOrder.shipping_company,
          deposit_method: editedOrder.deposit_method,
          deposit_amount: editedOrder.deposit_amount,
          subtotal: editedOrder.subtotal,
          total_after_deposit: editedOrder.total_after_deposit,
        })
        .eq("id", editedOrder.id)

      if (orderError) throw orderError

      // Delete existing order items
      const { error: deleteError } = await supabase.from("order_items").delete().eq("order_id", editedOrder.id)

      if (deleteError) throw deleteError

      // Insert updated order items
      const itemsToInsert = editedOrder.order_items.map((item) => ({
        order_id: editedOrder.id,
        product_id: item.product_id,
        product_code: item.product_code,
        product_name: item.product_name,
        product_price: item.product_price,
        quantity: item.quantity,
        line_total: item.line_total,
      }))

      const { error: insertError } = await supabase.from("order_items").insert(itemsToInsert)

      if (insertError) throw insertError

      // Update local state
      setSelectedOrder(editedOrder)
      setOrders((prev) => prev.map((order) => (order.id === editedOrder.id ? { ...editedOrder } : order)))

      setIsEditing(false)
      setEditedOrder(null)
      setProductSearchTerm("") // Clear search after saving

      alert("تم حفظ التغييرات بنجاح")
    } catch (error) {
      console.error("Error saving order changes:", error)
      alert("حدث خطأ في حفظ التغييرات")
    }
  }

  const getStatusBadge = (status: string) => {
    const statusOption = statusOptions.find((option) => option.value === status)
    return <Badge className={statusOption?.color || "bg-gray-100 text-gray-800"}>{statusOption?.label || status}</Badge>
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone_number.includes(searchTerm) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.order_number.toString().includes(searchTerm)

    const matchesStatus = statusFilter === "all" || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-babyland-blue)] mx-auto mb-4"></div>
          <p>جاري تحميل الطلبات...</p>
        </div>
      </div>
    )
  }

  const printInvoice = () => {
    if (!selectedOrder) return

    const printWindow = window.open("", "_blank", "width=800,height=600")
    if (!printWindow) return

    const invoiceHTML = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>فاتورة رقم ${selectedOrder.order_number}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Arial', sans-serif;
            background: white;
            color: black;
            padding: 20px;
            line-height: 1.6;
            direction: rtl;
          }
          
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
          }
          
          .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
            border-bottom: 3px solid #333;
            padding-bottom: 20px;
          }
          
          .logo-section {
            text-align: center;
            flex: 1;
          }
          
          .logo {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            border: 3px solid #333;
            margin: 0 auto 10px;
            display: block;
          }
          
          .company-name {
            font-size: 28px;
            font-weight: bold;
            color: #333;
            margin-bottom: 5px;
          }
          
          .company-tagline {
            font-size: 16px;
            color: #666;
          }
          
          .invoice-info {
            text-align: right;
            flex: 1;
          }
          
          .invoice-number {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
          }
          
          .invoice-date {
            font-size: 16px;
            color: #666;
          }
          
          .customer-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 40px;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: bold;
            color: #333;
            margin-bottom: 15px;
            border-bottom: 2px solid #333;
            padding-bottom: 5px;
          }
          
          .info-item {
            margin-bottom: 10px;
            font-size: 16px;
          }
          
          .info-label {
            font-weight: bold;
            color: #333;
          }
          
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            border: 2px solid #333;
          }
          
          .items-table th,
          .items-table td {
            border: 1px solid #333;
            padding: 12px 8px;
            text-align: right;
            font-size: 14px;
          }
          
          .items-table th {
            background-color: #f5f5f5;
            font-weight: bold;
            font-size: 16px;
          }
          
          .product-code {
            background: #f0f0f0;
            border: 1px solid #333;
            padding: 4px 8px;
            border-radius: 4px;
            font-family: monospace;
            font-size: 12px;
          }
          
          .totals-section {
            display: flex;
            justify-content: flex-end;
            margin-bottom: 40px;
          }
          
          .totals-box {
            width: 350px;
            border: 2px solid #333;
            padding: 20px;
            background: #f9f9f9;
          }
          
          .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 16px;
          }
          
          .total-row.final {
            border-top: 2px solid #333;
            padding-top: 15px;
            margin-top: 15px;
            font-size: 20px;
            font-weight: bold;
          }
          
          .invoice-footer {
            text-align: center;
            border-top: 2px solid #333;
            padding-top: 20px;
            margin-top: 40px;
          }
          
          .footer-title {
            font-size: 22px;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
          }
          
          .footer-subtitle {
            font-size: 18px;
            color: #666;
            margin-bottom: 20px;
          }
          
          .print-date {
            font-size: 14px;
            color: #999;
          }
          
          @media print {
            body {
              margin: 0;
              padding: 0;
            }
            
            .invoice-container {
              padding: 0;
              margin: 0;
              max-width: none;
            }
            
            @page {
              margin: 15mm;
              size: A4;
            }
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div class="invoice-header">
            <div class="invoice-info">
              <div class="invoice-number">فاتورة رقم: ${selectedOrder.order_number}</div>
              <div class="invoice-date">${new Date(selectedOrder.created_at).toLocaleDateString("ar-EG")}</div>
            </div>
            
            <div class="logo-section">
              <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg" alt="Babyland Logo" class="logo">
              <div class="company-name">بيبي لاند</div>
              <div class="company-tagline">أناقة الأطفال</div>
            </div>
            
            <div class="invoice-info">
              <div class="invoice-number"># Invoice</div>
              <div class="invoice-number">${selectedOrder.order_number}</div>
              <div class="invoice-date">${new Date(selectedOrder.created_at).toLocaleDateString("ar-EG")}</div>
            </div>
          </div>
          
          <div class="customer-section">
            <div>
              <div class="section-title">معلومات العميل</div>
              <div class="info-item">
                <span class="info-label">الاسم:</span> ${selectedOrder.customer_name}
              </div>
              ${selectedOrder.shop_name ? `<div class="info-item"><span class="info-label">اسم المحل:</span> ${selectedOrder.shop_name}</div>` : ""}
              <div class="info-item">
                <span class="info-label">الهاتف:</span> ${selectedOrder.phone_number}
              </div>
              <div class="info-item">
                <span class="info-label">العنوان:</span> ${selectedOrder.address}
              </div>
            </div>
            
            <div>
              <div class="section-title">تفاصيل التسليم</div>
              <div class="info-item">
                <span class="info-label">تاريخ التسليم:</span> ${new Date(selectedOrder.delivery_date).toLocaleDateString("ar-EG")}
              </div>
              ${selectedOrder.shipping_company ? `<div class="info-item"><span class="info-label">شركة الشحن:</span> ${selectedOrder.shipping_company}</div>` : ""}
              <div class="info-item">
                <span class="info-label">طريقة الدفع:</span> ${selectedOrder.deposit_method}
              </div>
              <div class="info-item">
                <span class="info-label">الحالة:</span> ${statusOptions.find((s) => s.value === selectedOrder.status)?.label || selectedOrder.status}
              </div>
            </div>
          </div>
          
          <div class="section-title">تفاصيل المنتجات</div>
          <table class="items-table">
            <thead>
              <tr>
                <th>المجموع</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>اسم المنتج</th>
                <th>الكود</th>
              </tr>
            </thead>
            <tbody>
              ${selectedOrder.order_items
                .map((item) => {
                  const product = availableProducts.find((p) => p.id === item.product_id)
                  const multiplier = product?.description ? parseQuantityMultiplier(product.description) : 1
                  const invoiceQuantity = item.quantity * multiplier

                  return `
                <tr>
                  <td>${item.line_total} جنيه</td>
                  <td>${invoiceQuantity}</td>
                  <td>${item.product_price} جنيه</td>
                  <td>${item.product_name}</td>
                  <td><span class="product-code">${item.product_code}</span></td>
                </tr>
              `
                })
                .join("")}
            </tbody>
          </table>
          
          <div class="totals-section">
            <div class="totals-box">
              <div class="total-row">
                <span>${selectedOrder.subtotal} جنيه</span>
                <span>المجموع الفرعي:</span>
              </div>
              ${
                selectedOrder.deposit_amount > 0
                  ? `
                <div class="total-row">
                  <span>-${selectedOrder.deposit_amount} جنيه</span>
                  <span>الدفعة المقدمة:</span>
                </div>
              `
                  : ""
              }
              <div class="total-row final">
                <span>${selectedOrder.total_after_deposit} جنيه</span>
                <span>المبلغ المتبقي:</span>
              </div>
            </div>
          </div>
          
          <div class="invoice-footer">
            <div class="footer-title">شكراً لتعاملكم معنا</div>
            <div class="footer-subtitle">بيبي لاند لأناقة الأطفال</div>
            <div class="print-date">تاريخ الطباعة: ${new Date().toLocaleDateString("ar-EG")}</div>
          </div>
        </div>
        
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            }, 500);
          };
        </script>
      </body>
      </html>
    `

    printWindow.document.write(invoiceHTML)
    printWindow.document.close()
  }

  const filteredProducts = availableProducts.filter(
    (product) =>
      product.code.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
      product.name.toLowerCase().includes(productSearchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-right text-[var(--color-babyland-blue)]">إدارة الطلبات</h2>
        <p className="text-muted-foreground text-right">عرض وإدارة جميع طلبات العملاء</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث في الطلبات (الاسم، الهاتف، رقم الطلب)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="text-right">
                <SelectValue placeholder="تصفية حسب الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            قائمة الطلبات ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">لا توجد طلبات</h3>
              <p className="text-muted-foreground">لم يتم العثور على طلبات تطابق البحث</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الإجراءات</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">المجموع</TableHead>
                    <TableHead className="text-right">تاريخ التسليم</TableHead>
                    <TableHead className="text-right">الهاتف</TableHead>
                    <TableHead className="text-right">اسم العميل</TableHead>
                    <TableHead className="text-right">رقم الطلب</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetails(order)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleGenerateInvoice(order)}
                            className="bg-[var(--color-babyland-light-blue)]"
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => deleteOrder(order.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select value={order.status} onValueChange={(value) => updateOrderStatus(order.id, value)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="font-medium">{order.subtotal} جنيه</TableCell>
                      <TableCell>{new Date(order.delivery_date).toLocaleDateString("ar-EG")}</TableCell>
                      <TableCell dir="ltr">{order.phone_number}</TableCell>
                      <TableCell className="font-medium">{order.customer_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-base">
                          #{order.order_number}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(order.created_at).toLocaleDateString("ar-EG")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center justify-between">
              <div className="flex gap-2">
                {!isEditing ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={startEditing}
                    className="bg-[var(--color-babyland-blue)] text-white hover:bg-[var(--color-babyland-blue)]/90"
                  >
                    <Edit className="h-4 w-4 ml-2" />
                    تعديل الطلب
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={cancelEditing}>
                      إلغاء
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={saveOrderChanges}
                      className="bg-[var(--color-babyland-pink)] text-white hover:bg-[var(--color-babyland-pink)]/90"
                    >
                      <Save className="h-4 w-4 ml-2" />
                      حفظ التغييرات
                    </Button>
                  </div>
                )}
              </div>
              <span>تفاصيل الطلب #{selectedOrder?.order_number}</span>
            </DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="items">عناصر الطلب</TabsTrigger>
                  <TabsTrigger value="details">معلومات العميل</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-right text-sm">معلومات العميل</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            {isEditing ? (
                              <Input
                                value={editedOrder?.customer_name || selectedOrder.customer_name}
                                onChange={(e) =>
                                  setEditedOrder((prev) => (prev ? { ...prev, customer_name: e.target.value } : null))
                                }
                                className="text-right"
                              />
                            ) : (
                              <p className="font-medium">{selectedOrder.customer_name}</p>
                            )}
                            <p className="text-sm text-muted-foreground">اسم العميل</p>
                          </div>
                          <User className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            {isEditing ? (
                              <Input
                                value={editedOrder?.shop_name || selectedOrder.shop_name || ""}
                                onChange={(e) =>
                                  setEditedOrder((prev) => (prev ? { ...prev, shop_name: e.target.value } : null))
                                }
                                className="text-right"
                                placeholder="اسم المحل (اختياري)"
                              />
                            ) : (
                              <p className="font-medium">{selectedOrder.shop_name || "-"}</p>
                            )}
                            <p className="text-sm text-muted-foreground">اسم المحل</p>
                          </div>
                          <Package className="h-4 w-4 text-[var(--color-babyland-pink)]" />
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            {isEditing ? (
                              <Input
                                value={editedOrder?.phone_number || selectedOrder.phone_number}
                                onChange={(e) =>
                                  setEditedOrder((prev) => (prev ? { ...prev, phone_number: e.target.value } : null))
                                }
                                className="text-right"
                                dir="ltr"
                              />
                            ) : (
                              <p className="font-medium" dir="ltr">
                                {selectedOrder.phone_number}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                          </div>
                          <Phone className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                        </div>

                        <div className="flex items-start gap-3 text-right">
                          <div className="flex-1">
                            {isEditing ? (
                              <Input
                                value={editedOrder?.address || selectedOrder.address}
                                onChange={(e) =>
                                  setEditedOrder((prev) => (prev ? { ...prev, address: e.target.value } : null))
                                }
                                className="text-right"
                              />
                            ) : (
                              <p className="font-medium">{selectedOrder.address}</p>
                            )}
                            <p className="text-sm text-muted-foreground">العنوان</p>
                          </div>
                          <MapPin className="h-4 w-4 text-[var(--color-babyland-pink)] mt-1" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-right text-sm">تفاصيل الطلب</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            <p className="font-medium">
                              {new Date(selectedOrder.delivery_date).toLocaleDateString("ar-EG")}
                            </p>
                            <p className="text-sm text-muted-foreground">تاريخ التسليم</p>
                          </div>
                          <Calendar className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                        </div>

                        {selectedOrder.shipping_company && (
                          <div className="flex items-center gap-3 text-right">
                            <div className="flex-1">
                              <p className="font-medium">{selectedOrder.shipping_company}</p>
                              <p className="text-sm text-muted-foreground">شركة الشحن</p>
                            </div>
                            <Package className="h-4 w-4 text-[var(--color-babyland-pink)]" />
                          </div>
                        )}

                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            <p className="font-medium">{selectedOrder.deposit_method}</p>
                            <p className="text-sm text-muted-foreground">طريقة الدفعة المقدمة</p>
                          </div>
                          <CreditCard className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                        </div>

                        <div className="flex items-center gap-3 text-right">
                          <div className="flex-1">
                            <p className="font-medium">{getStatusBadge(selectedOrder.status)}</p>
                            <p className="text-sm text-muted-foreground">حالة الطلب</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="items" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-right text-sm flex items-center justify-between">
                        <span>عناصر الطلب</span>
                        {isEditing && (
                          <div className="flex gap-2 items-center">
                            <div className="relative w-64">
                              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="ابحث بالكود أو الاسم..."
                                value={productSearchTerm}
                                onChange={(e) => setProductSearchTerm(e.target.value)}
                                className="pr-10 text-right"
                              />
                            </div>
                            {productSearchTerm && filteredProducts.length > 0 && (
                              <div className="absolute z-50 mt-1 w-64 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {filteredProducts.map((product) => (
                                  <div
                                    key={product.id}
                                    onClick={() => {
                                      addOrderItem(product.id)
                                    }}
                                    className="p-3 hover:bg-[var(--color-babyland-light-blue)] cursor-pointer border-b last:border-b-0"
                                  >
                                    <div className="text-right">
                                      <p className="font-medium text-[var(--color-babyland-blue)]">{product.name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {product.code} - {product.price} جنيه
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {(isEditing ? editedOrder?.order_items : selectedOrder.order_items)?.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="text-left">
                              <p className="font-medium text-[var(--color-babyland-blue)]">{item.line_total} جنيه</p>
                              <div className="text-sm text-muted-foreground flex items-center gap-2">
                                {isEditing ? (
                                  <>
                                    <Input
                                      type="number"
                                      value={item.product_price}
                                      onChange={(e) =>
                                        updateOrderItem(
                                          item.id,
                                          "product_price",
                                          Number.parseFloat(e.target.value) || 0,
                                        )
                                      }
                                      className="w-20 h-6 text-xs"
                                      min="0"
                                      step="0.01"
                                    />
                                    <span>×</span>
                                    <Input
                                      type="number"
                                      value={item.quantity}
                                      onChange={(e) =>
                                        updateOrderItem(item.id, "quantity", Number.parseInt(e.target.value) || 0)
                                      }
                                      className="w-16 h-6 text-xs"
                                      min="1"
                                    />
                                  </>
                                ) : (
                                  <span>
                                    {item.product_price} × {item.quantity}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right flex-1">
                              {isEditing ? (
                                <Input
                                  value={item.product_name}
                                  onChange={(e) => updateOrderItem(item.id, "product_name", e.target.value)}
                                  className="text-right mb-1"
                                />
                              ) : (
                                <p className="font-medium">{item.product_name}</p>
                              )}
                              <p className="text-sm text-muted-foreground">كود: {item.product_code}</p>
                            </div>
                            {isEditing && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => removeOrderItem(item.id)}
                                className="ml-2"
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}

                        <div className="border-t pt-3 mt-4">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[var(--color-babyland-blue)] font-medium">
                                {isEditing ? editedOrder?.subtotal : selectedOrder.subtotal} جنيه
                              </span>
                              <span>المجموع الفرعي:</span>
                            </div>
                            {(isEditing ? editedOrder?.deposit_amount : selectedOrder.deposit_amount) > 0 && (
                              <div className="flex justify-between items-center text-[var(--color-babyland-pink)]">
                                <span>
                                  -{isEditing ? editedOrder?.deposit_amount : selectedOrder.deposit_amount} جنيه
                                </span>
                                <span>الدفعة المقدمة:</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center text-lg font-bold border-t pt-2">
                              <span className="text-[var(--color-babyland-blue)]">
                                {isEditing ? editedOrder?.total_after_deposit : selectedOrder.total_after_deposit} جنيه
                              </span>
                              <span>المبلغ المتبقي:</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Invoice Dialog */}
      <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-right">فاتورة الطلب #{selectedOrder?.order_number}</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              <style jsx global>{`
                @media print {
                  /* Hide everything except invoice content */
                  body * {
                    visibility: hidden !important;
                  }
                  
                  #invoice-content,
                  #invoice-content * {
                    visibility: visible !important;
                  }
                  
                  /* Position invoice content for printing */
                  #invoice-content {
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    height: auto !important;
                    background: white !important;
                    color: black !important;
                    font-size: 14pt !important;
                    line-height: 1.5 !important;
                    padding: 20px !important;
                    margin: 0 !important;
                    box-shadow: none !important;
                    border: none !important;
                    overflow: visible !important;
                    z-index: 9999 !important;
                  }
                  
                  /* Hide non-printable elements */
                  .no-print,
                  button,
                  .dialog-overlay,
                  .dialog-content > div:first-child,
                  .dialog-content > div:last-child {
                    display: none !important;
                    visibility: hidden !important;
                  }
                  
                  /* Reset body and page styles */
                  body {
                    margin: 0 !important;
                    padding: 0 !important;
                    background: white !important;
                    font-family: Arial, sans-serif !important;
                  }
                  
                  html {
                    background: white !important;
                  }
                  
                  @page {
                    margin: 15mm !important;
                    size: A4 !important;
                    background: white !important;
                  }
                  
                  /* Ensure all text is black */
                  * {
                    color: black !important;
                    background: white !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  /* Table styles */
                  table {
                    width: 100% !important;
                    border-collapse: collapse !important;
                    margin: 10px 0 !important;
                    page-break-inside: avoid !important;
                  }
                  
                  th, td {
                    border: 2px solid black !important;
                    padding: 12px 8px !important;
                    text-align: right !important;
                    color: black !important;
                    background: white !important;
                    font-size: 12pt !important;
                  }
                  
                  th {
                    font-weight: bold !important;
                    background: #f5f5f5 !important;
                  }
                  
                  /* Logo and header styles */
                  img {
                    max-width: 80px !important;
                    height: auto !important;
                    display: block !important;
                    margin: 0 auto !important;
                  }
                  
                  /* Typography */
                  h1 {
                    font-size: 24pt !important;
                    font-weight: bold !important;
                    color: black !important;
                    margin: 10px 0 !important;
                  }
                  
                  h2, h3 {
                    font-size: 16pt !important;
                    font-weight: bold !important;
                    color: black !important;
                    margin: 15px 0 8px 0 !important;
                  }
                  
                  p {
                    font-size: 12pt !important;
                    color: black !important;
                    margin: 5px 0 !important;
                    line-height: 1.4 !important;
                  }
                  
                  /* Layout sections */
                  .invoice-header {
                    display: flex !important;
                    justify-content: space-between !important;
                    align-items: flex-start !important;
                    margin-bottom: 30px !important;
                    page-break-inside: avoid !important;
                  }
                  
                  .invoice-content {
                    margin-bottom: 20px !important;
                    page-break-inside: avoid !important;
                  }
                  
                  .invoice-footer {
                    margin-top: 30px !important;
                    padding-top: 15px !important;
                    border-top: 2px solid black !important;
                    text-align: center !important;
                    page-break-inside: avoid !important;
                  }
                  
                  /* Grid layouts */
                  .grid {
                    display: grid !important;
                    grid-template-columns: 1fr 1fr !important;
                    gap: 20px !important;
                    margin-bottom: 20px !important;
                  }
                  
                  /* Borders and dividers */
                  .border-t {
                    border-top: 2px solid black !important;
                  }
                  
                  .border {
                    border: 2px solid black !important;
                  }
                  
                  /* Code elements */
                  code {
                    background: white !important;
                    border: 1px solid black !important;
                    padding: 4px 8px !important;
                    border-radius: 4px !important;
                    font-family: monospace !important;
                    color: black !important;
                  }
                  
                  /* Totals section */
                  .totals-section {
                    display: flex !important;
                    justify-content: flex-end !important;
                    margin-top: 20px !important;
                  }
                  
                  .totals-box {
                    width: 300px !important;
                    border: 2px solid black !important;
                    padding: 15px !important;
                    background: white !important;
                  }
                  
                  .total-line {
                    display: flex !important;
                    justify-content: space-between !important;
                    margin: 8px 0 !important;
                    padding: 5px 0 !important;
                  }
                  
                  .total-line.final {
                    border-top: 2px solid black !important;
                    font-weight: bold !important;
                    font-size: 14pt !important;
                    margin-top: 15px !important;
                    padding-top: 10px !important;
                  }
                }
              `}</style>

              <div
                id="invoice-content"
                className="bg-white p-8 border rounded-lg print:border-0 print:rounded-none print:p-4 print:bg-white"
              >
                <div className="invoice-header flex justify-between items-start mb-8 print:mb-6">
                  <div className="text-left print:text-black">
                    <p className="text-sm text-muted-foreground print:text-black">Invoice #</p>
                    <p className="font-mono text-lg print:text-base print:text-black">{selectedOrder.order_number}</p>
                    <p className="text-sm text-muted-foreground print:text-black mt-2">
                      {new Date(selectedOrder.created_at).toLocaleDateString("ar-EG")}
                    </p>
                  </div>

                  <div className="text-center">
                    <img
                      src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
                      alt="Babyland Logo"
                      className="h-20 w-20 mx-auto mb-2 rounded-full border-2 border-[var(--color-babyland-blue)] print:h-16 print:w-16 print:border-black"
                      style={{ printColorAdjust: "exact" }}
                    />
                    <h1 className="text-2xl font-bold text-[var(--color-babyland-blue)] print:text-xl print:text-black">
                      بيبي لاند
                    </h1>
                    <p className="text-[var(--color-babyland-pink)] print:text-black">أناقة الأطفال</p>
                  </div>

                  <div className="text-right print:text-black">
                    <p className="text-sm text-muted-foreground print:text-black">فاتورة رقم</p>
                    <p className="font-mono text-lg print:text-base print:text-black">{selectedOrder.order_number}</p>
                    <p className="text-sm text-muted-foreground print:text-black mt-2">
                      {new Date(selectedOrder.created_at).toLocaleDateString("ar-EG")}
                    </p>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="invoice-content grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 print:gap-4 print:mb-6">
                  <div>
                    <h3 className="font-semibold text-[var(--color-babyland-blue)] mb-3 print:text-black">
                      معلومات العميل
                    </h3>
                    <div className="space-y-2 text-right print:text-black">
                      <p className="font-medium print:text-black text-lg">{selectedOrder.customer_name}</p>
                      {selectedOrder.shop_name && (
                        <p className="print:text-black text-base">{selectedOrder.shop_name}</p>
                      )}
                      <p dir="ltr" className="print:text-black text-base">
                        {selectedOrder.phone_number}
                      </p>
                      <p className="print:text-black text-base">{selectedOrder.address}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-[var(--color-babyland-blue)] mb-3 print:text-black">
                      تفاصيل التسليم
                    </h3>
                    <div className="space-y-2 text-right print:text-black">
                      <p className="print:text-black text-base">
                        <strong>تاريخ التسليم:</strong>{" "}
                        {new Date(selectedOrder.delivery_date).toLocaleDateString("ar-EG")}
                      </p>
                      {selectedOrder.shipping_company && (
                        <p className="print:text-black text-base">
                          <strong>شركة الشحن:</strong> {selectedOrder.shipping_company}
                        </p>
                      )}
                      <p className="print:text-black text-base">
                        <strong>طريقة الدفع:</strong> {selectedOrder.deposit_method}
                      </p>
                      <p className="print:text-black text-base">
                        <strong>الحالة:</strong> {statusOptions.find((s) => s.value === selectedOrder.status)?.label}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="mb-8 print:mb-6">
                  <h3 className="font-semibold text-[var(--color-babyland-blue)] mb-4 print:text-black text-lg">
                    تفاصيل المنتجات
                  </h3>
                  <Table className="print:border-black">
                    <TableHeader>
                      <TableRow className="print:border-black">
                        <TableHead className="text-right print:text-black print:font-bold print:border-black">
                          المجموع
                        </TableHead>
                        <TableHead className="text-right print:text-black print:font-bold print:border-black">
                          الكمية
                        </TableHead>
                        <TableHead className="text-right print:text-black print:font-bold print:border-black">
                          السعر
                        </TableHead>
                        <TableHead className="text-right print:text-black print:font-bold print:border-black">
                          اسم المنتج
                        </TableHead>
                        <TableHead className="text-right print:text-black print:font-bold print:border-black">
                          الكود
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.order_items.map((item) => {
                        const product = availableProducts.find((p) => p.id === item.product_id)
                        const multiplier = product?.description ? parseQuantityMultiplier(product.description) : 1
                        const invoiceQuantity = item.quantity * multiplier

                        return (
                          <TableRow key={item.id} className="print:border-black">
                            <TableCell className="font-medium print:text-black print:border-black text-base">
                              {item.line_total} جنيه
                            </TableCell>
                            <TableCell className="print:text-black print:border-black text-base">
                              {invoiceQuantity}
                            </TableCell>
                            <TableCell className="print:text-black print:border-black text-base">
                              {item.product_price} جنيه
                            </TableCell>
                            <TableCell className="print:text-black print:border-black text-base font-medium">
                              {item.product_name}
                            </TableCell>
                            <TableCell className="print:text-black print:border-black">
                              <code className="bg-muted px-2 py-1 rounded text-sm print:bg-white print:border print:border-black print:text-black">
                                {item.product_code}
                              </code>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="totals-section border-t pt-6 print:border-black">
                  <div className="totals-box">
                    <div className="space-y-3">
                      <div className="total-line flex justify-between print:text-black">
                        <span className="font-medium print:text-black text-base">{selectedOrder.subtotal} جنيه</span>
                        <span className="print:text-black text-base">المجموع الفرعي:</span>
                      </div>
                      {selectedOrder.deposit_amount > 0 && (
                        <div className="total-line flex justify-between text-[var(--color-babyland-pink)] print:text-black">
                          <span className="print:text-black text-base">-{selectedOrder.deposit_amount} جنيه</span>
                          <span className="print:text-black text-base">الدفعة المقدمة:</span>
                        </div>
                      )}
                      <div className="total-line final flex justify-between items-center text-xl font-bold border-t pt-3 print:border-black print:text-black">
                        <span className="text-[var(--color-babyland-blue)] print:text-black">
                          {selectedOrder.total_after_deposit} جنيه
                        </span>
                        <span className="print:text-black">المبلغ المتبقي:</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="invoice-footer mt-8 pt-6 border-t text-center print:mt-6 print:border-black print:text-black">
                  <p className="print:text-black text-lg font-medium">شكراً لتعاملكم معنا</p>
                  <p className="print:text-black text-base mt-2">بيبي لاند لأناقة الأطفال</p>
                  <p className="print:text-black text-sm mt-4">
                    تاريخ الطباعة: {new Date().toLocaleDateString("ar-EG")}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 no-print">
                <Button variant="outline" onClick={() => setIsInvoiceOpen(false)} className="flex-1 bg-transparent">
                  إغلاق
                </Button>
                <Button
                  onClick={printInvoice}
                  className="flex-1 bg-[var(--color-babyland-blue)] hover:bg-[var(--color-babyland-blue)]/90"
                >
                  <Download className="h-4 w-4 ml-2" />
                  طباعة الفاتورة
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
