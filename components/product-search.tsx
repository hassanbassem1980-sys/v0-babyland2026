"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Package, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Product {
  id: string
  code: string
  name: string
  description: string
  price: number
  image_url: string
  stock_quantity: number
}

interface ProductSearchProps {
  onAddToCart: (product: Product) => void
}

export function ProductSearch({ onAddToCart }: ProductSearchProps) {
  const [searchCode, setSearchCode] = useState("")
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showImageModal, setShowImageModal] = useState(false)

  const searchProduct = async () => {
    if (!searchCode.trim()) return

    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data, error: dbError } = await supabase
        .from("products")
        .select("*")
        .eq("code", searchCode.trim())
        .single()

      if (dbError) {
        setError("المنتج غير موجود")
        setProduct(null)
      } else {
        setProduct(data)
      }
    } catch (err) {
      setError("حدث خطأ في البحث")
      setProduct(null)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (product) {
      onAddToCart(product)
      setProduct(null)
      setSearchCode("")
    }
  }

  return (
    <>
      <Card className="hover-lift transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)] rounded-t-lg">
          <CardTitle className="text-right flex items-center gap-2 text-[var(--color-babyland-blue)]">
            <Search className="h-5 w-5 animate-pulse-soft" />
            <span className="gradient-text">البحث بالكود</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="flex gap-2">
            <Button
              onClick={searchProduct}
              disabled={loading || !searchCode.trim()}
              className="btn-primary hover-scale focus-ring shadow-lg"
            >
              {loading ? "جاري البحث..." : "بحث"}
            </Button>
            <Input
              placeholder="أدخل كود المنتج (مثال: BB001)"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && searchProduct()}
              className="text-right border-2 border-[var(--color-babyland-light-blue)] focus:border-[var(--color-babyland-blue)] transition-all duration-300"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border-2 border-red-200 rounded-lg animate-shake">
              <p className="text-sm text-red-600 text-right font-medium">{error}</p>
            </div>
          )}

          {product && (
            <Card className="border-2 border-[var(--color-babyland-pink)] hover-lift glass animate-slide-up shadow-xl">
              <CardContent className="p-6">
                <div className="flex gap-6">
                  <div className="flex-1 text-right space-y-2">
                    <h4 className="font-bold text-xl text-[var(--color-babyland-blue)] gradient-text">
                      {product.name}
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
                    <p className="text-2xl font-bold gradient-text">{product.price} جنيه</p>
                  </div>
                  <div
                    className="w-32 h-32 bg-white rounded-xl shadow-lg overflow-hidden border-2 border-[var(--color-babyland-light-blue)] hover-scale cursor-pointer"
                    onClick={() => product.image_url && setShowImageModal(true)}
                  >
                    {product.image_url ? (
                      <img
                        src={product.image_url || "/placeholder.svg"}
                        alt={product.name}
                        className="w-full h-full object-contain bg-white p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--color-babyland-light-blue)] to-[var(--color-babyland-light-pink)]">
                        <Package className="h-12 w-12 text-[var(--color-babyland-blue)]" />
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleAddToCart}
                  className="w-full mt-6 h-12 text-lg btn-secondary hover-lift shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 focus-ring"
                >
                  <span className="font-bold">إضافة للسلة</span>
                </Button>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-right flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => setShowImageModal(false)} className="hover:bg-gray-100">
                <X className="h-4 w-4" />
              </Button>
              <span>{product?.name}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="p-6">
            {product?.image_url && (
              <div className="flex justify-center">
                <img
                  src={product.image_url || "/placeholder.svg"}
                  alt={product.name}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
