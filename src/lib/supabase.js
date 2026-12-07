import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && key);
// Placeholder values keep the app from crashing before .env is filled in.
export const supabase = createClient(url || 'http://localhost', key || 'not-configured');
