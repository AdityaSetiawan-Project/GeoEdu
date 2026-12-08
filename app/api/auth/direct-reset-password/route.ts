import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const resetSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z
    .string()
    .min(6, "Password baru minimal harus terdiri dari 6 karakter."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Data tidak valid.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY belum diatur di file .env.local. Tambahkan Secret key (sb_secret_...) atau service_role key (eyJ...) dari Supabase Dashboard lalu restart server.",
        },
        { status: 503 }
      );
    }

    if (serviceRoleKey.startsWith("sb_publishable_") || serviceRoleKey.startsWith("http")) {
      return NextResponse.json(
        {
          error:
            "Nilai SUPABASE_SERVICE_ROLE_KEY di .env.local tidak valid (terdeteksi Publishable key atau URL). Gunakan Secret key (sb_secret_...) atau Legacy service_role key (eyJ...) dari Supabase Dashboard -> Project Settings -> API Keys, lalu restart server.",
        },
        { status: 503 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const normalizedEmail = parsed.data.email.toLowerCase();
    let targetUserId: string | null = null;
    let page = 1;
    const perPage = 1000;

    while (!targetUserId) {
      const { data, error: listError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage,
      });

      if (listError) {
        return NextResponse.json(
          { error: `Gagal mencari akun: ${listError.message}` },
          { status: 500 }
        );
      }

      const matched = data.users.find(
        (u) => u.email?.toLowerCase() === normalizedEmail
      );

      if (matched) {
        targetUserId = matched.id;
        break;
      }

      if (data.users.length < perPage) {
        break;
      }
      page += 1;
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: "Akun dengan email tersebut tidak ditemukan." },
        { status: 404 }
      );
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      targetUserId,
      { password: parsed.data.password }
    );

    if (updateError) {
      return NextResponse.json(
        { error: `Gagal memperbarui password: ${updateError.message}` },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat memproses permintaan." },
      { status: 500 }
    );
  }
}
