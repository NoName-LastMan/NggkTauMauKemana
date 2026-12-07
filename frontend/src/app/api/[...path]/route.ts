import { NextRequest, NextResponse } from "next/server";
import { resolveApiBaseUrl } from "@/lib/api-client";
import { signSessionToken } from "@/lib/auth/token";
import {
  authenticateShowcaseAccount,
  buildShowcaseMe,
  registerShowcaseAccount,
  resolveShowcaseEndpoint,
} from "@/lib/showcase-fallback";

const COOKIE_NAME = "plp_token";
const MAX_PROXY_BODY_BYTES = 4 * 1024 * 1024; // 4 MB limit for upload/JSON payloads

function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (req.headers.get("host") || req.nextUrl.host || "").toLowerCase();
    return Boolean(requestHost) && originHost === requestHost;
  } catch {
    return false;
  }
}

async function handleApiProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path: rawSegments } = await context.params;
  const segments = rawSegments[0] === "v1" ? rawSegments.slice(1) : rawSegments;
  const subPath = `/${segments.join("/")}`;
  const query = req.nextUrl.search || "";
  const upstreamUrl = `${resolveApiBaseUrl()}${subPath}${query}`;

  const method = req.method.toUpperCase();
  const isMutating = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";

  if (isMutating && !isAllowedOrigin(req)) {
    return NextResponse.json(
      { success: false, error: { message: "Asal permintaan tidak diizinkan." } },
      { status: 403 }
    );
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_PROXY_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: { message: "Ukuran data melebihi batas maksimum 4 MB." } },
      { status: 413 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  const rawBody =
    method === "GET" || method === "HEAD" ? undefined : await req.arrayBuffer();

  if (rawBody && rawBody.byteLength > MAX_PROXY_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: { message: "Ukuran data melebihi batas maksimum 4 MB." } },
      { status: 413 }
    );
  }

  const forwardHeaders = new Headers();
  if (contentType) forwardHeaders.set("content-type", contentType);
  const cookieHeader = req.headers.get("cookie");
  if (cookieHeader) forwardHeaders.set("cookie", cookieHeader);
  const authHeader = req.headers.get("authorization");
  if (authHeader) forwardHeaders.set("authorization", authHeader);

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method,
      headers: forwardHeaders,
      body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    const responseBody = await upstreamRes.arrayBuffer();
    const res = new NextResponse(responseBody, {
      status: upstreamRes.status,
      headers: {
        "content-type": upstreamRes.headers.get("content-type") || "application/json",
      },
    });

    const setCookies =
      typeof upstreamRes.headers.getSetCookie === "function"
        ? upstreamRes.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      res.headers.append("set-cookie", cookie);
    }

    return res;
  } catch {
    if (process.env.DISABLE_OFFLINE_SHOWCASE === "true") {
      return NextResponse.json(
        { success: false, error: { message: "Server backend sedang tidak dapat dihubungi." } },
        { status: 503 }
      );
    }

    // Live Go backend unreachable: serve offline showcase fallback
    let jsonBody: Record<string, unknown> | null = null;
    if (rawBody && rawBody.byteLength > 0 && contentType.includes("application/json")) {
      try {
        jsonBody = JSON.parse(Buffer.from(rawBody).toString("utf8")) as Record<string, unknown>;
      } catch {
        jsonBody = null;
      }
    }

    if (method === "POST" && subPath === "/auth/logout") {
      const res = NextResponse.json({ success: true, data: { loggedOut: true } });
      res.cookies.delete(COOKIE_NAME);
      res.cookies.delete("plp_session");
      return res;
    }

    if (method === "POST" && subPath === "/auth/login") {
      const email = String(jsonBody?.email || "");
      const password = String(jsonBody?.password || "");
      const acc = authenticateShowcaseAccount(email, password);
      if (!acc) {
        return NextResponse.json(
          { success: false, error: { message: "Email atau kata sandi tidak sesuai." } },
          { status: 401 }
        );
      }

      const token = signSessionToken({
        userId: acc.id,
        peran: acc.peran,
        nama: acc.nama,
        email: acc.email,
      });

      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error: { message: "SESSION_SECRET belum dikonfigurasi pada server." },
          },
          { status: 503 }
        );
      }

      const res = NextResponse.json({
        success: true,
        data: {
          token,
          user: buildShowcaseMe(acc.email),
        },
      });
      res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.COOKIE_SECURE === "true",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    if (method === "POST" && subPath === "/auth/register") {
      const reg = registerShowcaseAccount(jsonBody || {});
      if ("error" in reg) {
        return NextResponse.json(
          { success: false, error: { message: reg.error } },
          { status: reg.status }
        );
      }

      const token = signSessionToken({
        userId: reg.account.id,
        peran: reg.account.peran,
        nama: reg.account.nama,
        email: reg.account.email,
      });

      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error: { message: "SESSION_SECRET belum dikonfigurasi pada server." },
          },
          { status: 503 }
        );
      }

      const res = NextResponse.json(
        {
          success: true,
          message: "Pendaftaran berhasil. Akun sedang menunggu verifikasi kurator.",
          data: {
            token,
            user: reg.me,
          },
        },
        { status: 201 }
      );
      res.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.COOKIE_SECURE === "true",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    const token =
      req.cookies.get(COOKIE_NAME)?.value ||
      req.cookies.get("plp_session")?.value ||
      authHeader?.replace(/^Bearer\s+/i, "") ||
      undefined;

    const fallback = resolveShowcaseEndpoint(method, `${subPath}${query}`, jsonBody, token);
    if (fallback) {
      if (fallback.status >= 400) {
        return NextResponse.json(
          { success: false, error: { message: fallback.error || "Permintaan gagal." } },
          { status: fallback.status }
        );
      }
      return NextResponse.json(
        { success: true, message: fallback.message, data: fallback.data },
        { status: fallback.status }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: { message: "Server backend belum aktif untuk aksi ini." },
      },
      { status: 503 }
    );
  }
}

export const GET = handleApiProxy;
export const POST = handleApiProxy;
export const PUT = handleApiProxy;
export const PATCH = handleApiProxy;
export const DELETE = handleApiProxy;

