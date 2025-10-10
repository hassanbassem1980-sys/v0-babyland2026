"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { QrCode, ShoppingCart, Settings, Sparkles } from "lucide-react"
import { QRScanner } from "@/components/qr-scanner"
import { ProductSearch } from "@/components/product-search"
import { CheckoutForm } from "@/components/checkout-form"
import { OrderConfirmation } from "@/components/order-confirmation"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"

interface Product {
  id: string
  code: string
  name: string
  description: string
  price: number
  image_url: string
  stock_quantity: number
}

interface CartItem extends Product {
  quantity: number
}

type AppState = "shopping" | "checkout" | "confirmation"

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>("shopping")
  const [showScanner, setShowScanner] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [completedOrderId, setCompletedOrderId] = useState<string>("")

  const handleQRScan = async (productCode: string) => {
    setShowScanner(false)
    setLoading(true)

    try {
      const supabase = createClient()
      const { data: product, error } = await supabase.from("products").select("*").eq("code", productCode).single()

      if (error || !product) {
        alert("المنتج غير موجود")
        return
      }

      addToCart(product)
    } catch (err) {
      alert("حدث خطأ في إضافة المنتج")
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id)

      if (existingItem) {
        return prevCart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      } else {
        return [...prevCart, { ...product, quantity: 1 }]
      }
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId))
  }

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromCart(productId)
      return
    }

    setCart((prevCart) => prevCart.map((item) => (item.id === productId ? { ...item, quantity: newQuantity } : item)))
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handleOrderComplete = (orderId: string) => {
    setCompletedOrderId(orderId)
    setCart([])
    setAppState("confirmation")
  }

  const handleBackToHome = () => {
    setAppState("shopping")
    setCompletedOrderId("")
  }

  if (appState === "checkout") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] animate-fade-in">
        <header className="bg-white/90 backdrop-blur-md shadow-lg border-b-4 border-[var(--color-babyland-blue)] sticky top-0 z-50">
          <div className="container mx-auto px-4 py-6">
            <div className="text-center">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
                alt="Babyland Logo"
                className="h-16 w-16 mx-auto mb-2 rounded-full border-2 border-[var(--color-babyland-blue)] hover-scale"
              />
              <h1 className="text-2xl font-bold text-[var(--color-babyland-blue)] gradient-text">بيبي لاند</h1>
              <p className="text-sm text-[var(--color-babyland-pink)] animate-pulse-soft">إتمام الطلب</p>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 animate-slide-up">
          <CheckoutForm cart={cart} onOrderComplete={handleOrderComplete} onBack={() => setAppState("shopping")} />
        </main>
      </div>
    )
  }

  if (appState === "confirmation") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] animate-fade-in">
        <header className="bg-white/90 backdrop-blur-md shadow-lg border-b-4 border-[var(--color-babyland-blue)] sticky top-0 z-50">
          <div className="container mx-auto px-4 py-6">
            <div className="text-center">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
                alt="Babyland Logo"
                className="h-16 w-16 mx-auto mb-2 rounded-full border-2 border-[var(--color-babyland-blue)] hover-scale"
              />
              <h1 className="text-2xl font-bold text-[var(--color-babyland-blue)] gradient-text">بيبي لاند</h1>
              <p className="text-sm text-[var(--color-babyland-pink)] animate-pulse-soft">تأكيد الطلب</p>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 animate-slide-up">
          <OrderConfirmation orderId={completedOrderId} onBackToHome={handleBackToHome} />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] animate-fade-in">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-xl border-b-4 border-[var(--color-babyland-blue)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="bg-gradient-to-r from-[var(--color-babyland-pink)] to-pink-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg animate-bounce-gentle">
                  {cart.length}
                </span>
              </div>
              <ShoppingCart className="h-6 w-6 text-[var(--color-babyland-blue)] hover-scale" />
            </div>
            <div className="text-center">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/babyland.jpg-bDlZ9BICdc72xHSOMuOvJM15ocJSIZ.jpeg"
                alt="Babyland Logo"
                className="h-20 w-20 mx-auto mb-2 rounded-full border-4 border-[var(--color-babyland-blue)] shadow-xl hover-lift hover-glow"
              />
              <h1 className="text-3xl font-bold gradient-text tracking-wide">بيبي لاند</h1>
              <p className="text-sm text-[var(--color-babyland-pink)] font-medium flex items-center justify-center gap-1">
                <Sparkles className="h-3 w-3" />
                أناقة الأطفال
                <Sparkles className="h-3 w-3" />
              </p>
            </div>
            <div className="flex items-center">
              <Link href="/admin">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-[var(--color-babyland-blue)] hover:bg-white/50 transition-all duration-300 hover-scale focus-ring"
                  title="لوحة الإدارة"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8 animate-slide-up">
        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-6">
          {/* Cart Display - Always visible at top */}
          {cart.length > 0 && (
            <Card className="shadow-xl border-2 border-[var(--color-babyland-light-blue)] hover-lift glass animate-slide-up">
              <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
                <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
                  <ShoppingCart className="h-6 w-6 animate-bounce-gentle" />
                  <span className="gradient-text">سلة التسوق ({cart.length} منتج)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6 custom-scrollbar max-h-96 overflow-y-auto">
                {cart.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border-2 rounded-xl hover:border-[var(--color-babyland-blue)] transition-all duration-300 hover-lift glass animate-fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {item.image_url && (
                      <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-[var(--color-babyland-light-blue)] hover-scale shadow-lg">
                        <img
                          src={item.image_url || "/placeholder.svg"}
                          alt={item.name}
                          className="w-full h-full object-contain bg-white p-1"
                        />
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="hover:bg-[var(--color-babyland-light-pink)] transition-all duration-200 hover-scale focus-ring"
                      >
                        -
                      </Button>
                      <span className="px-3 py-1 bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-blue-100 rounded-lg text-center min-w-[3rem] font-bold shadow-md">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="hover:bg-[var(--color-babyland-light-pink)] transition-all duration-200 hover-scale focus-ring"
                      >
                        +
                      </Button>
                    </div>

                    <div className="flex-1 text-right">
                      <h4 className="font-bold text-[var(--color-babyland-blue)] text-lg">{item.name}</h4>
                      <p className="text-sm text-muted-foreground font-medium">{item.code}</p>
                      <p className="text-xl font-bold gradient-text">{item.price * item.quantity} جنيه</p>
                    </div>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      className="hover:bg-red-600 transition-all duration-200 hover-scale focus-ring shadow-md"
                    >
                      حذف
                    </Button>
                  </div>
                ))}

                <div className="border-t-2 border-[var(--color-babyland-light-blue)] pt-6 mt-6">
                  <div className="flex justify-between items-center text-2xl font-bold mb-4">
                    <span className="gradient-text text-3xl">{getTotalPrice()} جنيه</span>
                    <span className="text-[var(--color-babyland-blue)]">المجموع:</span>
                  </div>

                  <Button
                    onClick={() => setAppState("checkout")}
                    className="w-full h-16 text-2xl btn-primary hover-lift shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 focus-ring"
                    disabled={cart.length === 0}
                  >
                    <span className="font-bold">متابعة للدفع</span>
                    <ShoppingCart className="h-6 w-6 mr-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* QR Scanner Button */}
          <Button
            onClick={() => setShowScanner(true)}
            className="h-28 text-xl btn-primary hover-lift shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 focus-ring"
            disabled={loading}
          >
            <QrCode className="h-12 w-12 ml-3 animate-pulse-soft" />
            <span className="font-bold">مسح الكود</span>
          </Button>

          {/* Search by Code */}
          <Card className="shadow-xl hover-lift hover-glow transition-all duration-300 card-interactive glass">
            <CardContent className="p-6">
              <ProductSearch onAddToCart={addToCart} />
            </CardContent>
          </Card>
        </div>

        {cart.length === 0 && (
          <Card className="shadow-xl hover-lift glass animate-slide-up">
            <CardContent className="text-center py-20">
              <ShoppingCart className="h-24 w-24 mx-auto mb-8 text-[var(--color-babyland-light-blue)] animate-bounce-gentle" />
              <h3 className="text-3xl font-bold mb-6 gradient-text">السلة فارغة</h3>
              <p className="text-muted-foreground text-xl">ابدأ بمسح كود المنتج أو البحث بالكود</p>
            </CardContent>
          </Card>
        )}
      </main>

      {/* QR Scanner Modal */}
      {showScanner && <QRScanner onScan={handleQRScan} onClose={() => setShowScanner(false)} />}
    </div>
  )
}
