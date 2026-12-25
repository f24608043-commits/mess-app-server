-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  name TEXT NOT NULL,
  name_ur TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Units table
CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  name TEXT NOT NULL,
  abbreviation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Warehouses table
CREATE TABLE IF NOT EXISTS warehouses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  name TEXT NOT NULL,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Items table
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id),
  unit_id UUID REFERENCES units(id),
  warehouse_id UUID REFERENCES warehouses(id),
  current_quantity INTEGER DEFAULT 0,
  min_threshold INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  item_id UUID REFERENCES items(id),
  movement_type TEXT NOT NULL, -- 'in', 'out', 'adjustment'
  quantity INTEGER NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  name TEXT NOT NULL,
  instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recipe ingredients table
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID REFERENCES recipes(id),
  item_id UUID REFERENCES items(id),
  quantity INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Meal plans table
CREATE TABLE IF NOT EXISTS meal_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL,
  meal_date DATE NOT NULL,
  meal_type TEXT NOT NULL, -- 'breakfast', 'lunch', 'dinner'
  expected_people INTEGER DEFAULT 100,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Meal plan dishes table
CREATE TABLE IF NOT EXISTS meal_plan_dishes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meal_plan_id UUID REFERENCES meal_plans(id),
  recipe_id UUID REFERENCES recipes(id),
  custom_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- App settings table
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mess_code TEXT NOT NULL UNIQUE,
  mess_name TEXT,
  mess_name_ur TEXT,
  language TEXT DEFAULT 'en',
  default_people INTEGER DEFAULT 100,
  pin_hash TEXT,
  last_backup_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plan_dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow all operations for now (can be tightened later with auth)
CREATE POLICY "Enable all access for categories" ON categories FOR ALL USING (true);
CREATE POLICY "Enable all access for units" ON units FOR ALL USING (true);
CREATE POLICY "Enable all access for warehouses" ON warehouses FOR ALL USING (true);
CREATE POLICY "Enable all access for items" ON items FOR ALL USING (true);
CREATE POLICY "Enable all access for stock_movements" ON stock_movements FOR ALL USING (true);
CREATE POLICY "Enable all access for recipes" ON recipes FOR ALL USING (true);
CREATE POLICY "Enable all access for recipe_ingredients" ON recipe_ingredients FOR ALL USING (true);
CREATE POLICY "Enable all access for meal_plans" ON meal_plans FOR ALL USING (true);
CREATE POLICY "Enable all access for meal_plan_dishes" ON meal_plan_dishes FOR ALL USING (true);
CREATE POLICY "Enable all access for app_settings" ON app_settings FOR ALL USING (true);

-- Enable Realtime on sync tables
ALTER PUBLICATION supabase_realtime ADD TABLE categories;
ALTER PUBLICATION supabase_realtime ADD TABLE units;
ALTER PUBLICATION supabase_realtime ADD TABLE warehouses;
ALTER PUBLICATION supabase_realtime ADD TABLE items;
ALTER PUBLICATION supabase_realtime ADD TABLE stock_movements;
ALTER PUBLICATION supabase_realtime ADD TABLE recipes;
ALTER PUBLICATION supabase_realtime ADD TABLE recipe_ingredients;
ALTER PUBLICATION supabase_realtime ADD TABLE meal_plans;
ALTER PUBLICATION supabase_realtime ADD TABLE meal_plan_dishes;
ALTER PUBLICATION supabase_realtime ADD TABLE app_settings;

-- Create indexes for performance
CREATE INDEX idx_categories_mess_code ON categories(mess_code);
CREATE INDEX idx_units_mess_code ON units(mess_code);
CREATE INDEX idx_warehouses_mess_code ON warehouses(mess_code);
CREATE INDEX idx_items_mess_code ON items(mess_code);
CREATE INDEX idx_stock_movements_mess_code ON stock_movements(mess_code);
CREATE INDEX idx_recipes_mess_code ON recipes(mess_code);
CREATE INDEX idx_meal_plans_mess_code ON meal_plans(mess_code);
CREATE INDEX idx_app_settings_mess_code ON app_settings(mess_code);
