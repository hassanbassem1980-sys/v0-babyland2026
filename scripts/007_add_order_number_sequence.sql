-- Add sequential order numbering system
-- Create a sequence for order numbers starting from 1
CREATE SEQUENCE IF NOT EXISTS order_number_seq START WITH 1 INCREMENT BY 1;

-- Add order_number column to orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS order_number INTEGER;

-- Update existing orders with sequential numbers based on creation date
WITH numbered_orders AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as row_num
  FROM public.orders
)
UPDATE public.orders
SET order_number = numbered_orders.row_num
FROM numbered_orders
WHERE public.orders.id = numbered_orders.id;

-- Set the sequence to continue from the highest existing order number
SELECT setval('order_number_seq', COALESCE((SELECT MAX(order_number) FROM public.orders), 0) + 1, false);

-- Create a function to automatically assign order numbers
CREATE OR REPLACE FUNCTION assign_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := nextval('order_number_seq');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to assign order numbers on insert
DROP TRIGGER IF EXISTS set_order_number ON public.orders;
CREATE TRIGGER set_order_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION assign_order_number();

-- Create index for faster order number lookups
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
