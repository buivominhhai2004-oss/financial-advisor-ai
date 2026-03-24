-- Dọn dẹp bảng cũ nếu bạn chạy lại (chạy an toàn/ghi đè)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TABLE IF EXISTS holdings CASCADE;
DROP TABLE IF EXISTS portfolios CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 1. Create Profiles Table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 2. Create Portfolios Table (grouping mechanism)
CREATE TABLE portfolios (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT 'My Portfolio',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 3. Create Holdings Table (những mã cổ phiếu đang nắm giữ)
CREATE TABLE holdings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE NOT NULL,
  ticker TEXT NOT NULL,
  quantity NUMERIC NOT NULL CHECK (quantity > 0),
  average_cost NUMERIC NOT NULL CHECK (average_cost >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- 4. BẬT RLS (BẢO MẬT CẤP ĐỘ DÒNG - RẤT QUAN TRỌNG)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies: Ai đăng nhập chỉ thấy/sửa dữ liệu của người đó
CREATE POLICY "Users can view own profile" 
ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can fully manage own portfolios" 
ON portfolios FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can fully manage own holdings" 
ON holdings FOR ALL USING (
  EXISTS (
    SELECT 1 FROM portfolios 
    WHERE portfolios.id = holdings.portfolio_id 
    AND portfolios.user_id = auth.uid()
  )
);

-- 6. Tự động hóa: Sinh ra 1 ví rỗng và 1 profile mới tinh khi User ấn Sign Up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  new_portfolio_id UUID;
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email);
  
  INSERT INTO public.portfolios (user_id, name)
  VALUES (new.id, 'My First Portfolio')
  RETURNING id INTO new_portfolio_id;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 7. Create Market Prices Table (lưu trữ lịch sử giá cổ phiếu thị trường)
CREATE TABLE IF NOT EXISTS market_prices (
  ticker TEXT NOT NULL,
  price NUMERIC NOT NULL,
  price_date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  PRIMARY KEY (ticker, price_date)
);
-- Bảng này chứa dữ liệu giá chung (công khai), ai cũng có thể đọc
ALTER TABLE market_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view market prices" ON market_prices FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert market prices" ON market_prices FOR INSERT TO authenticated WITH CHECK (true);

-- 8. Create Portfolio Snapshots Table (lưu trữ tổng giá trị danh mục theo từng ngày)
CREATE TABLE IF NOT EXISTS portfolio_snapshots (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE NOT NULL,
  total_value NUMERIC NOT NULL,
  snapshot_date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  UNIQUE(portfolio_id, snapshot_date)
);

-- Bảo mật thông tin lịch sử của từng người dùng
ALTER TABLE portfolio_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can fully manage own portfolio snapshots" 
ON portfolio_snapshots FOR ALL USING (
  EXISTS (
    SELECT 1 FROM portfolios 
    WHERE portfolios.id = portfolio_snapshots.portfolio_id 
    AND portfolios.user_id = auth.uid()
  )
);
