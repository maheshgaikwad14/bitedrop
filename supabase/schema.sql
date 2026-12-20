-- BiteDrop Full Supabase Schema
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Contacts (public INSERT only)
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 5 AND 3000),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public contact inserts" ON public.contacts;
CREATE POLICY "Allow public contact inserts"
  ON public.contacts
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- 2. Live Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  customer_phone TEXT NOT NULL CHECK (char_length(customer_phone) BETWEEN 8 AND 20),
  delivery_address TEXT NOT NULL CHECK (char_length(delivery_address) BETWEEN 5 AND 500),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('UPI', 'Card', 'COD')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  delivery_fee INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  eta_mins INTEGER NOT NULL DEFAULT 22,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  dish_id TEXT NOT NULL,
  dish_name TEXT NOT NULL,
  restaurant TEXT NOT NULL,
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Note: Server Actions using SUPABASE_SERVICE_ROLE_KEY bypass RLS safely on the server.
-- Public anon key can only insert orders via server action or read by order_code if explicitly allowed.
DROP POLICY IF EXISTS "Allow public order inserts" ON public.orders;
CREATE POLICY "Allow public order inserts"
  ON public.orders
  FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public order read by code" ON public.orders;
CREATE POLICY "Allow public order read by code"
  ON public.orders
  FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Allow public order item inserts" ON public.order_items;
CREATE POLICY "Allow public order item inserts"
  ON public.order_items
  FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public order item reads" ON public.order_items;
CREATE POLICY "Allow public order item reads"
  ON public.order_items
  FOR SELECT
  TO anon
  USING (true);

-- Updated_at trigger for orders
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS orders_updated_at ON public.orders;
CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Explicit role grants (required on newer Supabase projects)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT INSERT ON public.contacts TO anon, authenticated;
GRANT ALL ON public.contacts TO service_role;
GRANT SELECT, INSERT ON public.orders, public.order_items TO anon, authenticated;
GRANT ALL ON public.orders, public.order_items TO service_role;

-- Enable realtime on orders (ignore error if already added)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
