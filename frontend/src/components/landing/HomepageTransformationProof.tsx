import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Quotes,
  SlidersHorizontal,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { Button } from "@/components/ui/Button";

const HUMAN_STORIES = [
  {
    name: "Andi Prasetyo",
    role: "Kedai Kopi & Roti Senja, Tembalang",
    metric: "42% pelanggan dari QR kasir",
    quote:
      "Pelanggan kantor sekitar Tembalang cukup pindai QR di meja kasir untuk pesan ulang pagi berikutnya lewat WhatsApp, tanpa potongan komisi aplikasi.",
  },
  {
    name: "Rina Wulandari",
    role: "Studio Karsa Rina, Fotografer Produk",
    metric: "3 sesi foto UMKM selesai bulan ini",
    quote:
      "Pemilik warung datang membawa brief jelas, anggaran transparan, dan lokasi dekat. Saya bisa fokus memotret menu hangat langsung di dapur mereka.",
  },
  {
    name: "Sari Hartati",
    role: "Dapur Sambal Bu Sari, Banyumanik",
    metric: "Kunjungan katalog naik 2,4x",
    quote:
      "Begitu stiker botol dan foto toples diperbarui bersama desainer kemasan Semarang, pesanan sambal untuk rapat dan hantaran meningkat pesat.",
  },
];

export function HomepageTransformationProof() {
  return (
    <section
      id="bukti-kolaborasi"
      aria-labelledby="transformation-proof-heading"
      className="py-18 lg:py-24 fx-paper-grain border-b border-[var(--color-rule)]"
    >
      <div className="container-page space-y-14">
        {/* Part 1: Before / After Creator Collaboration Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="caption-4 text-[var(--color-accent)] font-semibold">
              Bukti kolaborasi UMKM &amp; kreator lokal
            </p>
            <h2 id="transformation-proof-heading" className="heading-2 text-[var(--color-ink)]">
              Bukan sekadar daftar toko, melainkan ruang naik kelas bersama
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Dapur Sambal Bu Sari menata ulang label kemasan dan pencahayaan produk bersama Tara
              Aksara Kemasan dari Semarang Tengah. Kunjungan katalog naik 2,4 kali lipat dalam dua
              pekan pertama.
            </p>

            {/* Brutalist 1px-Divided Impact Strip with Corner Affordances */}
            <dl className="brutalist-cell-grid grid-cols-2 rounded-[10px] divide-x divide-[var(--brutal-ink-line)]">
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="caption-4 font-semibold text-[var(--color-muted)]">
                    Kenaikan kunjungan
                  </dt>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" className="text-[var(--color-accent)] shrink-0" />
                </div>
                <dd className="heading-3 font-mono font-extrabold num text-[var(--color-accent)] mt-1">
                  2,4x
                </dd>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="caption-4 font-semibold text-[var(--color-muted)]">
                    Potongan komisi
                  </dt>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" className="text-[var(--color-success)] shrink-0" />
                </div>
                <dd className="heading-3 font-mono font-extrabold num text-[var(--color-success)] mt-1">
                  Rp 0
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button href="/kreator-lokal" variant="primary" size="md">
                <UsersThree size={18} weight="regular" aria-hidden="true" />
                <span>Galeri Kreator Lokal</span>
              </Button>
              <Button href="#simulasi-saw" variant="secondary" size="md">
                <SlidersHorizontal size={17} weight="regular" aria-hidden="true" />
                <span>Uji Simulasi Mitra</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 brutalist-card rounded-[14px] p-1.5 sm:p-2">
            <BeforeAfterSlider
              beforeSrc="/images/umkm-sambal-sebelum.jpg"
              beforeAlt="Toples sambal rumahan polos sebelum penataan label kemasan dan pencahayaan"
              beforeLabel="Sebelum Penataan"
              afterSrc="/images/umkm-kuliner-sambal.jpg"
              afterAlt="Toples Dapur Sambal Bu Sari setelah ditata ulang bersama kreator desain dan foto Semarang"
              afterLabel="Sesudah Dibantu Kreator"
              title="Dapur Sambal Bu Sari × Tara Aksara Kemasan"
              caption="Geser pembagi tengah untuk membandingkan"
            />
          </div>
        </div>

        {/* Part 2: Human Stories Ledger (Clean 3-column 1px-divided strip) */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h3 className="heading-4 text-[var(--color-ink)]">
              Suara pelaku usaha dan kreator Semarang
            </h3>
            <Link
              href="/dampak"
              className="body-5 text-[var(--color-accent)] no-underline inline-flex items-center gap-1.5"
            >
              <span className="link-draw">Lihat laporan dampak ekosistem</span>
              <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
          </div>

          <div className="brutalist-cell-grid grid-cols-1 md:grid-cols-3 rounded-[12px] divide-y md:divide-y-0 md:divide-x divide-[var(--brutal-ink-line)]">
            {HUMAN_STORIES.map((story, idx) => (
              <article key={story.name} className="p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono text-xs font-bold num text-[var(--color-muted)]">
                        0{idx + 1}
                      </span>
                      <Quotes
                        size={18}
                        weight="fill"
                        aria-hidden="true"
                        className="text-[var(--color-craft)] shrink-0"
                      />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-[7px] fx-bevel-light text-[var(--color-success)] caption-4 font-bold">
                      {story.metric}
                    </span>
                  </div>
                  <p className="body-5 text-[var(--color-ink)] italic leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--color-rule)] flex items-end justify-between gap-2">
                  <div>
                    <p className="body-4 font-bold text-[var(--color-ink)] not-italic">{story.name}</p>
                    <p className="caption-4">{story.role}</p>
                  </div>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" className="text-[var(--color-muted)] shrink-0" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
