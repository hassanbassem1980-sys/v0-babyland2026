"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Package,
  ShoppingCart,
  FileText,
  BarChart3,
  AlertTriangle,
  Home,
  CreditCard,
  TrendingUp,
  UserPlus,
} from "lucide-react"

interface AdminSidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

const menuItems = [
  { id: "dashboard", label: "الرئيسية", icon: Home },
  { id: "products", label: "إدارة المنتجات", icon: Package },
  { id: "orders", label: "إدارة الطلبات", icon: ShoppingCart },
  { id: "deposits", label: "إدارة الودائع", icon: CreditCard },
  { id: "new-customers", label: "العملاء الجدد", icon: UserPlus },
  { id: "sales", label: "إجمالي المبيعات", icon: TrendingUp },
  { id: "invoices", label: "الفواتير", icon: FileText },
  { id: "stock", label: "إدارة المخزون", icon: BarChart3 },
  { id: "alerts", label: "التنبيهات", icon: AlertTriangle },
]

export function AdminSidebar({ activeSection, onSectionChange }: AdminSidebarProps) {
  return (
    <Card className="h-fit shadow-xl hover-lift glass animate-slide-up">
      <div className="p-6">
        <h3 className="font-bold text-right mb-6 text-[var(--color-babyland-blue)] text-lg gradient-text">
          القائمة الرئيسية
        </h3>
        <nav className="space-y-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "default" : "ghost"}
                className={`w-full justify-end text-right transition-all duration-300 hover-lift focus-ring animate-fade-in ${
                  activeSection === item.id
                    ? "btn-primary shadow-lg"
                    : "hover:bg-[var(--color-babyland-light-blue)] hover:shadow-md"
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => onSectionChange(item.id)}
              >
                <span className="flex-1 text-right font-medium">{item.label}</span>
                <Icon className="h-5 w-5 mr-2 hover-scale" />
              </Button>
            )
          })}
        </nav>
      </div>
    </Card>
  )
}
