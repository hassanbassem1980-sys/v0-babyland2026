"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Search, Package, QrCode, ImageIcon, Upload, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import QRCode from "qrcode"

interface Product {
  id: string
  code: string
  name: string
  description: string
  price: number
  image_url: string | null
  stock_quantity: number
  qr_code_data: string
  created_at: string
  updated_at: string
}

interface ProductFormData {
  code: string
  name: string
  description: string
  price: number
  image_url: string
  stock_quantity: number
}

export function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState<ProductFormData>({
    code: "",
    name: "",
    description: "",
    price: 0,
    image_url: "",
    stock_quantity: 0,
  })
  const [formErrors, setFormErrors] = useState<Partial<ProductFormData>>({})
  const [submitting, setSubmitting] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateQRCode = async (productCode: string): Promise<string> => {
    try {
      // Generate QR code as data URL
      const qrCodeDataURL = await QRCode.toDataURL(productCode, {
        width: 200,
        margin: 2,
        color: {
          dark: "#1e40af", // Babyland blue
          light: "#ffffff",
        },
      })
      return qrCodeDataURL
    } catch (error) {
      console.error("Error generating QR code:", error)
      return ""
    }
  }

  const validateForm = (): boolean => {
    const errors: Partial<ProductFormData> = {}

    if (!formData.code.trim()) errors.code = "كود المنتج مطلوب"
    if (!formData.name.trim()) errors.name = "اسم المنتج مطلوب"
    if (formData.price <= 0) errors.price = "السعر يجب أن يكون أكبر من صفر"
    if (formData.stock_quantity < 0) errors.stock_quantity = "الكمية لا يمكن أن تكون سالبة"

    // Check if code already exists (for new products or different product)
    const existingProduct = products.find(
      (p) => p.code === formData.code && (!editingProduct || p.id !== editingProduct.id),
    )
    if (existingProduct) {
      errors.code = "كود المنتج موجود بالفعل"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const supabase = createClient()

      const productData = {
        code: formData.code,
        name: formData.name,
        description: formData.description || null,
        price: formData.price,
        image_url: formData.image_url || null,
        stock_quantity: formData.stock_quantity,
        qr_code_data: formData.code, // Store the product code as QR data
      }

      if (editingProduct) {
        // Update existing product
        const { error } = await supabase.from("products").update(productData).eq("id", editingProduct.id)

        if (error) throw error
      } else {
        // Create new product
        const { error } = await supabase.from("products").insert(productData)

        if (error) throw error
      }

      // Refresh products list
      await fetchProducts()

      // Reset form and close dialog
      resetForm()
      setIsDialogOpen(false)
    } catch (error) {
      console.error("Error saving product:", error)
      alert("حدث خطأ في حفظ المنتج")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      code: product.code,
      name: product.name,
      description: product.description || "",
      price: product.price,
      image_url: product.image_url || "",
      stock_quantity: product.stock_quantity,
    })
    setUploadedImage(product.image_url)
    setIsDialogOpen(true)
  }

  const handleDelete = async (product: Product) => {
    if (!confirm(`هل أنت متأكد من حذف المنتج "${product.name}"؟`)) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("products").delete().eq("id", product.id)

      if (error) throw error

      await fetchProducts()
    } catch (error) {
      console.error("Error deleting product:", error)
      alert("حدث خطأ في حذف المنتج")
    }
  }

  const resetForm = () => {
    setFormData({
      code: "",
      name: "",
      description: "",
      price: 0,
      image_url: "",
      stock_quantity: 0,
    })
    setFormErrors({})
    setEditingProduct(null)
    setUploadedImage(null)
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  const printQRCode = async (product: Product) => {
    try {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")

      if (!ctx) {
        throw new Error("Canvas context not available")
      }

      // Generate QR code on canvas
      await QRCode.toCanvas(canvas, product.code, {
        width: 400,
        margin: 4,
        color: {
          dark: "#1e40af", // Babyland blue
          light: "#ffffff",
        },
      })

      // Create print window
      const printWindow = window.open("", "_blank")
      if (!printWindow) {
        throw new Error("Could not open print window")
      }

      // Convert canvas to image
      const imageDataUrl = canvas.toDataURL("image/png")

      // Create print content
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>QR Code - ${product.code}</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              flex-direction: column;
              align-items: center;
              font-family: Arial, sans-serif;
            }
            .qr-container {
              text-align: center;
              page-break-inside: avoid;
            }
            .qr-image {
              max-width: 100%;
              height: auto;
              border: 2px solid #1e40af;
              border-radius: 8px;
              margin: 20px 0;
            }
            .product-info {
              margin-top: 20px;
              text-align: center;
            }
            .product-code {
              font-size: 24px;
              font-weight: bold;
              color: #1e40af;
              margin-bottom: 10px;
            }
            .product-name {
              font-size: 18px;
              color: #333;
              margin-bottom: 5px;
            }
            .product-price {
              font-size: 16px;
              color: #e91e63;
              font-weight: bold;
            }
            @media print {
              body { margin: 0; padding: 10px; }
              .qr-container { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <img src="${imageDataUrl}" alt="QR Code" class="qr-image" />
            <div class="product-info">
              <div class="product-code">${product.code}</div>
              <div class="product-name">${product.name}</div>
              <div class="product-price">${product.price} جنيه</div>
            </div>
          </div>
        </body>
        </html>
      `)

      printWindow.document.close()

      // Wait for image to load then print
      setTimeout(() => {
        printWindow.print()
        printWindow.close()
      }, 500)
    } catch (error) {
      console.error("Error printing QR code:", error)
      alert("حدث خطأ في طباعة الكود. يرجى المحاولة مرة أخرى.")
    }
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleImageFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setUploadedImage(result)
        setFormData({ ...formData, image_url: result })
      }
      reader.readAsDataURL(file)
    } else {
      alert("يرجى اختيار ملف صورة صالح")
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0])
    }
  }

  const removeImage = () => {
    setUploadedImage(null)
    setFormData({ ...formData, image_url: "" })
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-babyland-blue)] mx-auto mb-4"></div>
          <p>جاري تحميل المنتجات...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-[var(--color-babyland-blue)] hover:bg-[var(--color-babyland-blue)]/90"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="h-4 w-4 ml-2" />
              إضافة منتج جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-right">{editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-right">
                    كود المنتج *
                  </Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="text-right"
                    placeholder="BB001"
                    dir="ltr"
                  />
                  {formErrors.code && <p className="text-sm text-destructive text-right">{formErrors.code}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-right">
                    اسم المنتج *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="text-right"
                    placeholder="اسم المنتج"
                  />
                  {formErrors.name && <p className="text-sm text-destructive text-right">{formErrors.name}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-right">
                  وصف المنتج
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="text-right"
                  placeholder="وصف تفصيلي للمنتج"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-right">
                    السعر (جنيه) *
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) || 0 })}
                    className="text-right"
                    placeholder="0.00"
                  />
                  {formErrors.price && <p className="text-sm text-destructive text-right">{formErrors.price}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock_quantity" className="text-right">
                    الكمية المتوفرة *
                  </Label>
                  <Input
                    id="stock_quantity"
                    type="number"
                    min="0"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: Number.parseInt(e.target.value) || 0 })}
                    className="text-right"
                    placeholder="0"
                  />
                  {formErrors.stock_quantity && (
                    <p className="text-sm text-destructive text-right">{formErrors.stock_quantity}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-right">صورة المنتج</Label>

                {uploadedImage ? (
                  <div className="relative">
                    <img
                      src={uploadedImage || "/placeholder.svg"}
                      alt="Product preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive
                        ? "border-[var(--color-babyland-blue)] bg-[var(--color-babyland-light-blue)]"
                        : "border-gray-300 hover:border-[var(--color-babyland-blue)]"
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-2">اسحب وأفلت الصورة هنا أو انقر للاختيار</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInput}
                      className="hidden"
                      id="image-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("image-upload")?.click()}
                    >
                      اختيار صورة
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" onClick={handleDialogClose} className="flex-1 bg-transparent">
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[var(--color-babyland-pink)] hover:bg-[var(--color-babyland-pink)]/90"
                >
                  {submitting ? "جاري الحفظ..." : editingProduct ? "تحديث المنتج" : "إضافة المنتج"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <div>
          <h2 className="text-2xl font-bold text-right text-[var(--color-babyland-blue)]">إدارة المنتجات</h2>
          <p className="text-muted-foreground text-right">إضافة وتعديل وحذف المنتجات</p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث في المنتجات (الاسم، الكود، الوصف)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
            />
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right flex items-center gap-2">
            <Package className="h-5 w-5" />
            قائمة المنتجات ({filteredProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">لا توجد منتجات</h3>
              <p className="text-muted-foreground">ابدأ بإضافة منتج جديد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الإجراءات</TableHead>
                    <TableHead className="text-right">الكود QR</TableHead>
                    <TableHead className="text-right">المخزون</TableHead>
                    <TableHead className="text-right">السعر</TableHead>
                    <TableHead className="text-right">الوصف</TableHead>
                    <TableHead className="text-right">اسم المنتج</TableHead>
                    <TableHead className="text-right">الكود</TableHead>
                    <TableHead className="text-right">الصورة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(product)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => printQRCode(product)}
                            className="bg-[var(--color-babyland-light-blue)]"
                          >
                            <QrCode className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <QrCode className="h-4 w-4 text-[var(--color-babyland-blue)]" />
                          <span className="text-xs font-mono">{product.code}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={product.stock_quantity <= 5 ? "destructive" : "default"}
                          className={
                            product.stock_quantity <= 5
                              ? ""
                              : "bg-[var(--color-babyland-light-blue)] text-[var(--color-babyland-blue)]"
                          }
                        >
                          {product.stock_quantity}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{product.price} جنيه</TableCell>
                      <TableCell className="max-w-xs truncate">{product.description || "-"}</TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>
                        <code className="bg-muted px-2 py-1 rounded text-sm">{product.code}</code>
                      </TableCell>
                      <TableCell>
                        <div className="w-12 h-12 bg-[var(--color-babyland-light-blue)] rounded-lg flex items-center justify-center">
                          {product.image_url ? (
                            <img
                              src={product.image_url || "/placeholder.svg"}
                              alt={product.name}
                              className="w-full h-full object-contain rounded-lg"
                            />
                          ) : (
                            <ImageIcon className="h-6 w-6 text-[var(--color-babyland-blue)]" />
                          )}
                        </div>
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
