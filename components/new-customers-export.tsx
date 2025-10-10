"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"

interface NewCustomer {
  id: string
  order_number: number
  customer_name: string
  shop_name: string | null
  phone_number: string
  address: string
  created_at: string
  subtotal: number
}

export function NewCustomersExport() {
  const [newCustomers, setNewCustomers] = useState<NewCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchNewCustomers()
  }, [])

  const fetchNewCustomers = async () => {
    try {
      const supabase = createClient()
      // Fetch orders where is_old_customer is false
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number, customer_name, shop_name, phone_number, address, created_at, subtotal")
        .eq("is_old_customer", false)
        .order("created_at", { ascending: false })

      if (error) throw error
      setNewCustomers(data || [])
    } catch (error) {
      console.error("Error fetching new customers:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = () => {
    // Create CSV content with BOM for proper Arabic encoding
    const BOM = "\uFEFF"
    const csvContent = [
      ["رقم الطلب", "اسم العميل", "اسم المحل", "رقم الهاتف", "العنوان", "التاريخ", "إجمالي الطلب"],
      ...filteredCustomers.map((customer) => [
        customer.order_number,
        customer.customer_name,
        customer.shop_name || "-",
        customer.phone_number,
        customer.address,
        new Date(customer.created_at).toLocaleDateString("ar-EG"),
        `${customer.subtotal} جنيه`,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `new_customers_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const filteredCustomers = newCustomers.filter(
    (customer) =>
      customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone_number.includes(searchTerm) ||
      (customer.shop_name && customer.shop_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      customer.order_number.toString().includes(searchTerm),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center animate-fade-in">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-[var(--color-babyland-blue)] border-t-transparent mx-auto mb-6 shadow-lg"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-2 border-[var(--color-babyland-pink)] opacity-20"></div>
          </div>
          <h2 className="text-xl font-bold gradient-text mb-2">جاري تحميل بيانات العملاء الجدد...</h2>
          <p className="text-muted-foreground">يرجى الانتظار</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold gradient-text mb-3">العملاء الجدد</h2>
        <p className="text-muted-foreground text-lg">العملاء الذين لم يستخدموا زر "عميل قديم" عند إنشاء الطلب</p>
      </div>

      {/* Summary Card */}
      <Card className="hover-lift shadow-xl transition-all duration-300 border-2 border-[var(--color-babyland-blue)] card-interactive animate-fade-in">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="text-right flex-1">
              <p className="text-sm font-medium text-[var(--color-babyland-blue)] mb-1">إجمالي العملاء الجدد</p>
              <p className="text-4xl font-bold gradient-text">{newCustomers.length}</p>
            </div>
            <div className="bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-blue-100 p-4 rounded-xl shadow-lg hover-scale">
              <Users className="h-10 w-10 text-[var(--color-babyland-blue)]" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search and Export */}
      <Card className="shadow-xl hover-lift glass animate-slide-up">
        <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
          <CardTitle className="text-right flex items-center justify-between text-[var(--color-babyland-blue)]">
            <Button
              onClick={exportToExcel}
              className="btn-primary hover-lift shadow-lg hover:shadow-xl transition-all duration-300 focus-ring"
            >
              <Download className="h-4 w-4 ml-2" />
              تصدير إلى Excel
            </Button>
            <span className="gradient-text">قائمة العملاء الجدد</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="mb-4">
            <Input
              placeholder="البحث في العملاء الجدد..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-right focus-ring hover-lift transition-all duration-200"
            />
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12 animate-fade-in">
              <Users className="h-20 w-20 mx-auto mb-6 text-muted-foreground animate-bounce-gentle" />
              <h3 className="text-xl font-bold mb-4 gradient-text">لا يوجد عملاء جدد</h3>
              <p className="text-muted-foreground text-lg">جميع الطلبات من عملاء قدامى</p>
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">إجمالي الطلب</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">العنوان</TableHead>
                    <TableHead className="text-right">رقم الهاتف</TableHead>
                    <TableHead className="text-right">اسم المحل</TableHead>
                    <TableHead className="text-right">اسم العميل</TableHead>
                    <TableHead className="text-right">رقم الطلب</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer, index) => (
                    <TableRow
                      key={customer.id}
                      className="hover:bg-[var(--color-babyland-light-blue)]/20 transition-colors animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <TableCell className="font-bold text-[var(--color-babyland-blue)]">
                        {customer.subtotal} جنيه
                      </TableCell>
                      <TableCell>{new Date(customer.created_at).toLocaleDateString("ar-EG")}</TableCell>
                      <TableCell className="max-w-xs truncate">{customer.address}</TableCell>
                      <TableCell dir="ltr">{customer.phone_number}</TableCell>
                      <TableCell>{customer.shop_name || "-"}</TableCell>
                      <TableCell className="font-medium">{customer.customer_name}</TableCell>
                      <TableCell>
                        <code className="bg-muted px-2 py-1 rounded text-sm font-mono">#{customer.order_number}</code>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
