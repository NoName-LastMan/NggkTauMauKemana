"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  Compass,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Lightning,
  LockKey,
  MapPin,
  Palette,
  ShieldCheck,
  Storefront,
  Tag,
  User,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { HaloSubmitButton } from "@/components/ui/MotionPrimitives";
import { clientApiFetch } from "@/lib/client-api";
import { cn } from "@/lib/cn";

interface AuthOption {
  id: string;
  nama: string;
  untuk?: string;
}

interface AuthClientProps {
  initialMode: "masuk" | "daftar";
  initialPeran?: "UMKM" | "KREATOR";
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

const DEMO_ROLES = [
  {
    key: "UMKM" as const,
    shortLabel: "UMKM",
    roleBadge: "Kokpit Pemilik Usaha",
    person: "Pak Andi (Kedai Kopi & Roti Senja)",
    email: "andi@kopisenja.id",
    icon: Storefront,
    photo: "/images/hero-umkm-kopi.jpg",
    kpiPrimaryLabel: "Kunjungan QR & Etalase",
    kpiPrimaryValue: "284 warga",
    kpiSecondaryLabel: "Pemasok Terpilih SAW",
    kpiSecondaryValue: "Skor 0,914 (#1)",
    highlights: [
      "Studio 10 paket tema toko instan tanpa coding",
      "Seleksi kreator & pemasok bahan objektif metode SAW",
      "Cetak poster promo A5 dan QR meja kasir siap unduh",
    ],
  },
  {
    key: "KREATOR" as const,
    shortLabel: "Kreator",
    roleBadge: "Studio Jasa Kreatif",
    person: "Mbak Rina (Studio Karsa Rina)",
    email: "rina@studiokarsa.id",
    icon: Palette,
    photo: "/images/kreator-food-shoot.jpg",
    kpiPrimaryLabel: "Ulasan Kolaborasi",
    kpiPrimaryValue: "4,9 / 5,0",
    kpiSecondaryLabel: "Bursa Brief Terbuka",
    kpiSecondaryValue: "2 arah aktif",
    highlights: [
      "Kelola paket layanan dan galeri portofolio produk",
      "Ajukan penawaran langsung ke brief terbuka UMKM",
      "Pantau peluang permintaan jasa per kecamatan Semarang",
    ],
  },
  {
    key: "ADMIN" as const,
    shortLabel: "Admin",
    roleBadge: "Panel Kurator Kota",
    person: "Ibu Ratna (Koordinator Verifikasi)",
    email: "admin@pasarlokal.id",
    icon: ShieldCheck,
    photo: "/images/umkm-kebaya-bordir.jpg",
    kpiPrimaryLabel: "Mitra Terverifikasi",
    kpiPrimaryValue: "19 UMKM, 10 Studio",
    kpiSecondaryLabel: "Komisi Platform",
    kpiSecondaryValue: "0% permanen",
    highlights: [
      "Tinjau dan setujui pendaftaran UMKM serta kreator baru",
      "Moderasi kelayakan produk katalog publik Semarang",
      "Kelola master kategori usaha dan cakupan wilayah kecamatan",
    ],
  },
];

interface HaloFieldBoxProps {
  id: string;
  label: string;
  icon: React.ElementType;
  error?: string;
  rightSlot?: React.ReactNode;
  children: (inputProps: {
    id: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }) => React.ReactNode;
}

function HaloFieldBox({ id, label, icon: Icon, error, rightSlot, children }: HaloFieldBoxProps) {
  const errId = `${id}-err`;
  return (
    <div className="space-y-1.5">
      <div
        data-invalid={error ? "true" : undefined}
        className="halo-field group relative flex items-center gap-3 px-3.5 py-2.5"
      >
        <span
          aria-hidden="true"
          className={cn(
            "halo-field-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]",
            error && "bg-[var(--color-error-subtle)] text-[var(--color-error)]"
          )}
        >
          <Icon size={19} weight="duotone" />
        </span>

        <div className="min-w-0 flex-1">
          <label
            htmlFor={id}
            className="block text-[12px] font-semibold text-[var(--color-muted)] group-focus-within:text-[var(--color-accent)] transition-colors cursor-pointer"
          >
            {label}
          </label>
          {children({
            id,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? errId : undefined,
          })}
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {error ? (
        <p id={errId} role="alert" className="px-1 text-xs font-medium text-[var(--color-error)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function getPasswordStrength(pw: string): { ratio: number; label: string; toneClass: string; barClass: string } {
  if (!pw) {
    return {
      ratio: 0,
      label: "Minimal 8 karakter",
      toneClass: "text-[var(--color-muted)]",
      barClass: "bg-[var(--color-rule-2)]",
    };
  }
  let score = 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (pw.length >= 11 || /[^A-Za-z0-9]/.test(pw)) score += 1;
  if (pw.length < 8) {
    return {
      ratio: 0.25,
      label: `${pw.length}/8 karakter (belum cukup)`,
      toneClass: "text-[var(--color-error)]",
      barClass: "bg-[var(--color-error)]",
    };
  }
  if (score === 2) {
    return {
      ratio: 0.5,
      label: "Cukup kuat",
      toneClass: "text-[var(--color-amber)]",
      barClass: "bg-[var(--color-amber)]",
    };
  }
  if (score === 3) {
    return {
      ratio: 0.78,
      label: "Kuat dan aman",
      toneClass: "text-[var(--color-accent)]",
      barClass: "bg-[var(--color-accent)]",
    };
  }
  return {
    ratio: 1,
    label: "Sangat kuat",
    toneClass: "text-[var(--color-success)]",
    barClass: "bg-[var(--color-success)]",
  };
}

export function AuthClient({
  initialMode,
  initialPeran = "UMKM",
  categories,
  locations,
}: AuthClientProps) {
  const router = useRouter();
  const reduced = Boolean(useReducedMotion());
  const [mode, setMode] = React.useState<"masuk" | "daftar">(initialMode);
  const [previewRole, setPreviewRole] = React.useState<"UMKM" | "KREATOR" | "ADMIN">(
    initialMode === "daftar" ? initialPeran : "UMKM"
  );

  // Login states
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [showLoginPw, setShowLoginPw] = React.useState(false);
  const [rememberDevice, setRememberDevice] = React.useState(true);
  const [loginErrors, setLoginErrors] = React.useState<{ email?: string; password?: string }>({});

  // Register states
  const [peran, setPeran] = React.useState<"UMKM" | "KREATOR">(initialPeran);
  const [nama, setNama] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showRegPw, setShowRegPw] = React.useState(false);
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

  const activeShowcase = DEMO_ROLES.find((r) => r.key === previewRole) ?? DEMO_ROLES[0];
  const pwStrength = getPasswordStrength(password);

  function switchMode(nextMode: "masuk" | "daftar") {
    setMode(nextMode);
    setServerError(null);
    if (typeof window !== "undefined") {
      const targetPath = nextMode === "masuk" ? "/masuk" : "/daftar";
      if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, "", targetPath);
      }
    }
  }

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
      setServerError(
        err instanceof Error ? err.message : "Koneksi gagal. Periksa jaringan lalu coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleInstantDemoLogin(demoEmail: string, roleKey: "UMKM" | "KREATOR" | "ADMIN") {
    setPreviewRole(roleKey);
    switchMode("masuk");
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

  function handleAutofillDemo() {
    switchMode("masuk");
    setLoginEmail(activeShowcase.email);
    setLoginPassword("LokalPintar2026!");
    setLoginErrors({});
    setServerError(null);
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
        peran === "UMKM"
          ? "Nama usaha minimal 3 huruf."
          : "Nama studio atau profil minimal 3 huruf.";
    }
    if (kontak.trim().length < 9) errors.kontak = "Nomor WhatsApp aktif minimal 9 digit.";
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

  const inputBaseClass =
    "w-full bg-transparent pt-0.5 text-[15px] font-medium text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
      {/* Halo Sheet Auth Card: Primary above-the-fold entry on mobile, Right on desktop */}
      <div className="halo-shell order-1 lg:order-2 lg:col-span-6 flex flex-col">
        {/* Architectural Cobalt Halo Stage (Zero Blurred Orbs) */}
        <div className="halo-stage px-6 pt-6 pb-12 sm:px-8 sm:pt-7 sm:pb-14">
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Pilih mode akses akun"
              className="halo-pill-ctrl inline-flex items-center gap-1 rounded-full p-1"
            >
              {(["masuk", "daftar"] as const).map((tab) => {
                const active = mode === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMode(tab)}
                    className={cn(
                      "relative min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer transition-colors duration-[var(--dur-in)]",
                      active
                        ? "text-[var(--att-midnight)]"
                        : "text-[var(--color-on-navy-muted)] hover:text-[var(--color-on-navy)]"
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId={reduced ? undefined : "halo-auth-tab"}
                        transition={{ duration: reduced ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                        className="absolute inset-0 rounded-full bg-[var(--color-paper-elevated)] shadow-[var(--shadow-card)]"
                      />
                    ) : null}
                    <span className="relative z-10">
                      {tab === "masuk" ? "Masuk" : "Daftar Mitra"}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/untuk-umkm#cara-kerja"
              className="halo-pill-ctrl inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold no-underline hover:bg-[var(--color-navy-surface-2)] transition-colors"
            >
              <Compass size={15} weight="duotone" aria-hidden="true" />
              <span>Cara Kerja</span>
            </Link>
          </div>

          <div className="mt-7 sm:mt-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2"
              >
                <p className="text-xs font-semibold text-[var(--att-rose)]">
                  {mode === "masuk"
                    ? "Gerbang Ruang Kerja Terverifikasi"
                    : "Registrasi Gratis, 0% Komisi Transaksi"}
                </p>
                <h1 className="heading-2 text-[var(--color-on-navy)]">
                  {mode === "masuk" ? "Selamat datang kembali" : "Mulai langkah usaha"}
                </h1>
                <p className="text-sm text-[var(--color-on-navy-muted)] max-w-[46ch] leading-relaxed">
                  {mode === "masuk"
                    ? "Masuk untuk melanjutkan pengelolaan etalase toko, brief kreator, atau kurasi ekosistem Semarang."
                    : "Daftarkan UMKM atau Studio Kreator Anda untuk kurasi resmi dan tampil di direktori warga."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Rising Crisp Paper Sheet */}
        <div className="halo-sheet relative z-10 -mt-6 flex-1 px-6 pt-7 pb-7 sm:px-8 sm:pt-8 sm:pb-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="title-1 text-[var(--color-ink)]">
                  {mode === "masuk" ? "Masuk ke Dashboard" : "Formulir Mitra Baru"}
                </h2>
                <p className="caption-2 mt-0.5">
                  {mode === "masuk"
                    ? "Gunakan email dan kata sandi akun Anda."
                    : "Lengkapi data usaha atau studio untuk ditinjau kurator."}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--color-accent)] shrink-0">
                <ShieldCheck size={14} weight="fill" aria-hidden="true" />
                <span>Sesi Terenkripsi</span>
              </span>
            </div>

            {serverError ? (
              <div
                role="alert"
                className="p-3.5 rounded-[16px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] flex items-start gap-2.5 text-[var(--color-error)] text-sm"
              >
                <WarningCircle size={18} weight="fill" aria-hidden="true" className="shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            ) : null}

            {mode === "masuk" ? (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <HaloFieldBox
                  id="login-email"
                  label="Alamat Email"
                  icon={EnvelopeSimple}
                  error={loginErrors.email}
                >
                  {(props) => (
                    <input
                      {...props}
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginErrors.email) validateLoginField("email", e.target.value);
                      }}
                      onBlur={(e) => validateLoginField("email", e.target.value)}
                      placeholder="andi@kopisenja.id"
                      className={inputBaseClass}
                    />
                  )}
                </HaloFieldBox>

                <HaloFieldBox
                  id="login-password"
                  label="Kata Sandi"
                  icon={LockKey}
                  error={loginErrors.password}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setShowLoginPw((v) => !v)}
                      aria-label={showLoginPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-paper-elevated)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      {showLoginPw ? (
                        <EyeSlash size={18} weight="regular" />
                      ) : (
                        <Eye size={18} weight="regular" />
                      )}
                    </button>
                  }
                >
                  {(props) => (
                    <input
                      {...props}
                      type={showLoginPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginErrors.password) validateLoginField("password", e.target.value);
                      }}
                      onBlur={(e) => validateLoginField("password", e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className={inputBaseClass}
                    />
                  )}
                </HaloFieldBox>

                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rememberDevice}
                    onClick={() => setRememberDevice((v) => !v)}
                    className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--color-ink-2)] cursor-pointer select-none min-h-[36px]"
                  >
                    <span
                      className={cn(
                        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-[var(--dur-in)]",
                        rememberDevice ? "bg-[var(--color-accent)]" : "bg-[var(--color-rule-2)]"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block h-3.5 w-3.5 rounded-full bg-[var(--color-paper-elevated)] shadow transition-transform duration-[var(--dur-in)]",
                          rememberDevice ? "translate-x-[18px]" : "translate-x-[3px]"
                        )}
                      />
                    </span>
                    <span>Ingat sesi 7 hari</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAutofillDemo}
                    className="text-xs font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] cursor-pointer min-h-[36px] px-1 transition-colors"
                  >
                    Isi akun demo ({activeShowcase.shortLabel})
                  </button>
                </div>

                <HaloSubmitButton
                  disabled={Boolean(quickBusyEmail)}
                  loading={submitting}
                  idleLabel="Masuk ke Ruang Kerja"
                  busyLabel="Memverifikasi kredensial..."
                />
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold text-[var(--color-ink-2)]">
                    Pilih Peran Kemitraan
                  </legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          value: "UMKM",
                          title: "Pemilik UMKM",
                          desc: "Etalase toko, QR & SAW",
                          icon: Storefront,
                        },
                        {
                          value: "KREATOR",
                          title: "Kreator Lokal",
                          desc: "Portofolio & bursa jasa",
                          icon: Palette,
                        },
                      ] as const
                    ).map((item) => {
                      const selected = peran === item.value;
                      const RoleIcon = item.icon;
                      return (
                        <label
                          key={item.value}
                          className={cn(
                            "relative rounded-[16px] p-3 border-2 cursor-pointer transition-colors duration-[var(--dur-in)] flex items-start gap-2.5",
                            selected
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)]"
                              : "border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-[var(--color-rule-2)]"
                          )}
                        >
                          <input
                            type="radio"
                            name="peran"
                            value={item.value}
                            checked={selected}
                            onChange={() => {
                              setPeran(item.value);
                              setPreviewRole(item.value);
                            }}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] transition-colors",
                              selected
                                ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                                : "bg-[var(--color-paper-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)]"
                            )}
                          >
                            <RoleIcon size={18} weight="duotone" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-xs sm:text-sm font-bold text-[var(--color-ink)]">
                              {item.title}
                            </span>
                            <span className="block text-[12px] text-[var(--color-muted)] leading-snug">
                              {item.desc}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <HaloFieldBox id="reg-nama" label="Nama Lengkap" icon={User} error={regErrors.nama}>
                    {(props) => (
                      <input
                        {...props}
                        type="text"
                        autoComplete="name"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Andi Prasetyo"
                        className={inputBaseClass}
                      />
                    )}
                  </HaloFieldBox>

                  <HaloFieldBox
                    id="reg-usaha"
                    label={peran === "UMKM" ? "Nama Usaha UMKM" : "Nama Studio Kreator"}
                    icon={peran === "UMKM" ? Storefront : Palette}
                    error={regErrors.namaUsahaAtauStudio}
                  >
                    {(props) => (
                      <input
                        {...props}
                        type="text"
                        value={namaUsahaAtauStudio}
                        onChange={(e) => setNamaUsahaAtauStudio(e.target.value)}
                        placeholder={peran === "UMKM" ? "Kedai Kopi Senja" : "Studio Karsa"}
                        className={inputBaseClass}
                      />
                    )}
                  </HaloFieldBox>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <HaloFieldBox
                    id="reg-email"
                    label="Email Aktif"
                    icon={EnvelopeSimple}
                    error={regErrors.email}
                  >
                    {(props) => (
                      <input
                        {...props}
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@usaha.id"
                        className={inputBaseClass}
                      />
                    )}
                  </HaloFieldBox>

                  <HaloFieldBox
                    id="reg-kontak"
                    label="WhatsApp Aktif"
                    icon={WhatsappLogo}
                    error={regErrors.kontak}
                  >
                    {(props) => (
                      <input
                        {...props}
                        type="tel"
                        inputMode="tel"
                        value={kontak}
                        onChange={(e) => setKontak(e.target.value)}
                        placeholder="081234567890"
                        className={inputBaseClass}
                      />
                    )}
                  </HaloFieldBox>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <HaloFieldBox id="reg-kategori" label="Kategori Utama" icon={Tag}>
                    {(props) => (
                      <select
                        {...props}
                        value={activeKategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className={cn(inputBaseClass, "cursor-pointer pr-2")}
                      >
                        {filteredCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nama}
                          </option>
                        ))}
                      </select>
                    )}
                  </HaloFieldBox>

                  <HaloFieldBox id="reg-area" label="Kecamatan (Semarang)" icon={MapPin}>
                    {(props) => (
                      <select
                        {...props}
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className={cn(inputBaseClass, "cursor-pointer pr-2")}
                      >
                        {locations.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {loc.nama}
                          </option>
                        ))}
                      </select>
                    )}
                  </HaloFieldBox>
                </div>

                <div className="space-y-2">
                  <HaloFieldBox
                    id="reg-password"
                    label="Buat Kata Sandi"
                    icon={LockKey}
                    error={regErrors.password}
                    rightSlot={
                      <button
                        type="button"
                        onClick={() => setShowRegPw((v) => !v)}
                        aria-label={showRegPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-paper-elevated)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                      >
                        {showRegPw ? (
                          <EyeSlash size={18} weight="regular" />
                        ) : (
                          <Eye size={18} weight="regular" />
                        )}
                      </button>
                    }
                  >
                    {(props) => (
                      <input
                        {...props}
                        type={showRegPw ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className={inputBaseClass}
                      />
                    )}
                  </HaloFieldBox>

                  {/* Animated GPU scaleX Strength Meter */}
                  <div className="px-1 flex items-center justify-between gap-3">
                    <div className="relative h-1.5 flex-1 rounded-full bg-[var(--color-paper-2)] overflow-hidden">
                      <motion.div
                        aria-hidden="true"
                        initial={false}
                        animate={{ scaleX: pwStrength.ratio }}
                        transition={{ duration: reduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: "left" }}
                        className={cn("h-full w-full rounded-full", pwStrength.barClass)}
                      />
                    </div>
                    <span className={cn("text-xs font-semibold shrink-0", pwStrength.toneClass)}>
                      {pwStrength.label}
                    </span>
                  </div>
                </div>

                <HaloSubmitButton
                  disabled={Boolean(quickBusyEmail)}
                  loading={submitting}
                  idleLabel="Daftar dan Lanjut ke Verifikasi"
                  busyLabel="Menyimpan pendaftaran..."
                />
              </form>
            )}
          </div>

          {/* Bottom 1-Click Role Pills + Mode Footer */}
          <div className="space-y-4 pt-2 border-t border-[var(--color-rule)]">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink-2)]">
                <Lightning size={13} weight="fill" className="text-[var(--color-accent)]" aria-hidden="true" />
                <span>Masuk instan dengan akun demo</span>
              </span>
              <span className="font-mono text-xs">LokalPintar2026!</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {DEMO_ROLES.map((role) => {
                const Icon = role.icon;
                const busy = quickBusyEmail === role.email;
                return (
                  <button
                    key={role.key}
                    type="button"
                    disabled={Boolean(quickBusyEmail) || submitting}
                    onClick={() => handleInstantDemoLogin(role.email, role.key)}
                    className="min-h-[46px] rounded-[14px] border border-[var(--color-rule)] bg-[var(--color-paper)] hover:bg-[var(--color-accent-subtle)] hover:border-[var(--color-accent)] px-2.5 py-2 flex items-center justify-center gap-2 text-xs font-bold text-[var(--color-ink)] transition-colors cursor-pointer disabled:opacity-55"
                  >
                    <Icon
                      size={17}
                      weight="duotone"
                      className="text-[var(--color-accent)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{busy ? "Masuk..." : role.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-xs text-[var(--color-muted)]">
              {mode === "masuk" ? (
                <>
                  Belum memiliki akun mitra?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("daftar")}
                    className="font-bold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] underline underline-offset-4 cursor-pointer"
                  >
                    Buat akun sekarang
                  </button>
                </>
              ) : (
                <>
                  Sudah mendaftar sebelumnya?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("masuk")}
                    className="font-bold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] underline underline-offset-4 cursor-pointer"
                  >
                    Masuk ke akun Anda
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Flat Architectural Bento Role Inspector — Zero Nested Cards / Zero Blurred Orbs */}
      <div className="bento-inspector order-2 lg:order-1 lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--color-navy-rule)]">
            <span className="text-xs font-semibold text-[var(--att-rose)]">
              Ruang Kerja Ekosistem Semarang
            </span>
            <span className="font-mono text-xs text-[var(--color-on-navy-muted)]">
              0% potongan komisi
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="heading-3 text-[var(--color-on-navy)]">
              Satu gerbang untuk tiga peran pelaku lokal.
            </h2>
            <p className="body-6 text-[var(--color-on-navy-muted)] max-w-[48ch]">
              Pilih peran untuk melihat pratinjau ruang kerja dengan foto studio nyata, pembobotan
              SAW terbuka, dan koneksi langsung ke WhatsApp.
            </p>
          </div>

          {/* Segmented Role Tabs */}
          <div className="bento-well grid grid-cols-3 gap-1.5 rounded-[16px] p-1">
            {DEMO_ROLES.map((r) => {
              const Icon = r.icon;
              const selected = previewRole === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setPreviewRole(r.key)}
                  className={cn(
                    "relative min-h-[40px] rounded-[12px] px-2.5 py-2 flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer",
                    selected
                      ? "text-[var(--color-accent-ink)]"
                      : "text-[var(--color-on-navy-muted)] hover:text-[var(--color-on-navy)]"
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId={reduced ? undefined : "showcase-role-tab"}
                      transition={{ duration: reduced ? 0 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                      className="absolute inset-0 rounded-[12px] bg-[var(--color-accent)]"
                    />
                  ) : null}
                  <Icon size={16} weight="duotone" className="relative z-10 shrink-0" aria-hidden="true" />
                  <span className="relative z-10 truncate">{r.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Flat Architectural Showcase Content (Photo + Hairline DL + List, zero card-in-card) */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeShowcase.key}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="relative aspect-[16/8.8] rounded-[18px] overflow-hidden border border-[var(--color-navy-rule)] bg-[var(--surface-bento-well)]">
                <Image
                  src={activeShowcase.photo}
                  alt={activeShowcase.person}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: "var(--halo-scrim-photo)" }}
                />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--att-midnight)] border border-[var(--color-navy-rule)] px-3 py-1 text-xs font-semibold text-[var(--att-rose)]">
                    {activeShowcase.roleBadge}
                  </span>
                  <span className="rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-xs font-bold text-[var(--color-accent-ink)]">
                    Terverifikasi
                  </span>
                </div>

                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <p className="font-display text-base sm:text-lg font-bold text-[var(--color-on-navy)] truncate">
                    {activeShowcase.person}
                  </p>
                  <p className="font-mono text-xs text-[var(--color-on-navy-muted)] truncate">
                    {activeShowcase.email}
                  </p>
                </div>
              </div>

              {/* Clean Hairline Metrics Row */}
              <dl className="grid grid-cols-2 gap-4 py-3.5 border-y border-[var(--color-navy-rule)]">
                <div>
                  <dt className="text-xs text-[var(--color-on-navy-muted)]">
                    {activeShowcase.kpiPrimaryLabel}
                  </dt>
                  <dd className="title-2 text-[var(--color-on-navy)] mt-0.5 num">
                    {activeShowcase.kpiPrimaryValue}
                  </dd>
                </div>
                <div className="border-l border-[var(--color-navy-rule)] pl-4">
                  <dt className="text-xs text-[var(--color-on-navy-muted)]">
                    {activeShowcase.kpiSecondaryLabel}
                  </dt>
                  <dd className="title-2 text-[var(--att-rose)] mt-0.5 num">
                    {activeShowcase.kpiSecondaryValue}
                  </dd>
                </div>
              </dl>

              <ul className="space-y-2">
                {activeShowcase.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[var(--color-on-navy-muted)]">
                    <CheckCircle
                      size={17}
                      weight="fill"
                      className="text-[var(--att-iris)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAutofillDemo}
                  className="text-xs font-semibold text-[var(--att-iris)] hover:text-[var(--att-rose)] cursor-pointer min-h-[38px] transition-colors"
                >
                  Salin ke form login
                </button>
                <button
                  type="button"
                  disabled={Boolean(quickBusyEmail) || submitting}
                  onClick={() => handleInstantDemoLogin(activeShowcase.email, activeShowcase.key)}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[var(--att-pearl)] text-[var(--att-midnight)] hover:bg-[var(--color-paper-elevated)] text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-55"
                >
                  <span>
                    {quickBusyEmail === activeShowcase.email
                      ? "Membuka Dashboard..."
                      : `Masuk Dashboard ${activeShowcase.shortLabel}`}
                  </span>
                  <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Hairline Guarantee Ledger */}
        <dl className="grid grid-cols-3 gap-2 pt-4 border-t border-[var(--color-navy-rule)] text-center">
          <div>
            <dt className="text-xs text-[var(--color-on-navy-muted)]">Potongan Komisi</dt>
            <dd className="font-display text-base sm:text-lg font-extrabold text-[var(--color-on-navy)] num">
              0%
            </dd>
          </div>
          <div className="border-x border-[var(--color-navy-rule)] px-2">
            <dt className="text-xs text-[var(--color-on-navy-muted)]">Wilayah Kota</dt>
            <dd className="font-display text-base sm:text-lg font-extrabold text-[var(--att-rose)] num">
              16 Kec.
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-on-navy-muted)]">Metode Pilih</dt>
            <dd className="font-display text-base sm:text-lg font-extrabold text-[var(--color-on-navy)] num">
              SAW
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
