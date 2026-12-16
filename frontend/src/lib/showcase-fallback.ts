import { decodeSessionToken, type SessionPayload, type UserRole } from "./auth/token";
import type {
  ApiAdminDashboard,
  ApiDampakStats,
  ApiHistoriKerja,
  ApiKategori,
  ApiKreator,
  ApiKreatorDashboard,
  ApiLayananKreator,
  ApiLokasi,
  ApiMeResponse,
  ApiPenawaranJasa,
  ApiPermintaanJasa,
  ApiUmkm,
  ApiUmkmDashboard,
} from "./api-client";

// In-memory showcase fallback mirrors the 11-table PostgreSQL + Go Fiber API when :8080 is offline.

export interface ShowcaseDemoAccount {
  id: string;
  nama: string;
  email: string;
  peran: UserRole;
}

interface ShowcaseStore {
  kategoris: ApiKategori[];
  lokasis: ApiLokasi[];
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
  layanan: ApiLayananKreator[];
  briefs: ApiPermintaanJasa[];
  penawaran: ApiPenawaranJasa[];
  historiKerja: ApiHistoriKerja[];
  registeredAccounts: Array<ShowcaseDemoAccount & { password: string }>;
}

const DEMO_PASSWORD = "LokalPintar2026!";

const BASE_DEMO_ACCOUNTS: ShowcaseDemoAccount[] = [
  { id: "usr-andi", nama: "Andi Prasetyo", email: "andi@kopisenja.id", peran: "UMKM" },
  { id: "usr-sari", nama: "Sari Hartati", email: "sari@sambalnusarasa.id", peran: "UMKM" },
  { id: "usr-dewi", nama: "Dewi Lestari", email: "dewi@keripiknusa.id", peran: "UMKM" },
  { id: "usr-rina", nama: "Rina Wulandari", email: "rina@studiokarsa.id", peran: "KREATOR" },
  { id: "usr-tara", nama: "Tara Kusumawati", email: "tara@taraaksara.id", peran: "KREATOR" },
  { id: "usr-farhan", nama: "Farhan Hakim", email: "farhan@farhanmedia.id", peran: "KREATOR" },
  { id: "usr-admin", nama: "Ratna Wijaya", email: "admin@pasarlokal.id", peran: "ADMIN" },
];

function createInitialStore(): ShowcaseStore {
  const katKuliner: ApiKategori = { id: "kat-kuliner", nama: "Kuliner", slug: "kuliner", untuk: "UMKM", terpakaiCount: 2 };
  const katKopi: ApiKategori = { id: "kat-kopi", nama: "Minuman & Kopi", slug: "minuman-kopi", untuk: "UMKM", terpakaiCount: 1 };
  const katFashion: ApiKategori = { id: "kat-fashion", nama: "Fashion & Wastra", slug: "fashion-wastra", untuk: "UMKM", terpakaiCount: 1 };
  const katKriya: ApiKategori = { id: "kat-kriya", nama: "Kriya & Kerajinan", slug: "kriya-kerajinan", untuk: "UMKM", terpakaiCount: 1 };
  const katDesain: ApiKategori = { id: "kat-desain", nama: "Desain Logo & Kemasan", slug: "desain-logo-kemasan", untuk: "KREATOR", terpakaiCount: 1 };
  const katFoto: ApiKategori = { id: "kat-foto", nama: "Foto Produk", slug: "foto-produk", untuk: "KREATOR", terpakaiCount: 3 };
  const katKonten: ApiKategori = { id: "kat-konten", nama: "Konten Promosi", slug: "konten-promosi", untuk: "KREATOR", terpakaiCount: 2 };
  const katWeb: ApiKategori = { id: "kat-web", nama: "Katalog & Profil Digital", slug: "katalog-profil-digital", untuk: "KREATOR", terpakaiCount: 1 };

  const lokTembalang: ApiLokasi = { id: "lok-tembalang", nama: "Kec. Tembalang", kota: "Kota Semarang", terpakaiCount: 2 };
  const lokBanyumanik: ApiLokasi = { id: "lok-banyumanik", nama: "Kec. Banyumanik", kota: "Kota Semarang", terpakaiCount: 3 };
  const lokTengah: ApiLokasi = { id: "lok-tengah", nama: "Kec. Semarang Tengah", kota: "Kota Semarang", terpakaiCount: 3 };
  const lokPedurungan: ApiLokasi = { id: "lok-pedurungan", nama: "Kec. Pedurungan", kota: "Kota Semarang", terpakaiCount: 2 };
  const lokGunungpati: ApiLokasi = { id: "lok-gunungpati", nama: "Kec. Gunungpati", kota: "Kota Semarang", terpakaiCount: 2 };

  const umkms: ApiUmkm[] = [
    {
      id: "umkm-senja",
      penggunaId: "usr-andi",
      slug: "",
      namaUsaha: "Kedai Kopi & Roti Senja",
      deskripsi: "Kedai kopi susu gula aren rumahan dan roti panggang hangat yang sedang menaikkan tampilan kemasan dan katalog digital.",
      kategoriId: katKopi.id,
      lokasiId: lokTembalang.id,
      alamatLengkap: "Jl. Banjarsari Selatan No. 18, Kec. Tembalang",
      jamBuka: "",
      kontak: "081234567890",
      fotoSampul: "/images/hero-umkm-kopi.jpg",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: "usr-andi", nama: "Andi Prasetyo", email: "andi@kopisenja.id", peran: "UMKM" },
      kategori: katKopi,
      lokasi: lokTembalang,
    },
    {
      id: "umkm-sambal",
      penggunaId: "usr-sari",
      slug: "",
      namaUsaha: "Dapur Sambal Bu Sari",
      deskripsi: "Produsen sambal botol rumahan tanpa pengawet yang siap masuk rak oleh-oleh dan toko modern.",
      kategoriId: katKuliner.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Karangrejo Raya No. 42, Kec. Banyumanik",
      jamBuka: "",
      kontak: "081228899001",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: "usr-sari", nama: "Sari Hartati", email: "sari@sambalnusarasa.id", peran: "UMKM" },
      kategori: katKuliner,
      lokasi: lokBanyumanik,
    },
    {
      id: "umkm-tenun",
      penggunaId: "usr-laras",
      slug: "",
      namaUsaha: "Tenun Bumi Wastra",
      deskripsi: "Busana linen harian dan kain tenun ikat pewarna alam buatan pengrajin lokal Semarang.",
      kategoriId: katFashion.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Sriwijaya No. 114, Kec. Semarang Tengah",
      jamBuka: "",
      kontak: "081355667788",
      fotoSampul: "/images/umkm-batik-tenun.jpg",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: "usr-laras", nama: "Larasati Ningrum", email: "laras@tenunbumi.id", peran: "UMKM" },
      kategori: katFashion,
      lokasi: lokTengah,
    },
    {
      id: "umkm-kriya",
      penggunaId: "usr-hendra",
      slug: "",
      namaUsaha: "Anyam Kriya Joglo",
      deskripsi: "Kerajinan tas tote kanvas celup alam, dompet kulit jahit tangan, dan anyaman rotan untuk suvenir.",
      kategoriId: katKriya.id,
      lokasiId: lokGunungpati.id,
      alamatLengkap: "Jl. Raya Sekaran No. 9, Kec. Gunungpati",
      jamBuka: "",
      kontak: "085711223344",
      fotoSampul: "/images/umkm-kriya-fashion.jpg",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: "usr-hendra", nama: "Hendra Kusuma", email: "hendra@anyamkriya.id", peran: "UMKM" },
      kategori: katKriya,
      lokasi: lokGunungpati,
    },
    {
      id: "umkm-keripik",
      penggunaId: "usr-dewi",
      slug: "",
      namaUsaha: "Keripik Nusantara Bu Dewi",
      deskripsi: "Keripik tempe sagu dan singkong balado rumahan yang sedang mengurus peremajaan label kemasan.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Majapahit No. 210, Kec. Pedurungan",
      jamBuka: "",
      kontak: "085811220099",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: "usr-dewi", nama: "Dewi Lestari", email: "dewi@keripiknusa.id", peran: "UMKM" },
      kategori: katKuliner,
      lokasi: lokPedurungan,
    },
  ];

  const kreators: ApiKreator[] = [
    {
      id: "kr-rina",
      penggunaId: "usr-rina",
      namaStudio: "Studio Karsa Rina",
      bio: "Fotografer produk kuliner & kriya dengan pencahayaan alami serta penata gaya kemasan UMKM.",
      kategoriId: katFoto.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 180000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081299001122",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-rina", nama: "Rina Wulandari", email: "rina@studiokarsa.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokTembalang,
      portofolio: [
        {
          id: "pf-rina-1",
          kreatorId: "kr-rina",
          judul: "Sesi Foto Menu Kopi & Roti Pagi",
          ringkasan: "12 foto resolusi tinggi dengan cahaya jendela alami untuk katalog dan Instagram.",
          gambar: "/images/hero-umkm-kopi.jpg",
          tahun: 2026,
        },
        {
          id: "pf-rina-2",
          kreatorId: "kr-rina",
          judul: "Penataan Produk Keramik & Tenun",
          ringkasan: "Foto katalog dengan latar netral dan detail tekstur bahan.",
          gambar: "/images/creator-studio-session.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-bima",
      penggunaId: "usr-bima",
      namaStudio: "Bima Lensa Produk",
      bio: "Spesialis foto katalog bersih, minuman dingin, dan komposisi produk pangan siap jual.",
      kategoriId: katFoto.id,
      lokasiId: lokTengah.id,
      hargaMulai: 220000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.8,
      kontak: "081344556677",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-bima", nama: "Bima Sakti Nugroho", email: "bima@bimalensa.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokTengah,
      portofolio: [
        {
          id: "pf-bima-1",
          kreatorId: "kr-bima",
          judul: "Katalog Toples Sambal & Bumbu Dapur",
          ringkasan: "Pengambilan sudut atas dan detail tekstur sambal tanpa pantulan kaca.",
          gambar: "/images/umkm-kuliner-sambal.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-tara",
      penggunaId: "usr-tara",
      namaStudio: "Tara Aksara Kemasan",
      bio: "Desainer identitas merek, logo, dan stiker kemasan pouch kraft untuk UMKM pangan dan kopi.",
      kategoriId: katDesain.id,
      lokasiId: lokTengah.id,
      hargaMulai: 200000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081233994455",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-tara", nama: "Tara Kusumawati", email: "tara@taraaksara.id", peran: "KREATOR" },
      kategori: katDesain,
      lokasi: lokTengah,
      portofolio: [
        {
          id: "pf-tara-1",
          kreatorId: "kr-tara",
          judul: "Rebranding Pouch Kopi & Label Roti",
          ringkasan: "Desain logo minimalis dan stiker kemasan siap cetak untuk kedai lokal.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-nadia",
      penggunaId: "usr-nadia",
      namaStudio: "Nadia Konten Lokal",
      bio: "Kreator konten video pendek Reels/TikTok dan copywriting promosi khusus usaha lokal.",
      kategoriId: katKonten.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 175000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.7,
      kontak: "085644221188",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-nadia", nama: "Nadia Putri Rahma", email: "nadia@nadiakonten.id", peran: "KREATOR" },
      kategori: katKonten,
      lokasi: lokBanyumanik,
      portofolio: [
        {
          id: "pf-nadia-1",
          kreatorId: "kr-nadia",
          judul: "Seri Video Reels Kedai & Kriya Semarang",
          ringkasan: "Video vertikal 30 detik dengan storytelling proses pembuatan produk lokal.",
          gambar: "/images/kreator-video-reels.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-sari",
      penggunaId: "usr-sarivisual",
      namaStudio: "Sari Visual Lokal",
      bio: "Membantu UMKM pemula memiliki foto produk dan katalog rapi dengan anggaran ramah pemula.",
      kategoriId: katFoto.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 140000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "085677889900",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-sarivisual", nama: "Sari Amalia", email: "sari@sarivisual.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokBanyumanik,
      portofolio: [
        {
          id: "pf-sari-1",
          kreatorId: "kr-sari",
          judul: "Koleksi Foto Tote Bag & Kriya Rotan",
          ringkasan: "8 foto gaya hidup di permukaan kayu dan linen untuk katalog online.",
          gambar: "/images/umkm-kriya-fashion.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-gilang",
      penggunaId: "usr-gilang",
      namaStudio: "Reka Gilang Digital",
      bio: "Pembuat katalog PDF interaktif, menu QR, dan profil usaha digital untuk UMKM kuliner & kriya.",
      kategoriId: katWeb.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 210000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.8,
      kontak: "081922334455",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-gilang", nama: "Gilang Ramadhan", email: "gilang@rekagilang.id", peran: "KREATOR" },
      kategori: katWeb,
      lokasi: lokPedurungan,
      portofolio: [
        {
          id: "pf-gilang-1",
          kreatorId: "kr-gilang",
          judul: "Katalog Digital & Menu QR Kedai Kopi",
          ringkasan: "Desain katalog produk rapi lengkap dengan tombol pesan WhatsApp dan poster QR meja.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-farhan",
      penggunaId: "usr-farhan",
      namaStudio: "Farhan Media Kreatif",
      bio: "Videografer profil usaha dan dokumentasi proses produksi pengrajin lokal.",
      kategoriId: katKonten.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 300000,
      estimasiHari: 5,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "082199887766",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      pengguna: { id: "usr-farhan", nama: "Farhan Hakim", email: "farhan@farhanmedia.id", peran: "KREATOR" },
      kategori: katKonten,
      lokasi: lokGunungpati,
      portofolio: [
        {
          id: "pf-farhan-1",
          kreatorId: "kr-farhan",
          judul: "Video Profil Pengrajin Kayu Gunungpati",
          ringkasan: "Dokumentasi singkat 60 detik cerita di balik karya pengrajin lokal.",
          gambar: "/images/umkm-kriya-fashion.jpg",
          tahun: 2026,
        },
      ],
    },
  ];

  const layanan: ApiLayananKreator[] = [
    {
      id: "lay-rina-1",
      kreatorId: "kr-rina",
      judul: "Foto Katalog 10 Menu Kuliner & Minuman",
      deskripsi: "Cocok untuk UMKM kafe, roti, dan kuliner yang ingin tampil profesional di katalog & sosmed.",
      deliverables: "10 foto edit warna natural, format rasio 1:1 & 4:5, file siap unggah",
      harga: 180000,
      estimasiHari: 3,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-01T08:00:00Z",
    },
    {
      id: "lay-rina-2",
      kreatorId: "kr-rina",
      judul: "Paket Foto Produk + Styling Kemasan",
      deskripsi: "Pemotretan 15 produk lengkap dengan properti kayu/linen agar kemasan terlihat premium.",
      deliverables: "15 foto produk ber-styling, 3 foto banner promosi, bebas revisi warna 2x",
      harga: 320000,
      estimasiHari: 4,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-02T08:00:00Z",
    },
    {
      id: "lay-bima-1",
      kreatorId: "kr-bima",
      judul: "Foto Katalog Kilat 2 Hari (8 Produk)",
      deskripsi: "Solusi cepat untuk UMKM yang segera meluncurkan menu atau kemasan baru.",
      deliverables: "8 foto latar bersih + 4 foto detail tekstur, selesai dalam 48 jam",
      harga: 220000,
      estimasiHari: 2,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-02T09:00:00Z",
    },
    {
      id: "lay-tara-1",
      kreatorId: "kr-tara",
      judul: "Desain Logo UMKM + Panduan Warna",
      deskripsi: "Bangun identitas usaha yang mudah diingat pembeli, lengkap dengan file cetak & digital.",
      deliverables: "2 konsep logo awal, file PNG/SVG/PDF siap cetak, palet warna & tipografi",
      harga: 200000,
      estimasiHari: 4,
      jumlahRevisi: 3,
      aktif: true,
      dibuatPada: "2026-12-03T08:00:00Z",
    },
    {
      id: "lay-tara-2",
      kreatorId: "kr-tara",
      judul: "Desain Stiker & Pouch Kemasan UMKM",
      deskripsi: "Layout kemasan depan-belakang lengkap dengan tabel komposisi, PIRT, dan QR kontak.",
      deliverables: "File siap cetak CMYK (PDF/AI), 2 variasi ukuran label, mockup 3D kemasan",
      harga: 275000,
      estimasiHari: 3,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-03T10:00:00Z",
    },
    {
      id: "lay-nadia-1",
      kreatorId: "kr-nadia",
      judul: "Paket 3 Video Reels Promosi Produk",
      deskripsi: "Video pendek vertikal lengkap dengan teks hook, musik tren, dan caption jualan.",
      deliverables: "3 video vertikal HD 15-30 detik, 3 draft caption + hashtag lokal",
      harga: 250000,
      estimasiHari: 4,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-04T08:00:00Z",
    },
    {
      id: "lay-sari-1",
      kreatorId: "kr-sari",
      judul: "Foto Produk Hemat UMKM Pemula (6 Produk)",
      deskripsi: "Pilihan paling terjangkau untuk UMKM baru yang ingin foto katalog bersih dan terang.",
      deliverables: "6 foto edit rapi, rasio persegi & vertikal, kirim lewat Google Drive",
      harga: 140000,
      estimasiHari: 4,
      jumlahRevisi: 1,
      aktif: true,
      dibuatPada: "2026-12-04T09:00:00Z",
    },
    {
      id: "lay-gilang-1",
      kreatorId: "kr-gilang",
      judul: "Desain Katalog Digital PDF + Poster Menu QR",
      deskripsi: "Memudahkan pelanggan melihat seluruh daftar produk dan harga lewat scan QR di kasir.",
      deliverables: "Katalog PDF mobile-friendly (maks 15 produk), desain standee QR siap cetak",
      harga: 210000,
      estimasiHari: 3,
      jumlahRevisi: 2,
      aktif: true,
      dibuatPada: "2026-12-05T08:00:00Z",
    },
  ];

  const briefs: ApiPermintaanJasa[] = [
    {
      id: "pmj-selesai-1",
      umkmId: "umkm-senja",
      tipe: "PAKET_LANGSUNG",
      layananId: "lay-rina-1",
      kategoriJasa: "Foto Produk",
      deskripsi: "Foto 10 menu kopi susu gula aren dan roti panggang pagi untuk profil katalog baru.",
      anggaranMaks: 180000,
      tenggatHari: 3,
      status: "SELESAI",
      kreatorTerpilihId: "kr-rina",
      dibuatPada: "2026-12-05T09:00:00Z",
    },
    {
      id: "pmj-brief-andi",
      umkmId: "umkm-senja",
      tipe: "BRIEF",
      layananId: null,
      kategoriJasa: "Foto Produk",
      deskripsi: "Butuh foto produk kemasan biji kopi house blend 250g dan paket hampers roti untuk promo akhir bulan.",
      anggaranMaks: 250000,
      tenggatHari: 4,
      status: "MENINJAU",
      kreatorTerpilihId: null,
      dibuatPada: "2026-12-10T09:00:00Z",
    },
    {
      id: "pmj-aktif-sari",
      umkmId: "umkm-sambal",
      tipe: "PAKET_LANGSUNG",
      layananId: "lay-tara-2",
      kategoriJasa: "Desain Logo & Kemasan",
      deskripsi: "Pesan paket desain stiker botol sambal 200g (3 varian rasa: Bawang, Cumi, Terasi) siap cetak.",
      anggaranMaks: 275000,
      tenggatHari: 3,
      status: "DIPILIH",
      kreatorTerpilihId: "kr-tara",
      dibuatPada: "2026-12-12T10:00:00Z",
    },
    {
      id: "pmj-brief-tenun",
      umkmId: "umkm-tenun",
      tipe: "BRIEF",
      layananId: null,
      kategoriJasa: "Konten Promosi",
      deskripsi: "Mencari kreator lokal untuk membuat 3 video Reels pengenalan koleksi kemeja linen tenun ikat indigo.",
      anggaranMaks: 300000,
      tenggatHari: 5,
      status: "MENINJAU",
      kreatorTerpilihId: null,
      dibuatPada: "2026-12-14T11:00:00Z",
    },
  ];

  const penawaran: ApiPenawaranJasa[] = [
    {
      id: "pnw-andi-bima",
      permintaanId: "pmj-brief-andi",
      kreatorId: "kr-bima",
      hargaTawaran: 230000,
      estimasiHari: 2,
      pesanProposal: "Siap kerjakan dalam 2 hari dengan lighting studio bersih plus 3 foto detail tekstur biji kopi.",
      status: "MENUNGGU",
      dibuatPada: "2026-12-11T08:00:00Z",
    },
    {
      id: "pnw-andi-sari",
      permintaanId: "pmj-brief-andi",
      kreatorId: "kr-sari",
      hargaTawaran: 165000,
      estimasiHari: 4,
      pesanProposal: "Anggaran hemat untuk 10 foto gaya hidup dengan properti kayu alami, sudah termasuk 1x revisi warna.",
      status: "MENUNGGU",
      dibuatPada: "2026-12-11T09:00:00Z",
    },
  ];

  const historiKerja: ApiHistoriKerja[] = [
    {
      id: "his-1",
      permintaanId: "pmj-selesai-1",
      umkmId: "umkm-senja",
      kreatorId: "kr-rina",
      selesai: true,
      rating: 5,
      catatan: "Hasil foto cerah natural, rapi, dan selesai tepat 3 hari. Penjualan paket kopi naik!",
      dicatatPada: "2026-12-08T15:00:00Z",
    },
  ];

  return {
    kategoris: [katKuliner, katKopi, katFashion, katKriya, katDesain, katFoto, katKonten, katWeb],
    lokasis: [lokTembalang, lokBanyumanik, lokTengah, lokPedurungan, lokGunungpati],
    umkms,
    kreators,
    layanan,
    briefs,
    penawaran,
    historiKerja,
    registeredAccounts: [],
  };
}

let store: ShowcaseStore = createInitialStore();

export function resetShowcaseStoreForTests() {
  store = createInitialStore();
}

function hydrateBrief(b: ApiPermintaanJasa): ApiPermintaanJasa {
  const umkm = store.umkms.find((u) => u.id === b.umkmId);
  const kreator = b.kreatorTerpilihId
    ? store.kreators.find((k) => k.id === b.kreatorTerpilihId)
    : undefined;
  const lay = b.layananId ? store.layanan.find((l) => l.id === b.layananId) : undefined;
  const offers = store.penawaran
    .filter((p) => p.permintaanId === b.id)
    .map((p) => ({ ...p, kreator: store.kreators.find((k) => k.id === p.kreatorId) }));
  const hist = store.historiKerja.filter((h) => h.permintaanId === b.id);
  return {
    ...b,
    umkm,
    kreatorTerpilih: kreator,
    layanan: lay,
    penawaran: offers,
    historiKerja: hist,
    jumlahPenawaran: offers.length,
  };
}

function findUmkmBySession(sess: SessionPayload): ApiUmkm | undefined {
  return store.umkms.find(
    (u) =>
      u.penggunaId === sess.userId ||
      u.pengguna?.email.toLowerCase() === sess.email.toLowerCase()
  );
}

function findKreatorBySession(sess: SessionPayload): ApiKreator | undefined {
  return store.kreators.find(
    (k) =>
      k.penggunaId === sess.userId ||
      k.pengguna?.email.toLowerCase() === sess.email.toLowerCase()
  );
}

export function authenticateShowcaseAccount(
  email: string,
  password: string
): ShowcaseDemoAccount | null {
  const normalized = email.trim().toLowerCase();
  const reg = store.registeredAccounts.find((a) => a.email.toLowerCase() === normalized);
  if (reg) {
    return reg.password === password
      ? { id: reg.id, nama: reg.nama, email: reg.email, peran: reg.peran }
      : null;
  }
  if (password !== DEMO_PASSWORD) return null;
  return BASE_DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === normalized) || null;
}

export function buildShowcaseMe(emailOrRole: string): ApiMeResponse {
  const key = emailOrRole.trim().toLowerCase();
  const acc =
    store.registeredAccounts.find((a) => a.email.toLowerCase() === key) ||
    BASE_DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === key || a.peran.toLowerCase() === key
    ) ||
    BASE_DEMO_ACCOUNTS[0];

  if (acc.peran === "UMKM") {
    const umkm =
      store.umkms.find(
        (u) => u.penggunaId === acc.id || u.pengguna?.email.toLowerCase() === acc.email.toLowerCase()
      ) ?? store.umkms[0];
    return {
      ...acc,
      workspace: {
        role: "UMKM",
        mode: "PEMBELI",
        homePath: "/umkm",
        verified: umkm?.statusVerifikasi === "TERVERIFIKASI",
      },
      umkm,
      kreator: null,
      admin: null,
    };
  }
  if (acc.peran === "KREATOR") {
    const kreator =
      store.kreators.find(
        (k) => k.penggunaId === acc.id || k.pengguna?.email.toLowerCase() === acc.email.toLowerCase()
      ) ?? store.kreators[0];
    return {
      ...acc,
      workspace: {
        role: "KREATOR",
        mode: "PENJUAL",
        homePath: "/kreator",
        verified: kreator?.statusVerifikasi === "TERVERIFIKASI",
      },
      umkm: null,
      kreator: {
        ...kreator,
        layanan: store.layanan.filter((l) => l.kreatorId === kreator.id),
      },
      admin: null,
    };
  }
  return {
    ...acc,
    workspace: {
      role: "ADMIN",
      mode: "KURATOR",
      homePath: "/admin",
      verified: true,
    },
    umkm: null,
    kreator: null,
    admin: { id: "adm-1", penggunaId: acc.id, jabatan: "Koordinator Kurasi & Verifikasi" },
  };
}

export function registerShowcaseAccount(
  body: Record<string, unknown>
):
  | { account: ShowcaseDemoAccount; me: ApiMeResponse }
  | { error: string; status: number } {
  const nama = String(body.nama || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const peran = String(body.peran || "").toUpperCase();
  const namaUsahaAtauStudio = String(body.namaUsahaAtauStudio || "").trim();
  const kategoriId = String(body.kategori || "").trim();
  const lokasiId = String(body.area || "").trim();
  const kontak = String(body.kontak || "").trim();

  if (!nama || !email || password.length < 8 || !namaUsahaAtauStudio || !kategoriId || !lokasiId) {
    return { error: "Data pendaftaran belum lengkap.", status: 400 };
  }
  if (peran !== "UMKM" && peran !== "KREATOR") {
    return { error: "Peran harus berupa UMKM atau KREATOR.", status: 400 };
  }
  const exists =
    BASE_DEMO_ACCOUNTS.some((a) => a.email.toLowerCase() === email) ||
    store.registeredAccounts.some((a) => a.email.toLowerCase() === email);
  if (exists) {
    return { error: "Email sudah terdaftar. Silakan gunakan email lain.", status: 409 };
  }

  const userId = `usr-${Date.now()}`;
  const account: ShowcaseDemoAccount = { id: userId, nama, email, peran };
  store.registeredAccounts.push({ ...account, password });

  const kat = store.kategoris.find((k) => k.id === kategoriId) ?? store.kategoris[0];
  const lok = store.lokasis.find((l) => l.id === lokasiId) ?? store.lokasis[0];

  if (peran === "UMKM") {
    const umkm: ApiUmkm = {
      id: `umkm-${Date.now()}`,
      penggunaId: userId,
      slug: "",
      namaUsaha: namaUsahaAtauStudio,
      deskripsi: "Profil usaha UMKM yang siap naik level bersama kreator lokal.",
      kategoriId: kat.id,
      lokasiId: lok.id,
      alamatLengkap: "-",
      jamBuka: "",
      kontak,
      fotoSampul: "/images/hero-umkm-kopi.jpg",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: account,
      kategori: kat,
      lokasi: lok,
    };
    store.umkms = [umkm, ...store.umkms];
  } else {
    const kreator: ApiKreator = {
      id: `kr-${Date.now()}`,
      penggunaId: userId,
      namaStudio: namaUsahaAtauStudio,
      bio: "Kreator lokal siap bermitra dengan UMKM.",
      kategoriId: kat.id,
      lokasiId: lok.id,
      hargaMulai: 150000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak,
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      pengguna: account,
      kategori: kat,
      lokasi: lok,
      portofolio: [],
      layanan: [],
    };
    store.kreators = [kreator, ...store.kreators];
  }

  return { account, me: buildShowcaseMe(email) };
}

type FallbackResponse = { status: number; data?: unknown; message?: string; error?: string };

function verifyShowcaseRole(
  token: string | undefined,
  allowedRoles?: UserRole[],
  requireVerified = false
): { session: SessionPayload } | { error: FallbackResponse } {
  if (!token) {
    return { error: { status: 401, error: "Sesi login diperlukan." } };
  }
  const session = decodeSessionToken(token);
  if (!session) {
    return { error: { status: 401, error: "Token sesi tidak valid atau kedaluwarsa." } };
  }
  if (allowedRoles && !allowedRoles.includes(session.peran)) {
    return { error: { status: 403, error: "Akses ditolak untuk peran Anda." } };
  }
  if (requireVerified) {
    if (session.peran === "UMKM") {
      const u = findUmkmBySession(session);
      if (!u || u.statusVerifikasi !== "TERVERIFIKASI") {
        return { error: { status: 403, error: "Akun UMKM Anda belum terverifikasi oleh kurator." } };
      }
    } else if (session.peran === "KREATOR") {
      const k = findKreatorBySession(session);
      if (!k || k.statusVerifikasi !== "TERVERIFIKASI") {
        return { error: { status: 403, error: "Akun Kreator Anda belum terverifikasi oleh kurator." } };
      }
    }
  }
  return { session };
}

function buildDampakStats(): ApiDampakStats {
  const verifiedUmkms = store.umkms.filter((u) => u.statusVerifikasi === "TERVERIFIKASI");
  const pendingUmkms = store.umkms.filter((u) => u.statusVerifikasi === "MENUNGGU");
  const verifiedKreators = store.kreators.filter((k) => k.statusVerifikasi === "TERVERIFIKASI");
  const activeGigs = store.layanan.filter((l) => {
    const kr = store.kreators.find((k) => k.id === l.kreatorId);
    return l.aktif && kr?.statusVerifikasi === "TERVERIFIKASI";
  });
  const fulfilled = store.briefs.filter((b) =>
    ["DIPILIH", "DIKERJAKAN", "SELESAI"].includes(b.status)
  );
  const completed = store.historiKerja.filter((h) => h.selesai);
  const cancelled = store.historiKerja.filter((h) => !h.selesai);
  const avgRating =
    completed.length > 0
      ? Math.round(
          (completed.reduce((acc, h) => acc + h.rating, 0) / completed.length) * 10
        ) / 10
      : 0;

  return {
    totalUmkmTerverifikasi: verifiedUmkms.length,
    totalUmkmMenunggu: pendingUmkms.length,
    totalKreatorTerverifikasi: verifiedKreators.length,
    totalPaketJasa: activeGigs.length,
    totalBrief: store.briefs.length,
    totalBriefTerpenuhi: fulfilled.length,
    totalKolaborasiSelesai: completed.length,
    rataRataRating: avgRating,
    totalUmkmVerified: verifiedUmkms.length,
    totalUmkmPending: pendingUmkms.length,
    totalKreatorVerified: verifiedKreators.length,
    totalBriefs: store.briefs.length,
    fulfilledBriefs: fulfilled.length,
    totalDecisions: 0,
    adheredDecisions: 0,
    totalEstimasiStok: 0,
    collaborationStats: {
      totalRecorded: store.historiKerja.length,
      completed: completed.length,
      cancelled: cancelled.length,
      avgRating,
    },
    umkms: verifiedUmkms,
    kreators: verifiedKreators,
  };
}

export function resolveShowcaseEndpoint(
  method: string,
  endpoint: string,
  body?: Record<string, unknown> | null,
  token?: string
): FallbackResponse | null {
  if (process.env.DISABLE_OFFLINE_SHOWCASE === "true") {
    return null;
  }

  const upperMethod = method.toUpperCase();
  const urlObj = new URL(endpoint.startsWith("http") ? endpoint : `http://local${endpoint}`);
  const pathname =
    urlObj.pathname.replace(/^\/api\/v1/, "").replace(/^\/v1/, "").replace(/\/+$/, "") || "/";
  const sp = urlObj.searchParams;

  // 1. Public Master & Dampak
  if (upperMethod === "GET" && pathname === "/master/kategori") {
    const untuk = sp.get("untuk");
    return {
      status: 200,
      data: untuk ? store.kategoris.filter((k) => k.untuk === untuk) : store.kategoris,
    };
  }
  if (upperMethod === "GET" && pathname === "/master/lokasi") {
    return { status: 200, data: store.lokasis };
  }
  if (upperMethod === "GET" && pathname === "/dampak") {
    return { status: 200, data: buildDampakStats() };
  }

  // 2. Public Jasa Catalog & Kreator Detail (/jasa/*)
  if (upperMethod === "GET" && pathname === "/jasa") {
    const q = (sp.get("q") || "").trim().toLowerCase();
    const kat = sp.get("kategori") || "";
    const lok = sp.get("lokasi") || "";
    const maxHarga = Number(sp.get("maxHarga") || 0);

    const list = store.layanan
      .map((l) => ({
        ...l,
        kreator: store.kreators.find((k) => k.id === l.kreatorId),
      }))
      .filter((l) => {
        if (!l.aktif || l.kreator?.statusVerifikasi !== "TERVERIFIKASI") return false;
        if (kat && l.kreator.kategori?.slug !== kat && l.kreator.kategoriId !== kat) return false;
        if (lok && l.kreator.lokasiId !== lok) return false;
        if (maxHarga > 0 && l.harga > maxHarga) return false;
        if (q) {
          const hay = `${l.judul} ${l.deskripsi} ${l.kreator.namaStudio}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.kreator?.ratingHistori ?? 0) - (a.kreator?.ratingHistori ?? 0) || a.harga - b.harga);

    return { status: 200, data: list };
  }

  if (upperMethod === "GET" && pathname === "/jasa/kreator") {
    const kat = sp.get("kategori") || "";
    const lok = sp.get("lokasi") || "";
    const filtered = store.kreators
      .filter((k) => {
        if (k.statusVerifikasi !== "TERVERIFIKASI") return false;
        if (kat && kat !== "semua" && k.kategori?.slug !== kat && k.kategoriId !== kat) return false;
        if (lok && lok !== "semua" && k.lokasiId !== lok) return false;
        return true;
      })
      .map((k) => ({ ...k, layanan: store.layanan.filter((l) => l.kreatorId === k.id && l.aktif) }));
    return { status: 200, data: filtered };
  }

  const jasaKrLayananMatch = pathname.match(/^\/jasa\/kreator\/([^/]+)\/layanan$/);
  if (upperMethod === "GET" && jasaKrLayananMatch) {
    const krId = decodeURIComponent(jasaKrLayananMatch[1]);
    const kr = store.kreators.find((k) => k.id === krId && k.statusVerifikasi === "TERVERIFIKASI");
    if (!kr) return { status: 404, error: "Kreator tidak ditemukan atau belum terverifikasi." };
    return {
      status: 200,
      data: store.layanan.filter((l) => l.kreatorId === kr.id && l.aktif).sort((a, b) => a.harga - b.harga),
    };
  }

  const jasaKrDetailMatch = pathname.match(/^\/jasa\/kreator\/([^/]+)$/);
  if (upperMethod === "GET" && jasaKrDetailMatch) {
    const krId = decodeURIComponent(jasaKrDetailMatch[1]);
    const kr = store.kreators.find((k) => k.id === krId && k.statusVerifikasi === "TERVERIFIKASI");
    if (!kr) return { status: 404, error: "Kreator tidak ditemukan atau belum terverifikasi." };
    const ulasan = store.historiKerja
      .filter((h) => h.kreatorId === kr.id && h.selesai)
      .map((h) => {
        const u = store.umkms.find((item) => item.id === h.umkmId);
        return {
          ...h,
          umkm: u ? { id: u.id, namaUsaha: u.namaUsaha, lokasiId: u.lokasiId } : undefined,
        };
      });
    return {
      status: 200,
      data: {
        kreator: { ...kr, layanan: store.layanan.filter((l) => l.kreatorId === kr.id && l.aktif) },
        totalSelesai: ulasan.length,
        totalUlasan: ulasan.length,
        ulasan,
      },
    };
  }

  // 3. Auth /me & /ajukan-ulang
  if (upperMethod === "GET" && pathname === "/auth/me") {
    const auth = verifyShowcaseRole(token);
    if ("error" in auth) return auth.error;
    return { status: 200, data: buildShowcaseMe(auth.session.email || auth.session.peran) };
  }

  if (upperMethod === "POST" && pathname === "/auth/ajukan-ulang") {
    const auth = verifyShowcaseRole(token, ["UMKM", "KREATOR"]);
    if ("error" in auth) return auth.error;
    const namaBaru = String(body?.namaUsahaAtauStudio || "").trim();
    const deskripsiBaru = String(body?.deskripsi || "").trim();
    const kontakBaru = String(body?.kontak || "").trim();

    if (auth.session.peran === "UMKM") {
      const umkm = findUmkmBySession(auth.session);
      if (!umkm) return { status: 404, error: "Profil UMKM tidak ditemukan." };
      if (umkm.statusVerifikasi !== "DITOLAK") {
        return { status: 400, error: "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator." };
      }
      Object.assign(umkm, {
        statusVerifikasi: "MENUNGGU",
        catatanAdmin: null,
        ...(namaBaru ? { namaUsaha: namaBaru } : {}),
        ...(deskripsiBaru ? { deskripsi: deskripsiBaru } : {}),
        ...(kontakBaru ? { kontak: kontakBaru } : {}),
      });
      return { status: 200, data: umkm, message: "Perbaikan profil UMKM dikirim kembali ke antrean kurasi." };
    }

    const kr = findKreatorBySession(auth.session);
    if (!kr) return { status: 404, error: "Profil kreator tidak ditemukan." };
    if (kr.statusVerifikasi !== "DITOLAK") {
      return { status: 400, error: "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator." };
    }
    Object.assign(kr, {
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      ...(namaBaru ? { namaStudio: namaBaru } : {}),
      ...(deskripsiBaru ? { bio: deskripsiBaru } : {}),
      ...(kontakBaru ? { kontak: kontakBaru } : {}),
    });
    return { status: 200, data: kr, message: "Perbaikan profil kreator dikirim kembali ke antrean kurasi." };
  }

  // 4. Protected UMKM routes (UMKM + TERVERIFIKASI)
  if (pathname.startsWith("/umkm/")) {
    const auth = verifyShowcaseRole(token, ["UMKM"], true);
    if ("error" in auth) return auth.error;
    const umkm = findUmkmBySession(auth.session) ?? store.umkms[0];

    if (upperMethod === "GET" && pathname === "/umkm/dashboard") {
      const mine = store.briefs.filter((b) => b.umkmId === umkm.id).map(hydrateBrief);
      const dash: ApiUmkmDashboard = {
        umkm,
        ringkasan: {
          briefTerbuka: mine.filter((b) => b.status === "MENINJAU").length,
          pesananBerjalan: mine.filter((b) => b.status === "DIPILIH" || b.status === "DIKERJAKAN").length,
          pesananSelesai: mine.filter((b) => b.status === "SELESAI").length,
        },
        pesananTerbaru: mine.slice(0, 15),
        productCount: 0,
        supplierCount: 0,
        activeBriefs: mine,
        recentLogs: [],
      };
      return { status: 200, data: dash };
    }

    if (upperMethod === "PATCH" && pathname === "/umkm/profil") {
      if (body?.namaUsaha) umkm.namaUsaha = String(body.namaUsaha).trim();
      if (body?.deskripsi) umkm.deskripsi = String(body.deskripsi).trim();
      if (body?.alamatLengkap) umkm.alamatLengkap = String(body.alamatLengkap).trim();
      if (body?.kontak) umkm.kontak = String(body.kontak).trim();
      if (body?.fotoSampul) umkm.fotoSampul = String(body.fotoSampul).trim();
      if (body?.kategoriId) {
        const k = store.kategoris.find((x) => x.id === String(body.kategoriId));
        if (k) {
          umkm.kategoriId = k.id;
          umkm.kategori = k;
        }
      }
      if (body?.lokasiId) {
        const l = store.lokasis.find((x) => x.id === String(body.lokasiId));
        if (l) {
          umkm.lokasiId = l.id;
          umkm.lokasi = l;
        }
      }
      return { status: 200, data: umkm };
    }

    if (upperMethod === "GET" && pathname === "/umkm/permintaan-jasa") {
      return {
        status: 200,
        data: store.briefs.filter((b) => b.umkmId === umkm.id).map(hydrateBrief),
      };
    }

    if (upperMethod === "POST" && pathname === "/umkm/permintaan-jasa") {
      const layananId = String(body?.layananId || "").trim();
      if (layananId) {
        const lay = store.layanan.find((l) => l.id === layananId && l.aktif);
        if (!lay) return { status: 404, error: "Paket jasa tidak ditemukan atau sedang nonaktif." };
        const kr = store.kreators.find((k) => k.id === lay.kreatorId);
        if (!kr || kr.statusVerifikasi !== "TERVERIFIKASI") {
          return { status: 400, error: "Kreator untuk paket jasa ini belum terverifikasi." };
        }
        const order: ApiPermintaanJasa = {
          id: `pmj-${Date.now()}`,
          umkmId: umkm.id,
          tipe: "PAKET_LANGSUNG",
          layananId: lay.id,
          kategoriJasa: String(body?.kategoriJasa || kr.kategori?.nama || "Jasa Kreatif").trim(),
          deskripsi: String(body?.deskripsi || "").trim() || `Pesanan paket: ${lay.judul}`,
          anggaranMaks: lay.harga,
          tenggatHari: lay.estimasiHari,
          status: "DIPILIH",
          kreatorTerpilihId: kr.id,
          dibuatPada: new Date().toISOString(),
        };
        store.briefs = [order, ...store.briefs];
        return {
          status: 201,
          data: { id: order.id, tipe: order.tipe, layananId: lay.id, status: order.status },
          message: "Pesanan paket jasa berhasil dikirim ke kreator.",
        };
      }

      const deskripsi = String(body?.deskripsi || "").trim();
      const anggaranMaks = Number(body?.anggaranMaks || 0);
      const tenggatHari = Number(body?.tenggatHari || 0);
      if (!deskripsi || anggaranMaks <= 0 || tenggatHari <= 0) {
        return { status: 400, error: "Data permintaan jasa tidak lengkap." };
      }
      const brief: ApiPermintaanJasa = {
        id: `pmj-${Date.now()}`,
        umkmId: umkm.id,
        tipe: "BRIEF",
        layananId: null,
        kategoriJasa: String(body?.kategoriJasa || "Foto Produk").trim(),
        deskripsi,
        anggaranMaks,
        tenggatHari,
        status: "MENINJAU",
        kreatorTerpilihId: null,
        dibuatPada: new Date().toISOString(),
      };
      store.briefs = [brief, ...store.briefs];
      return { status: 201, data: { id: brief.id, tipe: brief.tipe, status: brief.status } };
    }

    if (upperMethod === "PATCH" && pathname === "/umkm/permintaan-jasa") {
      const permintaanId = String(body?.permintaanId || "");
      const selesai = Boolean(body?.selesai);
      const rating = Number(body?.rating || 0);
      const catatan = String(body?.catatan || "").trim();
      if (selesai && (rating < 1 || rating > 5)) {
        return { status: 400, error: "Rating hasil kerja selesai harus antara 1 sampai 5." };
      }
      const brief = store.briefs.find((b) => b.id === permintaanId && b.umkmId === umkm.id);
      if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
      if (!brief.kreatorTerpilihId) {
        return { status: 400, error: "Belum ada kreator yang terpilih untuk pekerjaan ini." };
      }
      if (store.historiKerja.some((h) => h.permintaanId === brief.id)) {
        return { status: 409, error: "Hasil kerja sama untuk permintaan ini sudah pernah dicatat." };
      }
      brief.status = selesai ? "SELESAI" : "BATAL";
      store.historiKerja = [
        {
          id: `his-${Date.now()}`,
          permintaanId: brief.id,
          umkmId: umkm.id,
          kreatorId: brief.kreatorTerpilihId,
          selesai,
          rating: selesai ? rating : 0,
          catatan,
          dicatatPada: new Date().toISOString(),
        },
        ...store.historiKerja,
      ];
      const kr = store.kreators.find((k) => k.id === brief.kreatorTerpilihId);
      const krRatings = store.historiKerja.filter(
        (h) => h.kreatorId === brief.kreatorTerpilihId && h.selesai && h.rating > 0
      );
      if (kr && krRatings.length > 0) {
        const avg = krRatings.reduce((acc, h) => acc + h.rating, 0) / krRatings.length;
        kr.ratingHistori = Math.round(avg * 10) / 10;
      }
      return { status: 200, data: null, message: "Status kerja sama dan rating kreator berhasil dicatat." };
    }

    const cancelMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)\/batal$/);
    if (upperMethod === "PATCH" && cancelMatch) {
      const briefId = decodeURIComponent(cancelMatch[1]);
      const brief = store.briefs.find((b) => b.id === briefId && b.umkmId === umkm.id);
      if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
      if (brief.status !== "MENINJAU" || brief.kreatorTerpilihId) {
        return { status: 409, error: "Hanya brief berstatus MENINJAU tanpa kreator terpilih yang dapat dibatalkan." };
      }
      brief.status = "BATAL";
      store.penawaran = store.penawaran.map((p) =>
        p.permintaanId === brief.id ? { ...p, status: "DITOLAK" } : p
      );
      return { status: 200, data: hydrateBrief(brief) };
    }

    const briefOffersMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)\/penawaran$/);
    if (upperMethod === "GET" && briefOffersMatch) {
      const briefId = decodeURIComponent(briefOffersMatch[1]);
      const brief = store.briefs.find((b) => b.id === briefId && b.umkmId === umkm.id);
      if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
      return {
        status: 200,
        data: store.penawaran
          .filter((p) => p.permintaanId === brief.id)
          .map((p) => ({ ...p, kreator: store.kreators.find((k) => k.id === p.kreatorId) })),
      };
    }

    const acceptOfferMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)\/terima-penawaran$/);
    if (upperMethod === "POST" && acceptOfferMatch) {
      const briefId = decodeURIComponent(acceptOfferMatch[1]);
      const penawaranId = String(body?.penawaranId || "");
      const brief = store.briefs.find((b) => b.id === briefId && b.umkmId === umkm.id);
      const offer = store.penawaran.find((p) => p.id === penawaranId && p.permintaanId === briefId);
      if (!brief || !offer) return { status: 404, error: "Penawaran atau permintaan jasa tidak ditemukan." };
      if (brief.status !== "MENINJAU" || brief.kreatorTerpilihId) {
        return { status: 409, error: "Permintaan jasa ini sudah memiliki kreator terpilih." };
      }
      brief.kreatorTerpilihId = offer.kreatorId;
      brief.status = "DIPILIH";
      store.penawaran = store.penawaran.map((p) =>
        p.permintaanId === briefId
          ? { ...p, status: p.id === offer.id ? "DITERIMA" : "DITOLAK" }
          : p
      );
      return { status: 200, data: hydrateBrief(brief) };
    }

    const reqDetailMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)$/);
    if (upperMethod === "GET" && reqDetailMatch) {
      const briefId = decodeURIComponent(reqDetailMatch[1]);
      const brief = store.briefs.find((b) => b.id === briefId && b.umkmId === umkm.id);
      if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
      return { status: 200, data: hydrateBrief(brief) };
    }

    return { status: 404, error: "Endpoint UMKM tidak ditemukan." };
  }

  // 5. Protected Kreator routes (KREATOR + TERVERIFIKASI)
  if (pathname.startsWith("/kreator/")) {
    const auth = verifyShowcaseRole(token, ["KREATOR"], true);
    if ("error" in auth) return auth.error;
    const kr = findKreatorBySession(auth.session) ?? store.kreators[0];

    if (upperMethod === "GET" && pathname === "/kreator/dashboard") {
      const assigned = store.briefs
        .filter((b) => b.kreatorTerpilihId === kr.id)
        .map(hydrateBrief);
      const hist = store.historiKerja.filter((h) => h.kreatorId === kr.id);
      const dash: ApiKreatorDashboard = {
        kreator: kr,
        activeBriefs: assigned,
        history: hist,
        opportunityRadar: [
          { lokasiId: "lok-tembalang", lokasiNama: "Kec. Tembalang", kategoriJasa: "Foto Produk", jumlahBrief: 2, kreatorAktif: 1 },
          { lokasiId: "lok-tengah", lokasiNama: "Kec. Semarang Tengah", kategoriJasa: "Konten Promosi", jumlahBrief: 2, kreatorAktif: 0 },
          { lokasiId: "lok-banyumanik", lokasiNama: "Kec. Banyumanik", kategoriJasa: "Desain Logo & Kemasan", jumlahBrief: 1, kreatorAktif: 0 },
        ],
      };
      return { status: 200, data: dash };
    }

    if ((upperMethod === "PATCH" || upperMethod === "PUT") && pathname === "/kreator/profil") {
      if (body?.namaStudio) kr.namaStudio = String(body.namaStudio).trim();
      if (body?.bio) kr.bio = String(body.bio).trim();
      if (body?.hargaMulai && Number(body.hargaMulai) > 0) kr.hargaMulai = Number(body.hargaMulai);
      if (body?.estimasiHari && Number(body.estimasiHari) > 0) kr.estimasiHari = Number(body.estimasiHari);
      if (body?.kapasitasTersedia !== undefined) kr.kapasitasTersedia = Boolean(body.kapasitasTersedia);
      if (body?.kontak) kr.kontak = String(body.kontak).trim();
      if (body?.kategoriId) {
        const k = store.kategoris.find((x) => x.id === String(body.kategoriId));
        if (k) {
          kr.kategoriId = k.id;
          kr.kategori = k;
        }
      }
      if (body?.lokasiId) {
        const l = store.lokasis.find((x) => x.id === String(body.lokasiId));
        if (l) {
          kr.lokasiId = l.id;
          kr.lokasi = l;
        }
      }
      return { status: 200, data: kr };
    }

    if (upperMethod === "POST" && (pathname === "/kreator/portofolio" || pathname === "/kreator/profil")) {
      const item = {
        id: `pf-${Date.now()}`,
        kreatorId: kr.id,
        judul: String(body?.judul || "Karya Portofolio").trim(),
        ringkasan: String(body?.ringkasan || "").trim(),
        gambar: String(body?.gambar || "/images/creator-studio-session.jpg"),
        tahun: Number(body?.tahun || new Date().getFullYear()),
      };
      kr.portofolio = [item, ...(kr.portofolio || [])];
      return { status: 201, data: item };
    }

    const pfMatch = pathname.match(/^\/kreator\/portofolio\/([^/]+)$/);
    if (upperMethod === "DELETE" && pfMatch) {
      const id = decodeURIComponent(pfMatch[1]);
      kr.portofolio = (kr.portofolio || []).filter((p) => p.id !== id);
      return { status: 200, data: null };
    }

    if (upperMethod === "GET" && pathname === "/kreator/layanan") {
      return { status: 200, data: store.layanan.filter((l) => l.kreatorId === kr.id) };
    }

    if (upperMethod === "POST" && pathname === "/kreator/layanan") {
      const item: ApiLayananKreator = {
        id: `lay-${Date.now()}`,
        kreatorId: kr.id,
        judul: String(body?.judul || "").trim(),
        deskripsi: String(body?.deskripsi || "").trim(),
        deliverables: String(body?.deliverables || "").trim(),
        harga: Number(body?.harga || 0),
        estimasiHari: Number(body?.estimasiHari || 0),
        jumlahRevisi: body?.jumlahRevisi !== undefined ? Number(body.jumlahRevisi) : 2,
        aktif: body?.aktif !== undefined ? Boolean(body.aktif) : true,
        dibuatPada: new Date().toISOString(),
      };
      if (!item.judul || !item.deskripsi || !item.deliverables || item.harga <= 0 || item.estimasiHari <= 0) {
        return { status: 400, error: "Data paket layanan belum lengkap." };
      }
      store.layanan = [item, ...store.layanan];
      return { status: 201, data: item };
    }

    const layMatch = pathname.match(/^\/kreator\/layanan\/([^/]+)$/);
    if (layMatch) {
      const id = decodeURIComponent(layMatch[1]);
      if (upperMethod === "PATCH") {
        const item = store.layanan.find((l) => l.id === id && l.kreatorId === kr.id);
        if (!item) return { status: 404, error: "Paket layanan tidak ditemukan." };
        if (body?.judul) item.judul = String(body.judul).trim();
        if (body?.deskripsi) item.deskripsi = String(body.deskripsi).trim();
        if (body?.deliverables) item.deliverables = String(body.deliverables).trim();
        if (body?.harga && Number(body.harga) > 0) item.harga = Number(body.harga);
        if (body?.estimasiHari && Number(body.estimasiHari) > 0) item.estimasiHari = Number(body.estimasiHari);
        if (body?.jumlahRevisi !== undefined) item.jumlahRevisi = Number(body.jumlahRevisi);
        if (body?.aktif !== undefined) item.aktif = Boolean(body.aktif);
        return { status: 200, data: item };
      }
      if (upperMethod === "DELETE") {
        const before = store.layanan.length;
        store.layanan = store.layanan.filter((l) => !(l.id === id && l.kreatorId === kr.id));
        if (store.layanan.length === before) return { status: 404, error: "Paket layanan tidak ditemukan." };
        return { status: 200, data: null };
      }
    }

    if (upperMethod === "GET" && pathname === "/kreator/brief-terbuka") {
      const openList = store.briefs
        .filter((b) => b.tipe === "BRIEF" && b.status === "MENINJAU" && !b.kreatorTerpilihId)
        .map((b) => {
          const myOffer = store.penawaran.find((p) => p.permintaanId === b.id && p.kreatorId === kr.id);
          return {
            ...hydrateBrief(b),
            sudahMenawar: Boolean(myOffer),
            statusPenawaran: myOffer?.status,
          };
        });
      return { status: 200, data: openList };
    }

    if (upperMethod === "GET" && pathname === "/kreator/penawaran") {
      return {
        status: 200,
        data: store.penawaran
          .filter((p) => p.kreatorId === kr.id)
          .map((p) => ({
            ...p,
            permintaan: (() => {
              const b = store.briefs.find((x) => x.id === p.permintaanId);
              return b ? hydrateBrief(b) : undefined;
            })(),
          })),
      };
    }

    if (upperMethod === "POST" && pathname === "/kreator/penawaran") {
      const permintaanId = String(body?.permintaanId || "");
      const hargaTawaran = Number(body?.hargaTawaran || 0);
      const estimasiHari = Number(body?.estimasiHari || 0);
      const pesanProposal = String(body?.pesanProposal || "").trim();
      if (!permintaanId || hargaTawaran <= 0 || estimasiHari <= 0 || !pesanProposal) {
        return { status: 400, error: "Data penawaran belum lengkap." };
      }
      const brief = store.briefs.find((b) => b.id === permintaanId);
      if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
      if (brief.status !== "MENINJAU" || brief.kreatorTerpilihId) {
        return { status: 409, error: "Permintaan jasa ini sudah tidak terbuka." };
      }
      if (store.penawaran.some((p) => p.permintaanId === permintaanId && p.kreatorId === kr.id)) {
        return { status: 409, error: "Anda sudah mengirim penawaran untuk brief ini." };
      }
      const offer: ApiPenawaranJasa = {
        id: `pnw-${Date.now()}`,
        permintaanId,
        kreatorId: kr.id,
        hargaTawaran,
        estimasiHari,
        pesanProposal,
        status: "MENUNGGU",
        dibuatPada: new Date().toISOString(),
      };
      store.penawaran = [offer, ...store.penawaran];
      return { status: 201, data: offer };
    }

    const respMatch = pathname.match(/^\/kreator\/permintaan\/([^/]+)\/tanggapan$/);
    if (upperMethod === "PATCH" && respMatch) {
      const briefId = decodeURIComponent(respMatch[1]);
      const aksi = String(body?.aksi || "").toUpperCase();
      if (aksi !== "TERIMA" && aksi !== "TOLAK") {
        return { status: 400, error: "Aksi harus bernilai TERIMA atau TOLAK." };
      }
      const brief = store.briefs.find((b) => b.id === briefId && b.kreatorTerpilihId === kr.id);
      if (!brief) return { status: 404, error: "Permintaan jasa yang menunjuk Anda tidak ditemukan." };
      if (["DIKERJAKAN", "SELESAI", "BATAL"].includes(brief.status)) {
        return { status: 409, error: "Permintaan jasa ini sudah dikonfirmasi, selesai, atau dibatalkan." };
      }
      if (aksi === "TOLAK") {
        if (brief.tipe === "PAKET_LANGSUNG") {
          brief.status = "BATAL";
          return { status: 200, data: hydrateBrief(brief) };
        }
        brief.kreatorTerpilihId = null;
        brief.status = "MENINJAU";
        store.penawaran = store.penawaran.map((p) => {
          if (p.permintaanId !== brief.id) return p;
          return { ...p, status: p.kreatorId === kr.id ? "DITOLAK" : "MENUNGGU" };
        });
        return { status: 200, data: hydrateBrief(brief) };
      }
      brief.status = "DIKERJAKAN";
      return { status: 200, data: hydrateBrief(brief) };
    }

    return { status: 404, error: "Endpoint Kreator tidak ditemukan." };
  }

  // 6. Protected Admin routes
  if (pathname.startsWith("/admin/")) {
    const auth = verifyShowcaseRole(token, ["ADMIN"]);
    if ("error" in auth) return auth.error;

    if (upperMethod === "GET" && pathname === "/admin/dashboard") {
      const dash: ApiAdminDashboard = {
        umkms: store.umkms,
        kreators: store.kreators.map((k) => ({
          ...k,
          layanan: store.layanan.filter((l) => l.kreatorId === k.id),
        })),
        kategoris: store.kategoris,
        lokasis: store.lokasis,
        permintaanStats: {
          totalBrief: store.briefs.filter((b) => b.tipe === "BRIEF").length,
          paketLangsung: store.briefs.filter((b) => b.tipe === "PAKET_LANGSUNG").length,
          selesai: store.briefs.filter((b) => b.status === "SELESAI").length,
        },
      };
      return { status: 200, data: dash };
    }

    if (upperMethod === "PATCH" && pathname === "/admin/verifikasi") {
      const target = String(body?.target || "");
      const id = String(body?.id || "");
      const status = String(body?.status || "");
      if (target === "UMKM") {
        const u = store.umkms.find((x) => x.id === id);
        if (!u) return { status: 404, error: "UMKM tidak ditemukan." };
        u.statusVerifikasi = status as ApiUmkm["statusVerifikasi"];
        u.catatanAdmin = body?.catatanAdmin !== undefined ? String(body.catatanAdmin) : null;
        return { status: 200, data: u };
      }
      if (target === "KREATOR") {
        const k = store.kreators.find((x) => x.id === id);
        if (!k) return { status: 404, error: "Kreator tidak ditemukan." };
        k.statusVerifikasi = status as ApiKreator["statusVerifikasi"];
        k.catatanAdmin = body?.catatanAdmin !== undefined ? String(body.catatanAdmin) : null;
        return { status: 200, data: k };
      }
      if (target === "LAYANAN") {
        if (status !== "AKTIF" && status !== "NONAKTIF") {
          return { status: 400, error: "Status moderasi paket jasa harus AKTIF atau NONAKTIF." };
        }
        const lay = store.layanan.find((x) => x.id === id);
        if (!lay) return { status: 404, error: "Paket jasa tidak ditemukan." };
        lay.aktif = status === "AKTIF";
        return { status: 200, data: { id: lay.id, aktif: lay.aktif, catatanAdmin: body?.catatanAdmin ?? null } };
      }
      return { status: 400, error: "Target verifikasi harus UMKM, KREATOR, atau LAYANAN." };
    }

    if (upperMethod === "POST" && pathname === "/admin/master") {
      const type = String(body?.type || "");
      const nama = String(body?.nama || "").trim();
      if (!nama) return { status: 400, error: "Nama master data wajib diisi." };
      if (type === "KATEGORI") {
        const slug = nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const item: ApiKategori = {
          id: `kat-${Date.now()}`,
          nama,
          slug: slug || `kat-${Date.now()}`,
          untuk: body?.untuk === "KREATOR" ? "KREATOR" : "UMKM",
          terpakaiCount: 0,
        };
        store.kategoris = [...store.kategoris, item];
        return { status: 201, data: item };
      }
      if (type === "LOKASI") {
        const item: ApiLokasi = {
          id: `lok-${Date.now()}`,
          nama,
          kota: String(body?.kota || "Kota Semarang").trim(),
          terpakaiCount: 0,
        };
        store.lokasis = [...store.lokasis, item];
        return { status: 201, data: item };
      }
    }

    if (upperMethod === "DELETE" && pathname === "/admin/master") {
      const type = sp.get("type");
      const id = sp.get("id");
      if (type === "KATEGORI" && id) {
        store.kategoris = store.kategoris.filter((k) => k.id !== id);
        return { status: 200, data: null };
      }
      if (type === "LOKASI" && id) {
        store.lokasis = store.lokasis.filter((l) => l.id !== id);
        return { status: 200, data: null };
      }
    }
  }

  return null;
}
