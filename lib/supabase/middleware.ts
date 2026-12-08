import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isUserAdmin } from '@/lib/auth/isAdmin';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          supabaseResponse.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          });
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          supabaseResponse.cookies.set({
            name,
            value: '',
            ...options,
          });
        },
      },
    }
  );

  const path = request.nextUrl.pathname;
  const isAdminPath = path === '/admin' || path.startsWith('/admin/');
  const isProtectedApiPath = path.startsWith('/api/migrate-materi');
  const isLoginPath = path === '/login' || path.startsWith('/login/');

  // Hanya validasi ketat ke Auth server untuk rute admin, API sensitif, dan halaman login
  if (isAdminPath || isProtectedApiPath || isLoginPath) {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    const isAdmin = await isUserAdmin(supabase, user);

    if (isAdminPath || isProtectedApiPath) {
      if (!user) {
        if (isProtectedApiPath) {
          return new NextResponse(
            JSON.stringify({ error: 'Unauthorized' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
          );
        }
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        url.searchParams.set('redirect', path + request.nextUrl.search);
        return NextResponse.redirect(url);
      }

      if (!isAdmin) {
        if (isProtectedApiPath) {
          return new NextResponse(
            JSON.stringify({ error: 'Forbidden: Admin access required' }),
            { status: 403, headers: { 'Content-Type': 'application/json' } }
          );
        }
        const url = request.nextUrl.clone();
        url.pathname = '/login';
        url.searchParams.set('error', 'Akun ini tidak memiliki akses admin.');
        return NextResponse.redirect(url);
      }
    }

    // Jika sudah login sebagai admin dan mengakses /login, langsung arahkan ke dashboard admin
    if (isLoginPath && user && isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/materi';
      url.search = '';
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  // Untuk halaman publik lainnya (/, /materi, /game, /kuis, /geochat, /referensi, /api/chat),
  // izinkan akses langsung tanpa login sambil tetap menyegarkan cookie sesi jika ada.
  await supabase.auth.getSession();

  return supabaseResponse;
}
