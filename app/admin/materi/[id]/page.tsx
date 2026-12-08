import { requireAdmin } from '@/lib/auth/requireAdmin';
import { notFound } from 'next/navigation';
import EditForm from './EditForm';
import Link from 'next/link';

export const revalidate = 0;

export default async function EditMateriPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin(`/admin/materi/${params.id}`);

  // 1. Ambil data materi utama
  const { data: materi, error: materiError } = await supabase
    .from('materi')
    .select('*')
    .eq('id', params.id)
    .single();

  if (materiError || !materi) {
    notFound();
  }

  // 2. Ambil data tabs materi ini
  const { data: tabs, error: tabsError } = await supabase
    .from('materi_tabs')
    .select('*')
    .eq('materi_id', params.id)
    .order('order_index', { ascending: true });

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/admin/materi"
          className="bg-surface-container-low hover:bg-surface-variant text-on-surface-variant p-2 rounded-xl transition-colors flex items-center justify-center border border-surface-variant"
        >
          <span className="material-symbols-outlined">Kembali</span>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-primary">Edit Materi: {materi.title}</h1>
          <p className="text-on-surface-variant">Ubah informasi dan konten materi ini secara langsung.</p>
        </div>
      </div>

      <EditForm materi={materi} tabs={tabs || []} />
    </div>
  );
}
