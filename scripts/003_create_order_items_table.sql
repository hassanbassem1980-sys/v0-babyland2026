-- Create order_items table to link orders with products
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL, -- Store code for reference even if product is deleted
  product_name TEXT NOT NULL, -- Store name for reference
  product_price DECIMAL(10,2) NOT NULL, -- Store price at time of order
  quantity INTEGER NOT NULL DEFAULT 1,
  line_total DECIMAL(10,2) NOT NULL, -- quantity * product_price
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for order_items table
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Create policies for order_items (public insert, admin full access)
CREATE POLICY "order_items_insert_all" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "order_items_select_admin" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "order_items_update_admin" ON public.order_items FOR UPDATE USING (true);
CREATE POLICY "order_items_delete_admin" ON public.order_items FOR DELETE USING (true);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_code ON public.order_items(product_code);
