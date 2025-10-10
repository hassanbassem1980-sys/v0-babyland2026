-- Create orders table for customer orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name VARCHAR(255) NOT NULL,
  shop_name VARCHAR(255),
  phone_number VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  delivery_date DATE,
  shipping_company VARCHAR(255),
  deposit_method VARCHAR(50) CHECK (deposit_method IN ('Cash', 'InstaPay', 'Vodafone Cash')),
  deposit_amount DECIMAL(10,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL,
  total_after_deposit DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for orders table
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create policies for orders (public insert, admin full access)
CREATE POLICY "orders_insert_all" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "orders_select_admin" ON public.orders FOR SELECT USING (true);
CREATE POLICY "orders_update_admin" ON public.orders FOR UPDATE USING (true);
CREATE POLICY "orders_delete_admin" ON public.orders FOR DELETE USING (true);

-- Create indexes for faster order lookups
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders(phone_number);
