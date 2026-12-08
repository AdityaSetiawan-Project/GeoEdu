"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Menu, X, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAdmin } = useUserRole();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Materi", href: "/materi" },
    { name: "Game", href: "/game" },
    { name: "Kuis", href: "/kuis" },
    { name: "GeoChat", href: "/geochat" },
    { name: "Referensi", href: "/referensi" },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-header bg-primary/80 border-b border-primary-container">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="p-1.5 rounded-lg bg-secondary/20 text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                <Globe className="h-6 w-6" />
              </div>
              <span className="font-heading font-bold text-xl text-white tracking-tight">GeoEdu</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center ml-10 space-x-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive
                      ? "text-secondary-fixed bg-primary-container"
                      : "text-primary-fixed-dim hover:text-white hover:bg-primary-container/50"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Admin Session Controls Desktop (hanya tampil saat admin login) */}
          <div className="hidden md:block">
            {user && isAdmin ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/admin/materi"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-secondary-fixed bg-primary-container hover:bg-secondary hover:text-white rounded-full transition-colors border border-secondary/30"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Dashboard Admin
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-bold text-error bg-error/10 hover:bg-error hover:text-white rounded-full transition-colors shadow-sm"
                >
                  Keluar
                </button>
              </div>
            ) : user ? (
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-bold text-error bg-error/10 hover:bg-error hover:text-white rounded-full transition-colors shadow-sm"
              >
                Keluar
              </button>
            ) : null}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-primary-fixed-dim hover:text-white hover:bg-primary-container focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-primary shadow-xl border-b border-primary-container">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${isActive
                      ? "text-secondary-fixed bg-primary-container"
                      : "text-primary-fixed-dim hover:text-white hover:bg-primary-container/50"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {user && (
              <div className="pt-2">
                <div className="flex flex-col gap-2 mt-2 border-t border-primary-container/50 pt-3">
                  {isAdmin && (
                    <Link
                      href="/admin/materi"
                      onClick={() => setIsOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold text-secondary-fixed bg-primary-container hover:bg-secondary hover:text-white rounded-full transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Dashboard Admin
                    </Link>
                  )}
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="w-full px-5 py-2 text-sm font-bold text-error bg-error/10 hover:bg-error hover:text-white rounded-full transition-colors"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
