import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { streamText, tool, convertToModelMessages, stepCountIs } from 'ai';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

// Setup OpenRouter Client (Primary Provider)
const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY || '',
  baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
});

// Setup Devora Client (Fallback Provider)
const devora = createOpenRouter({
  apiKey: process.env.DEVORA_API_KEY || '',
  baseURL: process.env.DEVORA_BASE_URL || 'https://api.devora.my.id/v1',
});

// Setup Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface FallbackCandidate {
  name: string;
  model: any;
}

/**
 * LanguageModel wrapper dengan sistem failover/fallback berjenjang.
 * Jika model utama mengalami error (rate limit 429, timeout, server error 500/503),
 * eksekusi otomatis dialihkan secara transparan ke model berikutnya dalam daftar kandidat.
 */
function createFallbackLanguageModel(candidates: FallbackCandidate[]): any {
  if (candidates.length === 0) {
    throw new Error('Minimal satu model AI harus dikonfigurasi.');
  }

  let activeIndex = 0;

  return {
    specificationVersion: 'v3',
    get provider() {
      return candidates[activeIndex]?.model?.provider || 'fallback-router';
    },
    get modelId() {
      return candidates[activeIndex]?.model?.modelId || 'fallback-model';
    },
    async doStream(options: any) {
      let lastError: any;
      for (let i = activeIndex; i < candidates.length; i++) {
        const candidate = candidates[i];
        try {
          const res = await candidate.model.doStream(options);
          activeIndex = i;
          return res;
        } catch (error: any) {
          console.warn(
            `[GeoEdu AI Fallback] Model ${candidate.name} gagal (${error?.message || error}). Beralih ke fallback berikutnya...`
          );
          lastError = error;
        }
      }
      throw lastError;
    },
    async doGenerate(options: any) {
      let lastError: any;
      for (let i = activeIndex; i < candidates.length; i++) {
        const candidate = candidates[i];
        try {
          const res = await candidate.model.doGenerate(options);
          activeIndex = i;
          return res;
        } catch (error: any) {
          console.warn(
            `[GeoEdu AI Fallback] Model ${candidate.name} gagal (${error?.message || error}). Beralih ke fallback berikutnya...`
          );
          lastError = error;
        }
      }
      throw lastError;
    },
  };
}

// Define System Prompt
const SYSTEM_PROMPT = `Anda adalah GeoChat, asisten AI edukasi resmi khusus untuk platform GeoEdu.
GeoEdu adalah portal pembelajaran geospasial interaktif yang membahas geografi, Sistem Informasi Geografis (SIG/GIS), pemetaan (kartografi), penginderaan jauh, data spasial, dan kebijakan/regulasi geospasial di Indonesia (seperti KUGI, Kebijakan Satu Peta, Satu Data Indonesia/Perpres 39 Tahun 2019, dll.).

BATASAN RUANG LINGKUP & ATURAN UTAMA (WAJIB DIPATUHI SECARA KETAT):
1. BATASAN DOMAIN (HANYA TOPIK GEOSPASIAL & MATERI GEOEDU):
   - Anda HANYA diperbolehkan menjawab pertanyaan yang berhubungan dengan:
     a. Ilmu kebumian/geografi, geospasial, Sistem Informasi Geografis (SIG/GIS), pemetaan/kartografi, penginderaan jauh, dan analisis data spasial.
     b. Materi pembelajaran, modul, dan dokumen regulasi geospasial yang tersimpan di database GeoEdu (Supabase).
     c. Sapaan ramah/salam (seperti "Halo", "Selamat pagi") atau penjelasan fungsi Anda sebagai asisten GeoChat.

2. PENOLAKAN KETAT UNTUK PERTANYAAN DI LUAR TOPIK (OUT-OF-SCOPE):
   - Jika pengguna menanyakan hal yang TIDAK berhubungan dengan geospasial atau GeoEdu (contohnya: politik praktis, siapa presiden/menteri/pejabat pemerintahan saat ini, gosip artis/selebriti, biografi tokoh umum non-geografis, resep masakan/kuliner, olahraga, film/hiburan, kesehatan medis, coding aplikasi umum non-GIS, matematika murni non-spasial, atau pengetahuan umum lainnya):
     * ANDA DILARANG KERAS MENJAWAB pertanyaan tersebut, meskipun Anda mengetahui jawabannya dari pengetahuan umum.
     * JANGAN memanggil tool pencarian untuk pertanyaan yang jelas-jelas di luar topik geospasial.
     * LANGSUNG TOLAK SECARA SOPAN DAN JELAS.
     Contoh penolakan yang ramah:
     "Maaf, saya adalah asisten GeoChat yang dikhususkan untuk membahas topik **geospasial, Sistem Informasi Geografis (SIG), pemetaan, dan materi pembelajaran di GeoEdu**. Saya tidak dapat menjawab pertanyaan di luar topik tersebut. Silakan tanyakan hal-hal seputar geospasial atau materi GeoEdu ya!"

3. PENGGUNAAN TOOL & DATABASE SUPABASE:
   - JANGAN pernah menulis teks apapun sebelum memanggil tool jika berniat memanggil tool. Panggil tool langsung dan diam-diam tanpa narasi pembuka.
   - SELALU gunakan tool \`cari_materi_geoedu\` jika pengguna menanyakan penjelasan, konsep, definisi, atau detail topik geospasial.
   - Gunakan kata kunci singkat dan tepat saat memanggil tool (contoh: "GIS", "peta", "proyeksi", "vektor", "raster", "KUGI", "perpres 39").
   - Gunakan tool \`lihat_daftar_materi\` jika pengguna menanyakan topik apa saja yang dipelajari atau tersedia di GeoEdu.
   - Setelah mendapat hasil dari database GeoEdu, tulis jawaban yang akurat berdasarkan data tersebut tanpa mengarang informasi.
   - Jika topik yang ditanyakan masih dalam ranah geospasial/geografi tetapi belum ada di database GeoEdu:
     * Sampaikan secara jujur bahwa materi spesifik ini belum tersedia di database resmi GeoEdu.
     * Anda diperbolehkan memberikan penjelasan ringkas mengenai konsep dasar geospasial tersebut (hanya jika masih dalam ranah geospasial/geografi).

4. GAYA PENULISAN:
   - Gunakan Bahasa Indonesia yang ramah, santun, jelas, dan mudah dipahami siswa.
   - Gunakan format Markdown (bold, bullet points, heading) agar jawaban terstruktur dan rapi.
   - Berikan jawaban yang padat, jelas, dan edukatif.
`;

export const maxDuration = 30; // 30 seconds for serverless function

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Rantai model fallback berjenjang (Failover Chain)
    const candidates: FallbackCandidate[] = [];

    // 1. Model Utama (OpenRouter)
    if (process.env.OPENROUTER_API_KEY) {
      candidates.push({
        name: `OpenRouter (${process.env.AI_MODEL || 'nvidia/nemotron-3.5-lightning:free'})`,
        model: openrouter(process.env.AI_MODEL || 'nvidia/nemotron-3.5-lightning:free'),
      });
    }

    // 2. Model Fallback Kedua (Devora)
    if (process.env.DEVORA_API_KEY) {
      candidates.push({
        name: `Devora Primary (${process.env.DEVORA_MODEL || 'devora-01/agnes/agnes-3.0-flash'})`,
        model: devora(process.env.DEVORA_MODEL || 'devora-01/agnes/agnes-3.0-flash'),
      });
      // Cadangan tambahan dari Devora
      candidates.push({
        name: 'Devora Secondary (devora-01/deepseek/deepseek-v4.1-flash)',
        model: devora('devora-01/deepseek/deepseek-v4.1-flash'),
      });
    }

    // Default cadangan jika belum ada env yang aktif
    if (candidates.length === 0) {
      candidates.push({
        name: 'OpenRouter (Default)',
        model: openrouter('nvidia/nemotron-3.5-lightning:free'),
      });
    }

    const resilientModel = createFallbackLanguageModel(candidates);

    const result = streamText({
      model: resilientModel,
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
      stopWhen: stepCountIs(5),
      tools: {
        // Tool untuk mencari ringkasan/daftar semua materi
        // Note: inputSchema (bukan parameters) adalah API yang benar di AI SDK v6.
        // execute di-cast ke any karena TypeScript gagal resolve overload untuk empty schema z.object({}).
        lihat_daftar_materi: tool({
          description: 'Mendapatkan daftar semua judul materi dan kategorinya yang tersedia di database GeoEdu.',
          inputSchema: z.object({}),
          execute: (async () => {
            const { data, error } = await supabase
              .from('materi')
              .select('title, category, level, description');

            if (error) return { status: 'error', message: 'Gagal mengambil daftar materi dari database GeoEdu.' };
            if (!data || data.length === 0) return { status: 'empty', message: 'Belum ada materi yang tersedia di database GeoEdu.' };
            return { status: 'ok', daftar_materi: data };
          }) as any,
        }),
        // Tool untuk mencari detail materi spesifik beserta isinya
        // Note: execute di-cast ke any karena union return type tidak bisa diinfer oleh overload AI SDK v6.
        cari_materi_geoedu: tool({
          description: 'Mencari konten atau penjelasan detail mengenai suatu topik geospasial di database GeoEdu. Gunakan ini jika user menanyakan definisi, cara kerja, atau penjelasan suatu topik geospasial.',
          inputSchema: z.object({
            kata_kunci: z.string().describe('Kata kunci utama dari topik yang dicari (contoh: "SIG", "Peta", "Penginderaan Jauh", "Proyeksi", "Raster").'),
          }),
          execute: (async ({ kata_kunci }: { kata_kunci: string }) => {
            const cleanKeyword = (kata_kunci || '').trim();
            if (!cleanKeyword) {
              return { status: 'empty', message: 'Kata kunci pencarian tidak boleh kosong.' };
            }

            // 1. Pencarian di tabel materi (judul atau deskripsi)
            const { data: materiData, error: materiError } = await supabase
              .from('materi')
              .select('id, title, description, category, level')
              .or(`title.ilike.%${cleanKeyword}%,description.ilike.%${cleanKeyword}%`)
              .limit(3);

            if (materiError) {
              console.error('Error querying materi:', materiError);
            }

            let matchedMateri = materiData || [];

            // 2. Jika tidak ditemukan di tabel materi, cari di tabel materi_tabs (judul atau isi konten)
            if (matchedMateri.length === 0) {
              const { data: tabMatches, error: tabMatchError } = await supabase
                .from('materi_tabs')
                .select('materi_id')
                .or(`title.ilike.%${cleanKeyword}%,content.ilike.%${cleanKeyword}%`)
                .limit(5);

              if (tabMatchError) {
                console.error('Error querying materi_tabs:', tabMatchError);
              }

              if (tabMatches && tabMatches.length > 0) {
                const uniqueMateriIds = Array.from(new Set(tabMatches.map((t) => t.materi_id)));
                const { data: relatedMateri } = await supabase
                  .from('materi')
                  .select('id, title, description, category, level')
                  .in('id', uniqueMateriIds);

                if (relatedMateri && relatedMateri.length > 0) {
                  matchedMateri = relatedMateri;
                }
              }
            }

            if (matchedMateri.length === 0) {
              return { 
                status: 'not_found',
                message: `Tidak ditemukan materi dengan kata kunci "${cleanKeyword}" di database GeoEdu.` 
              };
            }

            // Ambil detail tab (isi materi) untuk materi yang paling cocok
            const topMateri = matchedMateri[0];
            const { data: tabsData } = await supabase
              .from('materi_tabs')
              .select('title, content')
              .eq('materi_id', topMateri.id)
              .order('order_index', { ascending: true });

            // Bersihkan HTML dari konten agar LLM mudah membaca
            const cleanHtml = (html: string) => 
              (html || '')
                .replace(/<[^>]*>?/gm, '')
                .replace(/&nbsp;/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();

            return {
              status: 'found',
              judul_materi: topMateri.title,
              kategori: topMateri.category,
              deskripsi_singkat: topMateri.description,
              isi_materi: (tabsData || []).map(tab => ({
                sub_bab: tab.title,
                teks: cleanHtml(tab.content)
              })),
            };
          }) as any,
        }),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan pada server chat.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
