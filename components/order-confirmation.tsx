"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Package, Phone, MapPin, Calendar, CreditCard, Home } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface OrderDetails {
  id: string
  order_number: number
  customer_name: string
  shop_name: string
  phone_number: string
  address: string
  delivery_date: string
  shipping_company: string
  deposit_method: string
  deposit_amount: number
  subtotal: number
  total_after_deposit: number
  status: string
  created_at: string
}

interface OrderConfirmationProps {
  orderId: string
  onBackToHome: () => void
}

export function OrderConfirmation({ orderId, onBackToHome }: OrderConfirmationProps) {
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const supabase = createClient()
        const { data, error } = await supabase.from("orders").select("*").eq("id", orderId).single()

        if (error) throw error
        setOrder(data)
      } catch (error) {
        console.error("Error fetching order:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-babyland-blue)] mx-auto mb-4"></div>
          <p>جاري تحميل تفاصيل الطلب...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">حدث خطأ في تحميل تفاصيل الطلب</p>
        <Button onClick={onBackToHome} className="mt-4">
          العودة للرئيسية
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-green-700 mb-2">تم إرسال الطلب بنجاح!</h2>
          <p className="text-green-600 text-xl font-bold">رقم طلبك: {order.order_number}</p>
          <p className="text-sm text-muted-foreground mt-2">
            تم إرسال طلبك بنجاح وسيتم التواصل معك قريباً لتأكيد التفاصيل
          </p>
        </CardContent>
      </Card>

      {/* Order Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right flex items-center gap-2">
            <Package className="h-5 w-5" />
            تفاصيل الطلب
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-right">
                <div className="flex-1">
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-sm text-muted-foreground">اسم العميل</p>
                </div>
                <div className="p-2 bg-[var(--color-babyland-light-blue)] rounded-lg">
                  <Phone className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                </div>
              </div>

              {order.shop_name && (
                <div className="flex items-center gap-3 text-right">
                  <div className="flex-1">
                    <p className="font-medium">{order.shop_name}</p>
                    <p className="text-sm text-muted-foreground">اسم المحل</p>
                  </div>
                  <div className="p-2 bg-[var(--color-babyland-light-pink)] rounded-lg">
                    <Package className="h-4 w-4 text-[var(--color-babyland-pink)]" />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-right">
                <div className="flex-1">
                  <p className="font-medium" dir="ltr">
                    {order.phone_number}
                  </p>
                  <p className="text-sm text-muted-foreground">رقم الهاتف</p>
                </div>
                <div className="p-2 bg-[var(--color-babyland-light-blue)] rounded-lg">
                  <Phone className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 text-right">
                <div className="flex-1">
                  <p className="font-medium">{order.address}</p>
                  <p className="text-sm text-muted-foreground">العنوان</p>
                </div>
                <div className="p-2 bg-[var(--color-babyland-light-pink)] rounded-lg">
                  <MapPin className="h-4 w-4 text-[var(--color-babyland-pink)]" />
                </div>
              </div>

              <div className="flex items-center gap-3 text-right">
                <div className="flex-1">
                  <p className="font-medium">{new Date(order.delivery_date).toLocaleDateString("ar-EG")}</p>
                  <p className="text-sm text-muted-foreground">تاريخ التسليم</p>
                </div>
                <div className="p-2 bg-[var(--color-babyland-light-blue)] rounded-lg">
                  <Calendar className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                </div>
              </div>

              <div className="flex items-center gap-3 text-right">
                <div className="flex-1">
                  <p className="font-medium">{order.deposit_method}</p>
                  <p className="text-sm text-muted-foreground">طريقة الدفعة المقدمة</p>
                </div>
                <div className="p-2 bg-[var(--color-babyland-light-pink)] rounded-lg">
                  <CreditCard className="h-4 w-4 text-[var(--color-babyland-pink)]" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right">ملخص المبالغ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[var(--color-babyland-blue)] font-medium">{order.subtotal} جنيه</span>
              <span>المجموع الفرعي:</span>
            </div>
            {order.deposit_amount > 0 && (
              <div className="flex justify-between items-center text-[var(--color-babyland-pink)]">
                <span>-{order.deposit_amount} جنيه</span>
                <span>الدفعة المقدمة ({order.deposit_method}):</span>
              </div>
            )}
            <div className="border-t pt-2">
              <div className="flex justify-between items-center text-lg font-bold">
                <span className="text-[var(--color-babyland-blue)]">{order.total_after_deposit} جنيه</span>
                <span>المبلغ المتبقي:</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Button */}
      <Button
        onClick={onBackToHome}
        className="w-full h-12 text-lg bg-[var(--color-babyland-blue)] hover:bg-[var(--color-babyland-blue)]/90"
      >
        <Home className="h-5 w-5 ml-2" />
        العودة للرئيسية
      </Button>
    </div>
  )
}
