import "server-only";

import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const ADMIN_COOKIE_NAME = "purrfect-admin";
const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12;
const DEFAULT_ADMIN_PASSPHRASE = "purrfect-atelier";
const DEFAULT_ADMIN_SESSION_SECRET = "change-this-admin-session-secret";

function readAdminEnv(name: "ADMIN_PASSPHRASE" | "ADMIN_SESSION_SECRET", fallback: string) {
  const value = process.env[name]?.trim();

  if (value) {
    return value;
  }

  if (process.env.NODE_ENV !== "production") {
    return fallback;
  }

  throw new Error(`${name} must be configured in production.`);
}

function getAdminPassphrase() {
  return readAdminEnv("ADMIN_PASSPHRASE", DEFAULT_ADMIN_PASSPHRASE);
}

function getAdminSessionSecret() {
  return readAdminEnv("ADMIN_SESSION_SECRET", DEFAULT_ADMIN_SESSION_SECRET);
}

function sign(value: string) {
  return createHmac("sha256", getAdminSessionSecret()).update(value).digest("hex");
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function matchesAdminPassphrase(passphrase: string) {
  return safeCompare(passphrase, getAdminPassphrase());
}

export function createAdminSessionToken() {
  const expiresAt = String(Date.now() + ADMIN_SESSION_MAX_AGE * 1000);
  return `${expiresAt}.${sign(expiresAt)}`;
}

export function isValidAdminSession(token?: string) {
  if (!token) {
    return false;
  }

  const [expiresAt, signature] = token.split(".");

  if (!expiresAt || !signature) {
    return false;
  }

  if (Number(expiresAt) <= Date.now()) {
    return false;
  }

  return safeCompare(signature, sign(expiresAt));
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return isValidAdminSession(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}

export function getAdminCookieDescriptor(value: string) {
  return {
    name: ADMIN_COOKIE_NAME,
    value,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE
    }
  };
}
