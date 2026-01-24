import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    // Hardcoded for Vercel Build Success
    const supabaseUrl = 'https://edtexszfjbuyblximypo.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkdGV4c3pmamJ1eWJseGlteXBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMTMzNDQsImV4cCI6MjA4NDY4OTM0NH0.ZIFIphWnkwnEfv1PRLTy278uuKcKwuKF-zuD6qJGIoE';

    // const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '...';
    // const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '...';

    // Create a Supabase client configured to use cookies
    const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) =>
                        request.cookies.set(name, value)
                    )

                    supabaseResponse = NextResponse.next({
                        request,
                    })

                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // Refresh session if expired - required for Server Components
    // https://supabase.com/docs/guides/auth/server-side/nextjs
    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Protected Routes Logic
    const protectedRoutes = ['/campaigns', '/creators', '/brand', '/admin'];
    const isProtectedRoute = protectedRoutes.some(path => request.nextUrl.pathname.startsWith(path));

    if (isProtectedRoute && !user) {
        const redirectUrl = new URL('/login', request.url);
        // Clean redirect - user can just log in
        return NextResponse.redirect(redirectUrl);
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
