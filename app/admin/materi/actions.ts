'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifyAdminAccess } from '@/lib/auth/requireAdmin';

export async function updateMateri(id: string, formData: FormData) {
  // 1. Verifikasi Admin
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  // 2. Kumpulkan data dari form
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const category = formData.get('category') as string;
  const level = formData.get('level') as string;
  const icon = formData.get('icon') as string;
  const slug = formData.get('slug') as string;
  
  // Tabs data dalam format JSON string dari hidden input
  const tabsJson = formData.get('tabs_data') as string;

  try {
    // 3. Update tabel materi utama
    const { error: updateError } = await supabase
      .from('materi')
      .update({
        title,
        description,
        category,
        level,
        icon,
        slug
      })
      .eq('id', id);

    if (updateError) throw updateError;

    // 4. Update tabel materi_tabs jika ada perubahan tab
    if (tabsJson) {
      const tabs = JSON.parse(tabsJson);
      const incomingTabIds = tabs.map((t: any) => t.tab_id);
      
      // Hapus semua tab lama
      const { error: deleteError } = await supabase
        .from('materi_tabs')
        .delete()
        .eq('materi_id', id);
        
      if (deleteError) {
        throw new Error(`Gagal menghapus tab lama: ${deleteError.message}`);
      }
      
      // Insert ulang semua tab dengan urutan baru
      if (tabs.length > 0) {
        const tabsToInsert = tabs.map((tab: any, index: number) => ({
          materi_id: id,
          tab_id: tab.tab_id,
          title: tab.title,
          content: tab.content,
          order_index: index
        }));

        const { error: insertError } = await supabase
          .from('materi_tabs')
          .insert(tabsToInsert);

        if (insertError) throw insertError;
      }
    }

    // 5. Revalidate cache halaman publik agar langsung berubah
    revalidatePath(`/materi/${slug}`);
    revalidatePath(`/materi`);
    revalidatePath(`/admin/materi`);
    
  } catch (error: any) {
    console.error("Error updating materi:", error);
    return { error: error.message };
  }

  // 6. Redirect kembali ke list
  redirect('/admin/materi?success=Materi berhasil diperbarui');
}

export async function createMateri(formData: FormData) {
  // 1. Verifikasi Admin
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  const id = formData.get('id') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const category = formData.get('category') as string;
  const level = formData.get('level') as string;
  const icon = formData.get('icon') as string;
  const slug = formData.get('slug') as string;

  try {
    const { error: insertError } = await supabase
      .from('materi')
      .insert({
        id,
        title,
        description,
        category,
        level,
        icon,
        slug
      });

    if (insertError) throw insertError;
    
    // Add one default tab
    await supabase.from('materi_tabs').insert({
      materi_id: id,
      tab_id: 'pengantar',
      title: 'Pengantar',
      content: '<h2 class="text-2xl font-bold mb-4 text-primary">Pengantar</h2><p>Materi baru...</p>',
      order_index: 0
    });

    revalidatePath(`/materi`);
    revalidatePath(`/admin/materi`);
    
  } catch (error: any) {
    console.error("Error creating materi:", error);
    return { error: error.message };
  }

  redirect('/admin/materi?success=Materi berhasil ditambahkan');
}

export async function deleteMateri(id: string) {
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  try {
    const { data, error } = await supabase
      .from('materi')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) throw error;
    if (!data || data.length === 0) {
      return {
        error: 'Materi tidak terhapus. Pastikan policy RLS DELETE untuk tabel materi sudah aktif.',
      };
    }

    revalidatePath(`/materi`);
    revalidatePath(`/admin/materi`);
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting materi:", error);
    return { error: error.message };
  }
}

