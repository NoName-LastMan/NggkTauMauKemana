import Link from "next/link";
import { ArrowRight, CheckCircle, Storefront } from "@phosphor-icons/react/dist/ssr";

const BUYER_STEPS = [
  {
    step: "01",
    title: "Cari Produk Sekitar",
    desc: "Pilih kuliner, kopi, wastra, atau kriya berdasarkan kategori dan kecamatan terdekat.",
  },
  {
    step: "02",
    title: "Klik + Catat Pesanan",
    desc: "Kumpulkan beberapa item ke Laci WA tanpa perlu bikin akun atau isi form panjang.",
  },
  {
    step: "03",
    title: "Kirim Langsung ke WA Pemilik",
    desc: "Pesan terkirim otomatis ke WhatsApp pemilik toko — 0% komisi, harga jujur langsung ke UMKM.",
  },
];

export function CustomerHowAndUmkmBridge() {
  return (
    <section
      id="cara-belanja"
      aria-labelledby="buyer-how-heading"
      className="py-12 pb-24 md:pb-16 lg:py-16 bg-[var(--color-paper)] border-t border-[var(--color-rule)]"
    >
      <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Cols: 3-step customer flow */}
        <div className="lg:col-span-7 brutalist-card rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
              0% Komisi · Langsung ke Pemilik
            </p>
            <h2 id="buyer-how-heading" className="heading-3 text-[var(--color-ink)]">
              Belanja semudah marketplace, tanpa potongan aplikasi
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BUYER_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/65 p-4 space-y-2"
              >
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-mono text-xs font-bold">
                  <CheckCircle size={13} weight="fill" aria-hidden="true" />
                  {item.step}
                </span>
                <h3 className="body-4 font-bold text-[var(--color-ink)]">{item.title}</h3>
                <p className="caption-4 text-[var(--color-ink-2)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Clean UMKM & Kreator bridge card */}
        <div className="lg:col-span-5 rounded-[14px] bg-studio-indigo text-[var(--color-on-navy)] border border-[var(--color-navy-rule)] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="bg-attitude-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[var(--att-rose)]">
              <Storefront size={14} weight="fill" aria-hidden="true" />
              <span>Untuk Pelaku Usaha &amp; Kreator</span>
            </span>
            <h2 className="heading-4 text-[var(--color-on-navy)]">
              Punya UMKM atau Jasa Kreatif Lokal?
            </h2>
            <p className="body-6 text-[var(--color-on-navy-muted)]">
              Buka toko digital 0% komisi, pilih tema tanpa coding, dan temukan kreator atau pemasok
              lewat asisten SAW.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/untuk-umkm"
              className="btn min-h-[44px] px-5 bg-[var(--att-pearl)] text-[var(--att-midnight)] border-[var(--att-pearl)] hover:bg-[var(--color-paper-elevated)] font-bold no-underline"
            >
              <span>Pelajari Ruang Khusus UMKM</span>
              <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/masuk"
              className="btn min-h-[44px] px-4 bg-[var(--color-navy-surface)] text-[var(--color-on-navy)] border-[var(--color-navy-rule)] hover:border-[var(--att-iris)] no-underline"
            >
              <span>Masuk Akun</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

