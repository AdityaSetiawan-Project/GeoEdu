import { NextResponse } from "next/server";
import os from "os";
import {
  createRecoverySession,
  consumeRecoveryPayload,
} from "@/lib/auth/recoveryStore";

function getLanIpv4Address(): string | null {
  const interfaces = os.networkInterfaces();
  const candidates: string[] = [];

  for (const [name, addrs] of Object.entries(interfaces)) {
    if (!addrs) continue;
    const lowerName = name.toLowerCase();
    // Hindari adapter virtual (VirtualBox, VMware, WSL, Docker) jika ada Wi-Fi/Ethernet nyata
    const isVirtual =
      lowerName.includes("virtual") ||
      lowerName.includes("vmware") ||
      lowerName.includes("vbox") ||
      lowerName.includes("wsl") ||
      lowerName.includes("docker") ||
      lowerName.includes("vethernet");

    for (const addr of addrs) {
      if (
        addr.family === "IPv4" &&
        !addr.internal &&
        !addr.address.startsWith("169.254.")
      ) {
        if (!isVirtual) {
          // Prioritaskan Wi-Fi/LAN utama
          if (lowerName.includes("wi-fi") || lowerName.includes("wifi") || lowerName.includes("wlan")) {
            return addr.address;
          }
          candidates.unshift(addr.address);
        } else {
          candidates.push(addr.address);
        }
      }
    }
  }

  return candidates[0] ?? null;
}

export async function POST(request: Request) {
  const rid = crypto.randomUUID();
  createRecoverySession(rid);

  const reqUrl = new URL(request.url);
  const port = reqUrl.port || "3000";
  const envAppUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  const lanIp = getLanIpv4Address();
  const lanOrigin = lanIp ? `http://${lanIp}:${port}` : null;

  return NextResponse.json({
    rid,
    lanOrigin: envAppUrl || lanOrigin,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rid = searchParams.get("rid");

  if (!rid) {
    return NextResponse.json({ status: "expired" }, { status: 400 });
  }

  const result = consumeRecoveryPayload(rid);
  return NextResponse.json(result);
}
