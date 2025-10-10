-- Add flag to track if customer used "old customer" button
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS is_old_customer BOOLEAN DEFAULT FALSE;

-- Create index for filtering new customers
CREATE INDEX IF NOT EXISTS idx_orders_is_old_customer ON public.orders(is_old_customer);
