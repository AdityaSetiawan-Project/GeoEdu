import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { hasRecoverySession, storeRecoveryPayload } from '@/lib/auth/recoveryStore';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const rawNext = searchParams.get('next') ?? '/';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  let rid = searchParams.get('rid');
  if (!rid) {
    try {
      rid = new URL(next, origin).searchParams.get('rid');
    } catch {
      rid = null;
    }
  }

  const supabase = createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    // Jika dibuka dari perangkat lain (mis. HP) sehingga cookie PKCE tidak ada di perangkat ini,
    // teruskan code ke sesi laptop yang sedang menunggu berdasarkan rid.
    if (rid && hasRecoverySession(rid)) {
      const stored = storeRecoveryPayload(rid, { code });
      if (stored) {
        return NextResponse.redirect(`${origin}/reset-password/verified`);
      }
    }
  } else if (tokenHash && type) {
    if (rid && hasRecoverySession(rid)) {
      const stored = storeRecoveryPayload(rid, { tokenHash, type });
      if (stored) {
        return NextResponse.redirect(`${origin}/reset-password/verified`);
      }
    }

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  if (next.startsWith('/reset-password') || type === 'recovery') {
    const errorMessage = encodeURIComponent(
      'Tautan reset password tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.'
    );
    return NextResponse.redirect(`${origin}/forgot-password?error=${errorMessage}`);
  }

  // Return the user to login with an error message
  return NextResponse.redirect(`${origin}/login?error=Could not authenticate user`);
}
