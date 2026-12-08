import { SupabaseClient } from '@supabase/supabase-js';
import { MateriItem, MateriTab } from '@/data/materi';

export async function getMateriList(supabase: SupabaseClient): Promise<MateriItem[]> {
  const { data, error } = await supabase
    .from('materi')
    .select('*');

  if (error) {
    console.error('Error fetching materi list:', error);
    return [];
  }
  return data || [];
}

export async function getMateriBySlug(supabase: SupabaseClient, slug: string): Promise<MateriItem | null> {
  const { data: materiData, error: materiError } = await supabase
    .from('materi')
    .select('*')
    .eq('slug', slug)
    .single();

  if (materiError || !materiData) {
    console.error('Error fetching materi by slug:', materiError);
    return null;
  }

  const { data: tabsData, error: tabsError } = await supabase
    .from('materi_tabs')
    .select('*')
    .eq('materi_id', materiData.id)
    .order('order_index', { ascending: true });

  if (tabsError) {
    console.error('Error fetching materi tabs:', tabsError);
  }

  return {
    ...materiData,
    tabs: tabsData || [],
  };
}
