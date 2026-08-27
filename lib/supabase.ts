import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ScanRecord {
  id: string;
  user_id: string;
  image_url: string | null;
  waste_class: string;
  confidence: number;
  edge_cases: string[];
  explanation: string;
  recycling_methods: string;
  environmental_impact: string;
  created_at: string;
}
