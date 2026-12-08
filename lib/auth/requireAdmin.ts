import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isUserAdmin } from './isAdmin';

/**
 * Server Component guard for /admin pages.
 * Redirects unauthenticated visitors to /login and non-admin users to /login with an error.
 */
export async function requireAdmin(redirectPath = '/admin/materi') {
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  }

  const admin = await isUserAdmin(supabase, userData.user);
  if (!admin) {
    redirect(`/login?error=${encodeURIComponent('Akun ini tidak memiliki akses admin.')}`);
  }

  return { supabase, user: userData.user };
}

/**
 * Server Action / Route Handler guard for admin-only mutations.
 */
export async function verifyAdminAccess() {
  const supabase = createClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    return { supabase, user: null, error: 'Unauthorized', status: 401 as const };
  }

  const admin = await isUserAdmin(supabase, userData.user);
  if (!admin) {
    return {
      supabase,
      user: null,
      error: 'Forbidden: Admin access required',
      status: 403 as const,
    };
  }

  return { supabase, user: userData.user, error: null, status: 200 as const };
}
