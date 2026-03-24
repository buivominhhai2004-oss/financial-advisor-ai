import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Lỗi: Thiếu biến môi trường Supabase trong file .env.local');
}

// Khởi tạo và xuất Supabase Client để các Component khác dùng
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');
