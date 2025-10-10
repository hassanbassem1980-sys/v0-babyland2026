-- Function to automatically update stock when order is placed
CREATE OR REPLACE FUNCTION update_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- Decrease stock quantity when order item is inserted
  IF TG_OP = 'INSERT' THEN
    UPDATE public.products 
    SET stock_quantity = stock_quantity - NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.product_id;
    
    -- Check if stock is low and create alert
    INSERT INTO public.stock_alerts (product_id, product_code, product_name, current_stock)
    SELECT 
      p.id, 
      p.code, 
      p.name, 
      p.stock_quantity
    FROM public.products p
    WHERE p.id = NEW.product_id 
      AND p.stock_quantity <= 5 
      AND p.stock_quantity > 0
      AND NOT EXISTS (
        SELECT 1 FROM public.stock_alerts sa 
        WHERE sa.product_id = p.id AND sa.is_resolved = FALSE
      );
    
    RETURN NEW;
  END IF;
  
  -- Handle stock adjustment when order item quantity is updated
  IF TG_OP = 'UPDATE' THEN
    -- Calculate the difference in quantity
    UPDATE public.products 
    SET stock_quantity = stock_quantity - (NEW.quantity - OLD.quantity),
        updated_at = NOW()
    WHERE id = NEW.product_id;
    
    RETURN NEW;
  END IF;
  
  -- Restore stock when order item is deleted
  IF TG_OP = 'DELETE' THEN
    UPDATE public.products 
    SET stock_quantity = stock_quantity + OLD.quantity,
        updated_at = NOW()
    WHERE id = OLD.product_id;
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic stock management
DROP TRIGGER IF EXISTS trigger_update_product_stock ON public.order_items;
CREATE TRIGGER trigger_update_product_stock
  AFTER INSERT OR UPDATE OR DELETE ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION update_product_stock();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at timestamps
DROP TRIGGER IF EXISTS trigger_products_updated_at ON public.products;
CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_orders_updated_at ON public.orders;
CREATE TRIGGER trigger_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
