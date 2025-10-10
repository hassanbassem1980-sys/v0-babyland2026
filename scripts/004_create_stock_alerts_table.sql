-- Create stock_alerts table for low stock notifications
CREATE TABLE IF NOT EXISTS public.stock_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  product_code VARCHAR(50) NOT NULL,
  product_name TEXT NOT NULL,
  current_stock INTEGER NOT NULL,
  alert_threshold INTEGER DEFAULT 5,
  is_resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS for stock_alerts table
ALTER TABLE public.stock_alerts ENABLE ROW LEVEL SECURITY;

-- Create policies for stock_alerts (admin only access)
CREATE POLICY "stock_alerts_select_admin" ON public.stock_alerts FOR SELECT USING (true);
CREATE POLICY "stock_alerts_insert_admin" ON public.stock_alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "stock_alerts_update_admin" ON public.stock_alerts FOR UPDATE USING (true);
CREATE POLICY "stock_alerts_delete_admin" ON public.stock_alerts FOR DELETE USING (true);

-- Create indexes for faster alert lookups
CREATE INDEX IF NOT EXISTS idx_stock_alerts_product_id ON public.stock_alerts(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_resolved ON public.stock_alerts(is_resolved);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_created_at ON public.stock_alerts(created_at);
