'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, FolderOpen, ArrowLeft, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const navItems = [
  {
    href: '/admin/materi',
    label: 'Kelola Materi',
    icon: BookOpen,
    match: '/admin/materi',
  },
  {
    href: '/admin/referensi',
    label: 'Kelola Referensi',
    icon: FolderOpen,
    match: '/admin/referensi',
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col md:flex-row">
      {/* Sidebar Admin */}
      <aside className="w-full md:w-64 bg-surface-container-low border-b md:border-r border-surface-variant flex flex-col">
        <div className="p-6 border-b border-surface-variant">
          <Link href="/" className="text-xl font-bold text-primary">
            GeoEdu<span className="text-secondary">.Admin</span>
          </Link>
          <p className="text-xs text-on-surface-variant mt-1">Panel Manajemen Konten</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map(({ href, label, icon: Icon, match }) => {
            const isActive = pathname.startsWith(match);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}

          <div className="pt-2 border-t border-surface-variant mt-2 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-lowest transition-colors border border-transparent"
            >
              <ArrowLeft className="w-4 h-4 flex-shrink-0" />
              Kembali ke Web Utama
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-error hover:bg-error/10 transition-colors border border-transparent font-medium text-left"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              Keluar Admin
            </button>
          </div>
        </nav>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
