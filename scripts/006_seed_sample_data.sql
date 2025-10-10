-- Insert sample products for Babyland
INSERT INTO public.products (code, name, description, price, stock_quantity, qr_code_data) VALUES
('BB001', 'طقم أطفال أزرق', 'طقم قطني مريح للأطفال باللون الأزرق', 150.00, 25, 'BB001'),
('BB002', 'فستان بناتي وردي', 'فستان جميل للبنات باللون الوردي مع تطريز', 200.00, 15, 'BB002'),
('BB003', 'حذاء رياضي للأطفال', 'حذاء رياضي مريح ومناسب للعب', 120.00, 30, 'BB003'),
('BB004', 'قميص ولادي كاجوال', 'قميص قطني كاجوال للأولاد', 80.00, 20, 'BB004'),
('BB005', 'تنورة بناتي ملونة', 'تنورة جميلة بألوان زاهية', 90.00, 18, 'BB005'),
('BB006', 'جاكيت شتوي للأطفال', 'جاكيت دافئ ومقاوم للماء', 250.00, 12, 'BB006'),
('BB007', 'بيجامة أطفال قطنية', 'بيجامة مريحة من القطن الطبيعي', 110.00, 22, 'BB007'),
('BB008', 'حقيبة مدرسية', 'حقيبة مدرسية عملية وجميلة', 180.00, 10, 'BB008');

-- Insert sample order for testing
INSERT INTO public.orders (
  customer_name, 
  shop_name, 
  phone_number, 
  address, 
  delivery_date, 
  shipping_company, 
  deposit_method, 
  deposit_amount, 
  subtotal, 
  total_after_deposit
) VALUES (
  'أحمد محمد',
  'متجر الأطفال السعيد',
  '01234567890',
  'شارع النيل، المعادي، القاهرة',
  '2024-01-15',
  'شركة التوصيل السريع',
  'Cash',
  100.00,
  350.00,
  250.00
);

-- Get the order ID for sample order items
DO $$
DECLARE
  sample_order_id UUID;
  product_bb001_id UUID;
  product_bb002_id UUID;
BEGIN
  -- Get the sample order ID
  SELECT id INTO sample_order_id FROM public.orders WHERE customer_name = 'أحمد محمد' LIMIT 1;
  
  -- Get product IDs
  SELECT id INTO product_bb001_id FROM public.products WHERE code = 'BB001' LIMIT 1;
  SELECT id INTO product_bb002_id FROM public.products WHERE code = 'BB002' LIMIT 1;
  
  -- Insert sample order items
  INSERT INTO public.order_items (order_id, product_id, product_code, product_name, product_price, quantity, line_total) VALUES
  (sample_order_id, product_bb001_id, 'BB001', 'طقم أطفال أزرق', 150.00, 1, 150.00),
  (sample_order_id, product_bb002_id, 'BB002', 'فستان بناتي وردي', 200.00, 1, 200.00);
END $$;
