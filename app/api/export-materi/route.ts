import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Khusus route ini kita gunakan admin client agar tidak perlu RLS jika dibutuhkan
// Tapi bisa juga menggunakan anon client jika data materi bersifat publik
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function GET() {
  try {
    // 1. Ambil semua materi
    const { data: materiList, error: materiError } = await supabase
      .from('materi')
      .select('*');

    if (materiError) throw materiError;

    // 2. Ambil semua tabs (konten detail)
    const { data: tabsList, error: tabsError } = await supabase
      .from('materi_tabs')
      .select('*')
      .order('order_index', { ascending: true });

    if (tabsError) throw tabsError;

    // 3. Format menjadi teks biasa (Plain Text)
    let outputText = "DOKUMEN MATERI GEOEDU\n\n";

    for (const materi of materiList) {
      outputText += `=== MATERI: ${materi.title.toUpperCase()} ===\n`;
      outputText += `Kategori: ${materi.category}\n`;
      outputText += `Level: ${materi.level}\n`;
      outputText += `Deskripsi: ${materi.description}\n\n`;

      // Cari tab yang sesuai
      const relatedTabs = tabsList.filter(tab => tab.materi_id === materi.id);
      
      if (relatedTabs.length > 0) {
        for (const tab of relatedTabs) {
          outputText += `--- Sub-Materi: ${tab.title} ---\n`;
          // Menghapus tag HTML dasar agar lebih mudah dibaca AI (opsional tapi disarankan)
          let cleanContent = tab.content
            .replace(/<[^>]*>?/gm, '') // Hapus tag HTML
            .replace(/&nbsp;/g, ' ')
            .trim();
          outputText += `${cleanContent}\n\n`;
        }
      } else {
        outputText += `(Belum ada konten detail untuk materi ini)\n\n`;
      }
      
      outputText += `\n`; // Spasi antar materi
    }

    return new NextResponse(outputText, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': 'attachment; filename="materi-geoedu-flowise.txt"'
      },
    });

  } catch (error) {
    console.error('Error exporting materi:', error);
    return NextResponse.json({ error: 'Gagal mengekspor materi' }, { status: 500 });
  }
}
