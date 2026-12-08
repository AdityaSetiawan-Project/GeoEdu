import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { materiData } from '@/data/materi'; // Pastikan path ini sesuai dengan struktur folder Anda
import { verifyAdminAccess } from '@/lib/auth/requireAdmin';

// Sangat disarankan menggunakan SERVICE_ROLE_KEY untuk bypass RLS saat migrasi
// Jika tidak ada service_role_key, kita pakai anon key tapi pastikan RLS di-disable sementara
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await verifyAdminAccess();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    let successCount = 0;

    for (const materi of materiData) {
      // Ekstrak properti tab agar tidak ikut masuk ke tabel materi
      const { tabs, ...materiInfo } = materi;

      // 1. Insert atau Update (Upsert) data ke tabel `materi`
      const { error: materiError } = await supabase
        .from('materi')
        .upsert({
          id: materiInfo.id,
          title: materiInfo.title,
          description: materiInfo.description,
          icon: materiInfo.icon,
          category: materiInfo.category,
          level: materiInfo.level,
          slug: materiInfo.slug,
          duration: materiInfo.duration || null,
        }, { onConflict: 'id' });

      if (materiError) {
        console.error(`Error inserting materi (${materiInfo.id}):`, materiError);
        return NextResponse.json({ error: materiError.message, materi_id: materiInfo.id }, { status: 500 });
      }

      // 2. Insert atau Update (Upsert) data ke tabel `materi_tabs`
      if (tabs && tabs.length > 0) {
        const tabsData = tabs.map((tab, index) => ({
          materi_id: materiInfo.id,
          tab_id: tab.id,
          title: tab.title,
          content: tab.content,
          order_index: index,
        }));

        const { error: tabsError } = await supabase
          .from('materi_tabs')
          .upsert(tabsData, { onConflict: 'materi_id,tab_id' });

        if (tabsError) {
          console.error(`Error inserting tabs for materi (${materiInfo.id}):`, tabsError);
          return NextResponse.json({ error: tabsError.message, materi_id: materiInfo.id }, { status: 500 });
        }
      }
      
      successCount++;
    }

    return NextResponse.json({ 
      success: true, 
      message: `Migrasi selesai! Berhasil memigrasikan ${successCount} data materi beserta tab-nya.` 
    });
  } catch (error: any) {
    console.error("Migration Error:", error);
    return NextResponse.json({ error: error.message || 'Unknown error occurred' }, { status: 500 });
  }
}
