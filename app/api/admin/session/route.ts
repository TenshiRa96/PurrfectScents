import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  createAdminSessionToken,
  getAdminCookieDescriptor,
  hasAdminSession,
  matchesAdminPassphrase
} from "@/core/admin-auth";

export async function GET() {
  return NextResponse.json({
    authenticated: await hasAdminSession()
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { passphrase?: string } | null;
  const passphrase = body?.passphrase?.trim() ?? "";

  if (!passphrase || !matchesAdminPassphrase(passphrase)) {
    return NextResponse.json(
      { error: "Parola atelierului nu este corecta." },
      { status: 401 }
    );
  }

  const cookieStore = await cookies();
  const descriptor = getAdminCookieDescriptor(createAdminSessionToken());
  cookieStore.set(descriptor.name, descriptor.value, descriptor.options);

  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("purrfect-admin");

  return NextResponse.json({ authenticated: false });
}
