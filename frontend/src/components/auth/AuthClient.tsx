"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  Storefront,
  Palette,
  ShieldCheck,
  WarningCircle,
  Lightning,
} from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { clientApiFetch } from "@/lib/client-api";
import { cn } from "@/lib/cn";

interface AuthOption {
  id: string;
  nama: string;
  untuk?: string;
}

interface AuthClientProps {
  initialMode: "masuk" | "daftar";
  categories: AuthOption[];
  locations: AuthOption[];
}

interface LoginResponseData {
  token: string;
  user: {
    id: string;
    nama: string;
    email: string;
    peran: "UMKM" | "KREATOR" | "ADMIN";
    umkm?: { statusVerifikasi?: string } | null;
    kreator?: { statusVerifikasi?: string } | null;
  };
}

const DEMO_ACCOUNTS = [
  {
    label: "Pak Andi (Pemilik UMKM)",
    email: "andi@kopisenja.id",
    icon: Storefront,
    hint: "Kelola katalog kopi, cari fotografer, bandingkan pemasok & hitung stok",
  },
  {
    label: "Mbak Rina (Kreator Lokal)",
    email: "rina@studiokarsa.id",
    icon: Palette,
    hint: "Portofolio foto produk & permintaan kerja sama UMKM",
  },
  {
    label: "Ibu Ratna (Kurator Admin)",
    email: "admin@pasarlokal.id",
    icon: ShieldCheck,
    hint: "Verifikasi usaha baru, kurasi produk & data wilayah",
  },
];

export function AuthClient({ initialMode, categories, locations }: AuthClientProps) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [mode, setMode] = React.useState<"masuk" | "daftar">(initialMode);

  // Login states
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [loginErrors, setLoginErrors] = React.useState<{ email?: string; password?: string }>({});

  // Register states
  const [peran, setPeran] = React.useState<"UMKM" | "KREATOR">("UMKM");
  const [nama, setNama] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [namaUsahaAtauStudio, setNamaUsahaAtauStudio] = React.useState("");
  const [kategori, setKategori] = React.useState("");
  const [area, setArea] = React.useState(locations[0]?.id ?? "");
  const [kontak, setKontak] = React.useState("");
  const [regErrors, setRegErrors] = React.useState<Record<string, string>>({});

  const [submitting, setSubmitting] = React.useState(false);
  const [quickBusyEmail, setQuickBusyEmail] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const filteredCategories = React.useMemo(
    () => categories.filter((c) => !c.untuk || c.untuk === peran),
    [categories, peran]
  );

  const activeKategori = React.useMemo(() => {
    if (filteredCategories.some((c) => c.id === kategori)) return kategori;
    return filteredCategories[0]?.id ?? "";
  }, [filteredCategories, kategori]);

  function validateLoginField(field: "email" | "password", val: string) {
    setLoginErrors((prev) => {
      const next = { ...prev };
      if (field === "email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
          next.email = "Format email belum valid, contoh: andi@kopisenja.id.";
        } else {
          delete next.email;
        }
      }
      if (field === "password") {
        if (!val.trim()) next.password = "Kata sandi wajib diisi.";
        else delete next.password;
      }
      return next;
    });
  }

  function resolveDestination(user: LoginResponseData["user"] | undefined) {
    if (user?.peran === "ADMIN") return "/admin";
    if (user?.peran === "UMKM") {
      return user.umkm?.statusVerifikasi === "TERVERIFIKASI" ? "/umkm" : "/menunggu-verifikasi";
    }
    if (user?.peran === "KREATOR") {
      return user.kreator?.statusVerifikasi === "TERVERIFIKASI" ? "/kreator" : "/menunggu-verifikasi";
    }
    return "/";
  }

  async function executeLogin(targetEmail: string, targetPassword: string) {
    setServerError(null);
    const { data } = await clientApiFetch<LoginResponseData>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      },
      "Email atau kata sandi tidak sesuai."
    );
    router.push(resolveDestination(data?.user));
    router.refresh();
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    validateLoginField("email", loginEmail);
    validateLoginField("password", loginPassword);
    if (!loginEmail.trim() || !loginPassword.trim()) return;

    setSubmitting(true);
    try {
      await executeLogin(loginEmail, loginPassword);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Koneksi gagal. Periksa jaringan lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleInstantDemoLogin(demoEmail: string) {
    setMode("masuk");
    setLoginEmail(demoEmail);
    setLoginPassword("LokalPintar2026!");
    setLoginErrors({});
    setQuickBusyEmail(demoEmail);
    try {
      await executeLogin(demoEmail, "LokalPintar2026!");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Gagal masuk menggunakan akun demo.");
    } finally {
      setQuickBusyEmail(null);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const errors: Record<string, string> = {};
    if (nama.trim().length < 3) errors.nama = "Nama lengkap minimal 3 huruf.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Format email belum valid.";
    }
    if (password.length < 8) errors.password = "Kata sandi minimal 8 karakter.";
    if (namaUsahaAtauStudio.trim().length < 3) {
      errors.namaUsahaAtauStudio =
        peran === "UMKM" ? "Nama usaha minimal 3 huruf." : "Nama studio atau profil minimal 3 huruf.";
    }
    if (kontak.trim().length < 9) errors.kontak = "Nomor WhatsApp atau HP minimal 9 digit.";
    setRegErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await clientApiFetch(
        "/api/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            nama,
            email,
            password,
            peran,
            namaUsahaAtauStudio,
            kategori: activeKategori,
            area,
            kontak,
          }),
        },
        "Pendaftaran gagal disimpan."
      );
      router.push("/menunggu-verifikasi");
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Koneksi gagal saat mendaftar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left: Editorial Context & 1-Click Judge Role Switcher */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="surface-elevated overflow-hidden">
          <div className="relative aspect-[16/10] bg-[var(--color-paper-2)]">
            <Image
              src={mode === "masuk" ? "/images/creator-studio-session.jpg" : "/images/umkm-kriya-fashion.jpg"}
              alt="Suasana kerja pelaku UMKM dan kreator lokal Pasar Lokal Pintar"
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-5 space-y-2 border-t border-[var(--color-rule)]">
            <p className="caption-4 text-[var(--color-accent)]">Ruang kerja terpisah peran</p>
            <p className="font-editorial text-2xl leading-snug text-[var(--color-ink)]">
              &ldquo;Etalase jujur, seleksi kreator objektif, dan kendali penuh di tangan pemilik
              usaha.&rdquo;
            </p>
          </div>
        </div>

        <div className="surface-card p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="title-2 text-[var(--color-ink)]">Coba Langsung Akun Demo</h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
              <Lightning size={13} weight="fill" aria-hidden="true" />
              <span>Sekali Klik</span>
            </span>
          </div>
          <p className="caption-2">
            Pilih peran untuk langsung masuk ke ruang kerja demo (sandi{" "}
            <code className="font-mono text-[var(--color-ink)]">LokalPintar2026!</code>).
          </p>
          <div className="flex flex-col gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              const isBusy = quickBusyEmail === acc.email;
              return (
                <div
                  key={acc.email}
                  className="p-3 rounded-[9px] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMode("masuk");
                      setLoginEmail(acc.email);
                      setLoginPassword("LokalPintar2026!");
                      setLoginErrors({});
                      setServerError(null);
                    }}
                    className="flex items-start gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <Icon
                      size={20}
                      weight="regular"
                      aria-hidden="true"
                      className="text-[var(--color-accent)] shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="body-4 text-[var(--color-ink)] truncate">{acc.label}</p>
                      <p className="caption-4 truncate">{acc.hint}</p>
                    </div>
                  </button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={isBusy}
                    disabled={Boolean(quickBusyEmail) || submitting}
                    onClick={() => handleInstantDemoLogin(acc.email)}
                    className="shrink-0"
                  >
                    {isBusy ? "Masuk..." : "Masuk"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Auth Card with Animated Mode Switcher */}
      <div className="lg:col-span-7 surface-elevated p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-1.5 p-1 rounded-[10px] bg-[var(--color-paper-2)] border border-[var(--color-rule)] w-fit">
          {(["masuk", "daftar"] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setServerError(null);
                }}
                className={cn(
                  "relative min-h-[42px] px-5 rounded-[8px] body-4 cursor-pointer transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                  active ? "text-[var(--color-accent-ink)]" : "text-[var(--color-ink-2)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={reduced ? undefined : "auth-tab-pill"}
                    transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-[8px] bg-[var(--color-accent)]"
                  />
                )}
                <span className="relative z-10">
                  {tab === "masuk" ? "Masuk Akun" : "Daftar Baru"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <h1 className="heading-2 text-[var(--color-ink)]">
            {mode === "masuk"
              ? "Masuk ke Pasar Lokal Pintar"
              : "Daftarkan UMKM atau Profil Kreator"}
          </h1>
          <p className="body-6 text-[var(--color-ink-2)]">
            {mode === "masuk"
              ? "Akses ruang kerja sesuai peran untuk mengelola etalase, portofolio, atau keputusan SAW."
              : "Akun baru ditinjau kurator terlebih dahulu sebelum tampil publik agar ekosistem terpercaya."}
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="p-4 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] flex items-start gap-2.5 text-[var(--color-error)] body-5"
          >
            <WarningCircle size={18} weight="regular" aria-hidden="true" className="shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {mode === "masuk" ? (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <Field id="login-email" label="Alamat email" required error={loginErrors.email}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onBlur={(e) => validateLoginField("email", e.target.value)}
                  placeholder="nama@usaha.id"
                  className="input-field"
                />
              )}
            </Field>

            <Field id="login-password" label="Kata sandi" required error={loginErrors.password}>
              {(props) => (
                <input
                  {...props}
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  onBlur={(e) => validateLoginField("password", e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="input-field"
                />
              )}
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              {submitting ? "Memeriksa akun..." : "Masuk ke Ruang Kerja"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="body-5 text-[var(--color-ink)]">Pilih Peran Pendaftaran</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    { value: "UMKM", title: "Pemilik UMKM", desc: "Kelola etalase, pilih kreator & supplier SAW" },
                    { value: "KREATOR", title: "Kreator Lokal", desc: "Tampilkan portofolio & terima permintaan jasa" },
                  ] as const
                ).map((item) => {
                  const selected = peran === item.value;
                  return (
                    <label
                      key={item.value}
                      className={cn(
                        "p-3.5 rounded-[8px] border cursor-pointer transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)] flex flex-col gap-0.5",
                        selected
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper)] hover:bg-[var(--color-paper-2)]"
                      )}
                    >
                      <input
                        type="radio"
                        name="peran"
                        value={item.value}
                        checked={selected}
                        onChange={() => setPeran(item.value)}
                        className="sr-only"
                      />
                      <span className="body-4 text-[var(--color-ink)]">{item.title}</span>
                      <span className="caption-4">{item.desc}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="reg-nama" label="Nama pemilik atau kreator" required error={regErrors.nama}>
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    autoComplete="name"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Andi Prasetyo"
                    className="input-field"
                  />
                )}
              </Field>

              <Field
                id="reg-usaha"
                label={peran === "UMKM" ? "Nama usaha UMKM" : "Nama studio atau jasa"}
                required
                error={regErrors.namaUsahaAtauStudio}
              >
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={namaUsahaAtauStudio}
                    onChange={(e) => setNamaUsahaAtauStudio(e.target.value)}
                    placeholder={peran === "UMKM" ? "Contoh: Kedai Kopi Senja" : "Contoh: Studio Karsa"}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="reg-email" label="Alamat email" required error={regErrors.email}>
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@usaha.id"
                    className="input-field"
                  />
                )}
              </Field>

              <Field id="reg-kontak" label="Nomor WhatsApp aktif" required error={regErrors.kontak}>
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    inputMode="tel"
                    value={kontak}
                    onChange={(e) => setKontak(e.target.value)}
                    placeholder="081234567890"
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="reg-kategori" label="Kategori utama" required>
                {(props) => (
                  <select
                    {...props}
                    value={activeKategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="input-field"
                  >
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              <Field id="reg-area" label="Wilayah kecamatan" required>
                {(props) => (
                  <select
                    {...props}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="input-field"
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>

            <Field
              id="reg-password"
              label="Buat kata sandi"
              required
              helperText="Minimal 8 karakter."
              error={regErrors.password}
            >
              {(props) => (
                <input
                  {...props}
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="input-field"
                />
              )}
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              {submitting ? "Menyimpan pendaftaran..." : "Kirim Pendaftaran untuk Verifikasi"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
