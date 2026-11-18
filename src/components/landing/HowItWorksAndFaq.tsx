import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/Button";

const STEPS = [
  {
    title: "Daftar & Verifikasi Admin",
    detail:
      "UMKM dan kreator lokal mendaftarkan profil usaha atau portofolio. Admin memverifikasi data sebelum tampil publik agar terpercaya.",
  },
  {
    title: "Publikasikan Etalase atau Ajukan Kebutuhan",
    detail:
      "Bagikan tautan dan QR Code etalase kepada pembeli, atau ajukan kebutuhan foto, desain logo, maupun bahan baku supplier.",
  },
  {
    title: "Tinjau Skor SAW lalu Sepakati di Luar Sistem",
    detail:
      "Tetapkan kreator atau supplier pilihan dengan alasan tercatat. Negosiasi harga akhir dan pembayaran dilakukan langsung tanpa perantara.",
  },
];

const FAQS = [
  {
    q: "Apakah pembeli bisa langsung membayar atau checkout di dalam web ini?",
    a: "Tidak. Pasar Lokal Pintar sengaja tidak menyediakan fitur keranjang, checkout, maupun escrow pembayaran. Tujuannya memperkenalkan produk UMKM dan menghubungkan calon pembeli atau kreator langsung ke kontak resmi pemilik usaha.",
  },
  {
    q: "Bagaimana cara kerja metode Simple Additive Weighting (SAW) bagi pengguna awam?",
    a: "Sistem terlebih dahulu menyaring kandidat yang memenuhi syarat wajib seperti kategori dan tenggat waktu. Setelah itu setiap kriteria seperti harga, rating, dan kesesuaian karya dinormalkan ke skala 0 sampai 1 lalu dikalikan bobot prioritas Anda.",
  },
  {
    q: "Apakah pemilik UMKM wajib memilih peringkat pertama dari rekomendasi sistem?",
    a: "Tidak wajib. Keputusan akhir sepenuhnya berada di tangan pemilik usaha. Jika memilih kandidat di luar peringkat teratas, sistem hanya meminta Anda menuliskan alasan singkat agar riwayat keputusan dapat dievaluasi kemudian.",
  },
  {
    q: "Mengapa akun baru belum langsung muncul di pencarian publik?",
    a: "Seluruh etalase UMKM dan profil kreator diperiksa terlebih dahulu oleh admin pengelola platform untuk menjaga keaslian data dan mencegah manipulasi ulasan.",
  },
  {
    q: "Apakah kreator bisa melihat data supplier dan stok internal UMKM?",
    a: "Tidak bisa. Hak akses dipisahkan ketat berdasarkan peran. Kreator hanya dapat mengelola portofolio sendiri dan menanggapi permintaan jasa yang masuk.",
  },
  {
    q: "Siapa saja pelaku ekonomi kreatif yang bisa bergabung?",
    a: "Lingkup platform difokuskan pada penyedia jasa lokal untuk kebutuhan UMKM, yaitu desain logo atau kemasan, fotografi produk, dan pembuatan konten promosi.",
  },
];

export function HowItWorksAndFaq() {
  return (
    <>
      <section
        aria-labelledby="steps-heading"
        className="py-20 lg:py-24 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]"
      >
        <div className="container-page flex flex-col gap-10">
          <div className="max-w-[56ch] space-y-2">
            <h2 id="steps-heading" className="heading-2 text-[var(--color-ink)]">
              Alur kerja ringkas tanpa kerumitan
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Tiga tahap terstruktur dari pendaftaran terverifikasi hingga keputusan terdokumentasi.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 flex flex-col gap-3"
              >
                <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-accent)] num">
                  Langkah {index + 1}
                </span>
                <h3 className="title-1 text-[var(--color-ink)]">{step.title}</h3>
                <p className="body-6 text-[var(--color-ink-2)]">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="py-20 lg:py-24 border-t border-[var(--color-rule)]">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <h2 id="faq-heading" className="heading-3 text-[var(--color-ink)]">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Penjelasan ringkas mengenai batasan transaksi, verifikasi akun, dan cara kerja
              rekomendasi SAW.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none min-h-[44px] title-3 text-[var(--color-ink)]">
                  <span>{item.q}</span>
                  <CaretDown
                    size={18}
                    weight="regular"
                    aria-hidden="true"
                    className="shrink-0 text-[var(--color-muted)] transition-transform duration-[var(--dur-short)] ease-[var(--ease-out)] group-open:rotate-180"
                  />
                </summary>
                <p className="pt-2 pb-2 body-6 text-[var(--color-ink-2)] max-w-[65ch]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="py-16 lg:py-20 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container-page flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[54ch]">
            <h2 className="heading-3 text-[var(--color-ink)]">
              Siap memperluas pasar UMKM dan terhubung dengan kreator lokal
            </h2>
            <p className="body-3 text-[var(--color-ink-2)]">
              Jelajahi etalase publik yang sudah terverifikasi atau masuk menggunakan akun demo
              untuk mencoba seluruh modul SAW.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button href="/etalase" variant="primary" size="lg">
              Jelajahi Etalase UMKM
            </Button>
            <Button href="/masuk" variant="secondary" size="lg">
              Masuk Ruang Kerja
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

