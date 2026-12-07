import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client";

const adapter = new PrismaPg({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable",
});

const prisma = new PrismaClient({ adapter });

export async function seedDatabase() {
  const existingAdmin = await prisma.pengguna.findUnique({
    where: { email: "admin@pasarlokal.id" },
  });
  if (existingAdmin) {
    return { seeded: false, message: "Database sudah memiliki data awal." };
  }

  const passwordHash = await bcrypt.hash("LokalPintar2026!", 10);

  // 1. Kategori UMKM & Kreator (sekuensial agar aman pada koneksi tunggal prisma dev)
  const kategoriInputs = [
    { nama: "Kuliner", slug: "kuliner", untuk: "UMKM" },
    { nama: "Minuman & Kopi", slug: "minuman-kopi", untuk: "UMKM" },
    { nama: "Fashion & Wastra", slug: "fashion-wastra", untuk: "UMKM" },
    { nama: "Kriya & Kerajinan", slug: "kriya-kerajinan", untuk: "UMKM" },
    { nama: "Desain Logo & Kemasan", slug: "desain-logo-kemasan", untuk: "KREATOR" },
    { nama: "Foto Produk", slug: "foto-produk", untuk: "KREATOR" },
    { nama: "Konten Promosi", slug: "konten-promosi", untuk: "KREATOR" },
    { nama: "Katalog & Profil Digital", slug: "katalog-profil-digital", untuk: "KREATOR" },
  ];
  const kategoriList = [];
  for (const item of kategoriInputs) {
    kategoriList.push(
      await prisma.kategori.upsert({
        where: { slug: item.slug },
        update: { nama: item.nama, untuk: item.untuk },
        create: item,
      })
    );
  }
  const [
    katKuliner,
    katKopi,
    katFashion,
    katKriya,
    katDesain,
    katFoto,
    katKonten,
    katWeb,
  ] = kategoriList;

  // 2. Lokasi Lokal
  const lokasiInputs = [
    { nama: "Kec. Tembalang", kota: "Kota Semarang" },
    { nama: "Kec. Banyumanik", kota: "Kota Semarang" },
    { nama: "Kec. Semarang Tengah", kota: "Kota Semarang" },
    { nama: "Kec. Pedurungan", kota: "Kota Semarang" },
    { nama: "Kec. Gunungpati", kota: "Kota Semarang" },
  ];
  const lokasiList = [];
  for (const item of lokasiInputs) {
    lokasiList.push(
      await prisma.lokasi.upsert({
        where: { nama: item.nama },
        update: { kota: item.kota },
        create: item,
      })
    );
  }
  const [lokTembalang, lokBanyumanik, lokTengah, lokPedurungan, lokGunungpati] = lokasiList;

  // 3. Admin (Kurator)
  const adminUser = await prisma.pengguna.create({
    data: {
      nama: "Ratna Wijaya",
      email: "admin@pasarlokal.id",
      kataSandi: passwordHash,
      peran: "ADMIN",
      admin: { create: { jabatan: "Koordinator Kurasi & Verifikasi" } },
    },
  });

  // 4. UMKM (100% Pembeli Jasa / Klien)
  const umkmSeedList = [
    {
      nama: "Andi Prasetyo",
      email: "andi@kopisenja.id",
      namaUsaha: "Kedai Kopi & Roti Senja",
      deskripsi:
        "Kedai kopi susu gula aren rumahan dan roti panggang hangat yang sedang menaikkan tampilan kemasan dan katalog digital.",
      kategoriId: katKopi.id,
      lokasiId: lokTembalang.id,
      alamatLengkap: "Jl. Banjarsari Selatan No. 18, Kec. Tembalang",
      kontak: "081234567890",
      fotoSampul: "/images/hero-umkm-kopi.jpg",
      statusVerifikasi: "TERVERIFIKASI" as const,
    },
    {
      nama: "Sari Hartati",
      email: "sari@sambalnusarasa.id",
      namaUsaha: "Dapur Sambal Bu Sari",
      deskripsi:
        "Produsen sambal botol rumahan tanpa pengawet yang siap masuk rak oleh-oleh dan toko modern.",
      kategoriId: katKuliner.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Karangrejo Raya No. 42, Kec. Banyumanik",
      kontak: "081228899001",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      statusVerifikasi: "TERVERIFIKASI" as const,
    },
    {
      nama: "Larasati Ningrum",
      email: "laras@tenunbumi.id",
      namaUsaha: "Tenun Bumi Wastra",
      deskripsi:
        "Busana linen harian dan kain tenun ikat pewarna alam buatan pengrajin lokal Semarang.",
      kategoriId: katFashion.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Sriwijaya No. 114, Kec. Semarang Tengah",
      kontak: "081355667788",
      fotoSampul: "/images/umkm-batik-tenun.jpg",
      statusVerifikasi: "TERVERIFIKASI" as const,
    },
    {
      nama: "Hendra Kusuma",
      email: "hendra@anyamkriya.id",
      namaUsaha: "Anyam Kriya Joglo",
      deskripsi:
        "Kerajinan tas tote kanvas celup alam, dompet kulit jahit tangan, dan anyaman rotan untuk suvenir.",
      kategoriId: katKriya.id,
      lokasiId: lokGunungpati.id,
      alamatLengkap: "Jl. Raya Sekaran No. 9, Kec. Gunungpati",
      kontak: "085711223344",
      fotoSampul: "/images/umkm-kriya-fashion.jpg",
      statusVerifikasi: "TERVERIFIKASI" as const,
    },
    {
      nama: "Dewi Lestari",
      email: "dewi@keripiknusa.id",
      namaUsaha: "Keripik Nusantara Bu Dewi",
      deskripsi:
        "Keripik tempe sagu dan singkong balado rumahan yang sedang mengurus peremajaan label kemasan.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Majapahit No. 210, Kec. Pedurungan",
      kontak: "085811220099",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      statusVerifikasi: "MENUNGGU" as const,
    },
  ];

  const createdUmkms = [];
  for (const u of umkmSeedList) {
    const user = await prisma.pengguna.create({
      data: {
        nama: u.nama,
        email: u.email,
        kataSandi: passwordHash,
        peran: "UMKM",
        umkm: {
          create: {
            namaUsaha: u.namaUsaha,
            deskripsi: u.deskripsi,
            kategoriId: u.kategoriId,
            lokasiId: u.lokasiId,
            alamatLengkap: u.alamatLengkap,
            kontak: u.kontak,
            fotoSampul: u.fotoSampul,
            statusVerifikasi: u.statusVerifikasi,
          },
        },
      },
      include: { umkm: true },
    });
    createdUmkms.push(user.umkm!);
  }

  const [pakAndiUmkm, buSariUmkm, tenunBumiUmkm, anyamKriyaUmkm] = createdUmkms;

  // 5. Kreator Lokal (100% Penjual Jasa) + Portofolio + Paket Jasa (Gigs)
  const kreatorSeedList = [
    {
      nama: "Rina Wulandari",
      email: "rina@studiokarsa.id",
      namaStudio: "Studio Karsa Rina",
      bio: "Fotografer produk kuliner & kriya dengan pencahayaan alami serta penata gaya kemasan UMKM.",
      kategoriId: katFoto.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 180000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081299001122",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Sesi Foto Menu Kopi & Roti Pagi",
          ringkasan: "12 foto resolusi tinggi dengan cahaya jendela alami untuk katalog dan Instagram.",
          gambar: "/images/hero-umkm-kopi.jpg",
          tahun: 2026,
        },
        {
          judul: "Penataan Produk Keramik & Tenun",
          ringkasan: "Foto katalog dengan latar netral dan detail tekstur bahan.",
          gambar: "/images/creator-studio-session.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Foto Katalog 10 Menu Kuliner & Minuman",
          deskripsi: "Cocok untuk UMKM kafe, roti, dan kuliner yang ingin tampil profesional di katalog & sosmed.",
          deliverables: "10 foto edit warna natural, format rasio 1:1 & 4:5, file siap unggah",
          harga: 180000,
          estimasiHari: 3,
          jumlahRevisi: 2,
        },
        {
          judul: "Paket Foto Produk + Styling Kemasan",
          deskripsi: "Pemotretan 15 produk lengkap dengan properti kayu/linen agar kemasan terlihat premium.",
          deliverables: "15 foto produk ber-styling, 3 foto banner promosi, bebas revisi warna 2x",
          harga: 320000,
          estimasiHari: 4,
          jumlahRevisi: 2,
        },
      ],
    },
    {
      nama: "Bima Sakti Nugroho",
      email: "bima@bimalensa.id",
      namaStudio: "Bima Lensa Produk",
      bio: "Spesialis foto katalog bersih, minuman dingin, dan komposisi produk pangan siap jual.",
      kategoriId: katFoto.id,
      lokasiId: lokTengah.id,
      hargaMulai: 220000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.8,
      kontak: "081344556677",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Katalog Toples Sambal & Bumbu Dapur",
          ringkasan: "Pengambilan sudut atas dan detail tekstur sambal tanpa pantulan kaca.",
          gambar: "/images/umkm-kuliner-sambal.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Foto Katalog Kilat 2 Hari (8 Produk)",
          deskripsi: "Solusi cepat untuk UMKM yang segera meluncurkan menu atau kemasan baru.",
          deliverables: "8 foto latar bersih + 4 foto detail tekstur, selesai dalam 48 jam",
          harga: 220000,
          estimasiHari: 2,
          jumlahRevisi: 2,
        },
        {
          judul: "Foto Kemasan Botol & Toples Anti-Silau",
          deskripsi: "Teknik pencahayaan studio khusus produk kaca, sambal, madu, dan minuman botol.",
          deliverables: "12 foto resolusi tinggi, retouch label tajam, file PNG transparan opsional",
          harga: 290000,
          estimasiHari: 3,
          jumlahRevisi: 3,
        },
      ],
    },
    {
      nama: "Tara Kusumawati",
      email: "tara@taraaksara.id",
      namaStudio: "Tara Aksara Kemasan",
      bio: "Desainer identitas merek, logo, dan stiker kemasan pouch kraft untuk UMKM pangan dan kopi.",
      kategoriId: katDesain.id,
      lokasiId: lokTengah.id,
      hargaMulai: 200000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081233994455",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Rebranding Pouch Kopi & Label Roti",
          ringkasan: "Desain logo minimalis dan stiker kemasan siap cetak untuk kedai lokal.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Desain Logo UMKM + Panduan Warna",
          deskripsi: "Bangun identitas usaha yang mudah diingat pembeli, lengkap dengan file cetak & digital.",
          deliverables: "2 konsep logo awal, file PNG/SVG/PDF siap cetak, palet warna & tipografi",
          harga: 200000,
          estimasiHari: 4,
          jumlahRevisi: 3,
        },
        {
          judul: "Desain Stiker & Pouch Kemasan UMKM",
          deskripsi: "Layout kemasan depan-belakang lengkap dengan tabel komposisi, PIRT, dan QR kontak.",
          deliverables: "File siap cetak CMYK (PDF/AI), 2 variasi ukuran label, mockup 3D kemasan",
          harga: 275000,
          estimasiHari: 3,
          jumlahRevisi: 2,
        },
      ],
    },
    {
      nama: "Nadia Putri Rahma",
      email: "nadia@nadiakonten.id",
      namaStudio: "Nadia Konten Lokal",
      bio: "Kreator konten video pendek Reels/TikTok dan copywriting promosi khusus usaha lokal.",
      kategoriId: katKonten.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 175000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.7,
      kontak: "085644221188",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Seri Video Reels Kedai & Kriya Semarang",
          ringkasan: "Video vertikal 30 detik dengan storytelling proses pembuatan produk lokal.",
          gambar: "/images/creator-studio-session.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Paket 3 Video Reels Promosi Produk",
          deskripsi: "Video pendek vertikal lengkap dengan teks hook, musik tren, dan caption jualan.",
          deliverables: "3 video vertikal HD 15-30 detik, 3 draft caption + hashtag lokal",
          harga: 250000,
          estimasiHari: 4,
          jumlahRevisi: 2,
        },
        {
          judul: "Template 9 Feed & Story Promosi Mingguan",
          deskripsi: "Desain konten Instagram rapi yang bisa langsung dipakai rutin oleh tim UMKM.",
          deliverables: "9 desain feed, 5 template story, tautan Canva editable",
          harga: 175000,
          estimasiHari: 3,
          jumlahRevisi: 2,
        },
      ],
    },
    {
      nama: "Sari Amalia",
      email: "sari@sarivisual.id",
      namaStudio: "Sari Visual Lokal",
      bio: "Membantu UMKM pemula memiliki foto produk dan katalog rapi dengan anggaran ramah pemula.",
      kategoriId: katFoto.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 140000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "085677889900",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Koleksi Foto Tote Bag & Kriya Rotan",
          ringkasan: "8 foto gaya hidup di permukaan kayu dan linen untuk katalog online.",
          gambar: "/images/umkm-kriya-fashion.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Foto Produk Hemat UMKM Pemula (6 Produk)",
          deskripsi: "Pilihan paling terjangkau untuk UMKM baru yang ingin foto katalog bersih dan terang.",
          deliverables: "6 foto edit rapi, rasio persegi & vertikal, kirim lewat Google Drive",
          harga: 140000,
          estimasiHari: 4,
          jumlahRevisi: 1,
        },
      ],
    },
    {
      nama: "Gilang Ramadhan",
      email: "gilang@rekagilang.id",
      namaStudio: "Reka Gilang Digital",
      bio: "Pembuat katalog PDF interaktif, menu QR, dan profil usaha digital untuk UMKM kuliner & kriya.",
      kategoriId: katWeb.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 210000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.8,
      kontak: "081922334455",
      statusVerifikasi: "TERVERIFIKASI" as const,
      portofolio: [
        {
          judul: "Katalog Digital & Menu QR Kedai Kopi",
          ringkasan: "Desain katalog produk rapi lengkap dengan tombol pesan WhatsApp dan poster QR meja.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Desain Katalog Digital PDF + Poster Menu QR",
          deskripsi: "Memudahkan pelanggan melihat seluruh daftar produk dan harga lewat scan QR di kasir.",
          deliverables: "Katalog PDF mobile-friendly (maks 15 produk), desain standee QR siap cetak",
          harga: 210000,
          estimasiHari: 3,
          jumlahRevisi: 2,
        },
      ],
    },
    {
      nama: "Farhan Hakim",
      email: "farhan@farhanmedia.id",
      namaStudio: "Farhan Media Kreatif",
      bio: "Videografer profil usaha dan dokumentasi proses produksi pengrajin lokal.",
      kategoriId: katKonten.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 300000,
      estimasiHari: 5,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "082199887766",
      statusVerifikasi: "MENUNGGU" as const,
      portofolio: [
        {
          judul: "Video Profil Pengrajin Kayu Gunungpati",
          ringkasan: "Dokumentasi singkat 60 detik cerita di balik karya pengrajin lokal.",
          gambar: "/images/umkm-kriya-fashion.jpg",
          tahun: 2026,
        },
      ],
      layanan: [
        {
          judul: "Video Profil Usaha UMKM 60 Detik",
          deskripsi: "Ceritakan kualitas dan proses produksi usahamu lewat video profil sinematik.",
          deliverables: "1 video horizontal + 1 versi vertikal, color grading, subtitle Indonesia",
          harga: 300000,
          estimasiHari: 5,
          jumlahRevisi: 2,
        },
      ],
    },
  ];

  const createdKreators = [];
  for (const k of kreatorSeedList) {
    const user = await prisma.pengguna.create({
      data: {
        nama: k.nama,
        email: k.email,
        kataSandi: passwordHash,
        peran: "KREATOR",
        kreator: {
          create: {
            namaStudio: k.namaStudio,
            bio: k.bio,
            kategoriId: k.kategoriId,
            lokasiId: k.lokasiId,
            hargaMulai: k.hargaMulai,
            estimasiHari: k.estimasiHari,
            kapasitasTersedia: k.kapasitasTersedia,
            ratingHistori: k.ratingHistori,
            kontak: k.kontak,
            statusVerifikasi: k.statusVerifikasi,
            portofolio: { create: k.portofolio },
            layanan: { create: k.layanan },
          },
        },
      },
      include: {
        kreator: {
          include: { layanan: true },
        },
      },
    });
    createdKreators.push(user.kreator!);
  }

  const [rinaKreator, bimaKreator, taraKreator, , sariVisualKreator] = createdKreators;

  // 6. Contoh Kolaborasi Nyata (Brief Terbuka, Penawaran, Pesan Paket Langsung, & Histori Selesai)

  // 6a. Kolaborasi Selesai + Ulasan (Pak Andi -> Rina)
  const permintaanSelesai1 = await prisma.permintaanJasa.create({
    data: {
      umkmId: pakAndiUmkm.id,
      tipe: "PAKET_LANGSUNG",
      layananId: rinaKreator.layanan[0]?.id,
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Foto 10 menu kopi susu gula aren dan roti panggang pagi untuk profil katalog baru.",
      anggaranMaks: 180000,
      tenggatHari: 3,
      status: "SELESAI",
      kreatorTerpilihId: rinaKreator.id,
    },
  });

  await prisma.historiKerja.create({
    data: {
      permintaanId: permintaanSelesai1.id,
      umkmId: pakAndiUmkm.id,
      kreatorId: rinaKreator.id,
      selesai: true,
      rating: 5,
      catatan: "Hasil foto cerah natural, rapi, dan selesai tepat 3 hari. Penjualan paket kopi naik!",
    },
  });

  // 6b. Kolaborasi Selesai + Ulasan (Anyam Kriya -> Bima)
  const permintaanSelesai2 = await prisma.permintaanJasa.create({
    data: {
      umkmId: anyamKriyaUmkm.id,
      tipe: "PAKET_LANGSUNG",
      layananId: bimaKreator.layanan[0]?.id,
      kategoriJasa: "Foto Produk",
      deskripsi: "Foto katalog 8 tas tote kanvas dan dompet kulit jahit tangan berlatar bersih.",
      anggaranMaks: 220000,
      tenggatHari: 2,
      status: "SELESAI",
      kreatorTerpilihId: bimaKreator.id,
    },
  });

  await prisma.historiKerja.create({
    data: {
      permintaanId: permintaanSelesai2.id,
      umkmId: anyamKriyaUmkm.id,
      kreatorId: bimaKreator.id,
      selesai: true,
      rating: 5,
      catatan: "Cepat banget 2 hari kelar, detail jahitan kulit terlihat sangat jelas.",
    },
  });

  // 6c. Brief Terbuka Aktif milik Pak Andi + 2 Penawaran Kreator (siap demo "Urutkan Pelamar Terbaik")
  const briefTerbukaAndi = await prisma.permintaanJasa.create({
    data: {
      umkmId: pakAndiUmkm.id,
      tipe: "BRIEF",
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Butuh foto produk kemasan biji kopi house blend 250g dan paket hampers roti untuk promo akhir bulan.",
      anggaranMaks: 250000,
      tenggatHari: 4,
      status: "MENINJAU",
    },
  });

  await prisma.penawaranJasa.createMany({
    data: [
      {
        permintaanId: briefTerbukaAndi.id,
        kreatorId: bimaKreator.id,
        hargaTawaran: 230000,
        estimasiHari: 2,
        pesanProposal:
          "Siap kerjakan dalam 2 hari dengan lighting studio bersih plus 3 foto detail tekstur biji kopi.",
        status: "MENUNGGU",
      },
      {
        permintaanId: briefTerbukaAndi.id,
        kreatorId: sariVisualKreator.id,
        hargaTawaran: 165000,
        estimasiHari: 4,
        pesanProposal:
          "Anggaran hemat untuk 10 foto gaya hidup dengan properti kayu alami, sudah termasuk 1x revisi warna.",
        status: "MENUNGGU",
      },
    ],
  });

  // 6d. Pesanan Paket Langsung Sedang Berjalan (Bu Sari -> Tara Aksara Kemasan)
  await prisma.permintaanJasa.create({
    data: {
      umkmId: buSariUmkm.id,
      tipe: "PAKET_LANGSUNG",
      layananId: taraKreator.layanan[1]?.id,
      kategoriJasa: "Desain Logo & Kemasan",
      deskripsi:
        "Pesan paket desain stiker botol sambal 200g (3 varian rasa: Bawang, Cumi, Terasi) siap cetak.",
      anggaranMaks: 275000,
      tenggatHari: 3,
      status: "DIPILIH",
      kreatorTerpilihId: taraKreator.id,
    },
  });

  // 6e. Brief Terbuka Lainnya (Tenun Bumi Wastra — siap dilamar Kreator saat demo)
  await prisma.permintaanJasa.create({
    data: {
      umkmId: tenunBumiUmkm.id,
      tipe: "BRIEF",
      kategoriJasa: "Konten Promosi",
      deskripsi:
        "Mencari kreator lokal untuk membuat 3 video Reels pengenalan koleksi kemeja linen tenun ikat indigo.",
      anggaranMaks: 300000,
      tenggatHari: 5,
      status: "MENINJAU",
    },
  });

  return {
    seeded: true,
    adminId: adminUser.id,
    umkmCount: createdUmkms.length,
    kreatorCount: createdKreators.length,
  };
}

if (require.main === module) {
  seedDatabase()
    .then((res) => {
      console.log("Seed selesai:", res);
      return prisma.$disconnect();
    })
    .catch(async (err) => {
      console.error("Seed gagal:", err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
