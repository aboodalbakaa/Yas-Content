import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
    // Fallback to hardcoded values if env vars are missing during build
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://edtexszfjbuyblximypo.supabase.co';
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkdGV4c3pmamJ1eWJseGlteXBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMTMzNDQsImV4cCI6MjA4NDY4OTM0NH0.ZIFIphWnkwnEfv1PRLTy278uuKcKwuKF-zuD6qJGIoE';

    return createBrowserClient(supabaseUrl, supabaseKey);
}
