import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle,
  Quotes,
  SlidersHorizontal,
  Sparkle,
  Storefront,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { Button } from "@/components/ui/Button";

const HUMAN_STORIES = [
  {
    name: "Andi Prasetyo",
    role: "Pemilik Kedai Kopi & Roti Senja, Tembalang",
    metric: "42% pelanggan baru dari QR meja kasir",
    quote:
      "Pelanggan kantor di sekitar Tembalang sekarang cukup pindai QR di meja kasir untuk pesan ulang pagi berikutnya lewat WhatsApp, tanpa potongan komisi aplikasi.",
  },
  {
    name: "Rina Wulandari",
    role: "Fotografer Produk, Studio Karsa Rina",
    metric: "3 sesi foto UMKM selesai bulan ini",
    quote:
      "Pemilik warung datang membawa brief yang jelas, anggaran transparan, dan lokasi dekat. Saya bisa fokus memotret menu hangat langsung di dapur mereka.",
  },
  {
    name: "Sari Hartati",
    role: "Pemilik Dapur Sambal Bu Sari, Banyumanik",
    metric: "Kunjungan katalog naik 2,4 kali dalam 14 hari",
    quote:
      "Begitu stiker botol dan foto toples diperbarui bersama desainer kemasan Semarang, pesanan sambal untuk rapat dan hantaran jauh lebih percaya diri masuk.",
  },
];

const ECOSYSTEM_PULSE = [
  {
    tag: "Baru Terverifikasi",
    text: "Lumpia Gang Lombok Bu Tini bergabung di direktori Kec. Semarang Tengah dengan 3 menu khas.",
  },
  {
    tag: "Kolaborasi Selesai",
    text: "Tara Aksara Kemasan merampungkan label pouch biji kopi 250g dengan penilaian 5 dari 5.",
  },
  {
    tag: "Baru Terverifikasi",
    text: "Karya Kayu Jati Gunungpati membuka katalog talenan dan nampan saji untuk pesanan kado.",
  },
  {
    tag: "Kolaborasi Selesai",
    text: "Studio Karsa Rina menyelesaikan sesi foto 10 menu kopi dan roti tepat dalam 3 hari.",
  },
];

export function HomepageTransformationProof() {
  return (
    <section
      aria-labelledby="transformation-proof-heading"
      className="py-18 lg:py-24 border-t border-[var(--color-rule)] bg-studio-indigo"
    >
      <div className="container-page relative z-10 space-y-14">
        {/* Part 1: Before / After Creator Collaboration Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="caption-4 text-[var(--color-accent)] font-semibold uppercase tracking-wide">
              Kolaborasi Nyata UMKM dan Kreator Lokal
            </p>
            <h2 id="transformation-proof-heading" className="heading-2 text-[var(--color-ink)]">
              Bukan sekadar daftar toko, melainkan ruang naik kelas bersama
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Dapur Sambal Bu Sari menata ulang label kemasan dan pencahayaan produk bersama Tara
              Aksara Kemasan dari Semarang Tengah. Hasilnya, kunjungan katalog naik 2,4 kali lipat
              dalam dua pekan pertama.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="surface-card p-3.5 space-y-1">
                <p className="heading-4 font-mono num text-[var(--color-accent)]">2,4x</p>
                <p className="caption-4">Kenaikan kunjungan katalog pasca pembaruan visual</p>
              </div>
              <div className="surface-card p-3.5 space-y-1">
                <p className="heading-4 font-mono num text-[var(--color-success)]">0%</p>
                <p className="caption-4">Potongan komisi untuk UMKM maupun kreator lokal</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button href="/kreator-lokal" variant="primary" size="md">
                <UsersThree size={18} weight="regular" aria-hidden="true" />
                <span>Lihat Galeri Kreator Lokal</span>
              </Button>
              <Button href="/#simulasi-saw" variant="secondary" size="md">
                <SlidersHorizontal size={17} weight="regular" aria-hidden="true" />
                <span>Uji Simulasi Mitra</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BeforeAfterSlider
              beforeSrc="/images/umkm-kuliner-sambal.jpg"
              beforeAlt="Foto produk sambal botolan rumahan sebelum penataan label kemasan"
              beforeLabel="Sebelum Penataan"
              afterSrc="/images/creator-packaging-design.jpg"
              afterAlt="Kemasan produk UMKM setelah ditata ulang bersama kreator desain Semarang"
              afterLabel="Sesudah Dibantu Kreator"
              title="Transformasi Visual Kemasan dan Foto Produk UMKM Semarang"
              caption="Geser pegangan tengah untuk melihat perbedaan penyajian sebelum dan sesudah kolaborasi bersama desainer kemasan serta fotografer produk lokal."
            />
          </div>
        </div>

        {/* Part 2: Human Stories from Semarang UMKM & Creators */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="caption-4 text-[var(--color-accent)] font-semibold">
                Suara pelaku usaha dan kreator Semarang
              </p>
              <h3 className="heading-3 text-[var(--color-ink)]">
                Cerita nyata dari lapangan setiap hari
              </h3>
            </div>
            <Link href="/dampak" className="body-5 text-[var(--color-accent)] hover:underline inline-flex items-center gap-1">
              <span>Lihat ringkasan data dampak</span>
              <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HUMAN_STORIES.map((story) => (
              <article
                key={story.name}
                className="surface-card p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                      <Quotes size={17} weight="fill" aria-hidden="true" />
                    </span>
                    <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-success-subtle)] text-[var(--color-success)] caption-4 font-semibold">
                      {story.metric}
                    </span>
                  </div>
                  <p className="body-5 text-[var(--color-ink)] leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--color-rule)]">
                  <p className="body-4 text-[var(--color-ink)]">{story.name}</p>
                  <p className="caption-4">{story.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Part 3: Calm Ecosystem Activity Summary */}
        <div className="surface-elevated p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkle size={18} weight="fill" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h3 className="title-2 text-[var(--color-ink)]">Aktivitas Terbaru Ekosistem Semarang</h3>
            </div>
            <span className="caption-4 text-[var(--color-muted)]">
              Catatan kurasi dan kolaborasi pekan ini
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ECOSYSTEM_PULSE.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-3 flex items-start gap-3"
              >
                {entry.tag === "Baru Terverifikasi" ? (
                  <Storefront
                    size={18}
                    weight="regular"
                    aria-hidden="true"
                    className="text-[var(--color-accent)] shrink-0 mt-0.5"
                  />
                ) : (
                  <CheckCircle
                    size={18}
                    weight="fill"
                    aria-hidden="true"
                    className="text-[var(--color-success)] shrink-0 mt-0.5"
                  />
                )}
                <div className="space-y-0.5 min-w-0">
                  <p className="caption-4 font-semibold text-[var(--color-accent)]">{entry.tag}</p>
                  <p className="body-6 text-[var(--color-ink-2)]">{entry.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

