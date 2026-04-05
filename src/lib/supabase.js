import { createClient } from '@supabase/supabase-js';

// Prioritize the user-provided key names
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gesmrbqtfaydckfpewxk.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || 'sb_publishable_WvUhTjxCe5hSnSWda8XAdA_oeUbQsSM';

export const supabase = createClient(supabaseUrl, supabaseKey);
