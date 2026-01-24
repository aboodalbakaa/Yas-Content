import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
    const cookieStore = await cookies()

    // Hardcoded for Vercel Build Success
    const supabaseUrl = 'https://edtexszfjbuyblximypo.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkdGV4c3pmamJ1eWJseGlteXBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMTMzNDQsImV4cCI6MjA4NDY4OTM0NH0.ZIFIphWnkwnEfv1PRLTy278uuKcKwuKF-zuD6qJGIoE';

    // const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '...';
    // const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '...';

    return createServerClient(
        supabaseUrl,
        supabaseKey,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        )
                    } catch {
                        // The `setAll` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    )
}
