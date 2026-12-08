'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { verifyAdminAccess } from '@/lib/auth/requireAdmin';

/**
 * Upload file referensi ke Supabase Storage bucket "referensi"
 */
export async function uploadReferensi(formData: FormData) {
  // 1. Verifikasi Admin
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  // 2. Ambil file dan data form
  const file = formData.get('file') as File;
  const customFileName = (formData.get('customFileName') as string)?.trim();

  if (!file || file.size === 0) {
    return { error: 'File tidak boleh kosong' };
  }

  // Gunakan nama custom jika diisi, atau nama file asli
  const finalFileName = customFileName || file.name;

  try {
    // 3. Upload ke Supabase Storage bucket "referensi"
    const { error: uploadError } = await supabase.storage
      .from('referensi')
      .upload(finalFileName, file, {
        cacheControl: '3600',
        upsert: false, // Gagal jika file sudah ada dengan nama yang sama
      });

    if (uploadError) {
      if (uploadError.message.includes('already exists') || uploadError.message.includes('Duplicate')) {
        return { error: `File dengan nama "${finalFileName}" sudah ada. Gunakan nama yang berbeda atau aktifkan overwrite.` };
      }
      throw uploadError;
    }

    revalidatePath('/referensi');
    revalidatePath('/admin/referensi');
  } catch (error: any) {
    console.error('Error uploading referensi:', error);
    return { error: error.message };
  }

  redirect('/admin/referensi?success=File referensi berhasil diunggah');
}

/**
 * Upload dengan overwrite (replace) jika file sudah ada
 */
export async function uploadReferensiOverwrite(formData: FormData) {
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  const file = formData.get('file') as File;
  const customFileName = (formData.get('customFileName') as string)?.trim();

  if (!file || file.size === 0) {
    return { error: 'File tidak boleh kosong' };
  }

  const finalFileName = customFileName || file.name;

  try {
    const { error: uploadError } = await supabase.storage
      .from('referensi')
      .upload(finalFileName, file, {
        cacheControl: '3600',
        upsert: true, // Overwrite jika sudah ada
      });

    if (uploadError) throw uploadError;

    revalidatePath('/referensi');
    revalidatePath('/admin/referensi');
  } catch (error: any) {
    console.error('Error uploading referensi (overwrite):', error);
    return { error: error.message };
  }

  redirect('/admin/referensi?success=File referensi berhasil diperbarui');
}

/**
 * Hapus file referensi dari Supabase Storage
 */
export async function deleteReferensi(fileName: string) {
  const { supabase, error: authError } = await verifyAdminAccess();
  if (authError) return { error: authError };

  try {
    const { error } = await supabase.storage
      .from('referensi')
      .remove([fileName]);

    if (error) throw error;

    revalidatePath('/referensi');
    revalidatePath('/admin/referensi');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting referensi:', error);
    return { error: error.message };
  }
}
