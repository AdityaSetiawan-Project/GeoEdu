import type { SupabaseClient, User } from '@supabase/supabase-js';

/**
 * Checks whether the authenticated user has the admin role via profiles table
 * or user_metadata fallback.
 */
export async function isUserAdmin(
  supabase: SupabaseClient,
  user: Pick<User, 'id' | 'user_metadata'> | null
): Promise<boolean> {
  if (!user) return false;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return profile?.role === 'admin' || user.user_metadata?.role === 'admin';
}
