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

  // 1. Kategori UMKM & Kreator
  const [
    katKuliner,
    katKopi,
    katFashion,
    katKriya,
    katDesain,
    katFoto,
    katKonten,
  ] = await Promise.all([
    prisma.kategori.create({ data: { nama: "Kuliner", slug: "kuliner", untuk: "UMKM" } }),
    prisma.kategori.create({ data: { nama: "Minuman & Kopi", slug: "minuman-kopi", untuk: "UMKM" } }),
    prisma.kategori.create({ data: { nama: "Fashion & Wastra", slug: "fashion-wastra", untuk: "UMKM" } }),
    prisma.kategori.create({ data: { nama: "Kriya & Kerajinan", slug: "kriya-kerajinan", untuk: "UMKM" } }),
    prisma.kategori.create({ data: { nama: "Desain Logo & Kemasan", slug: "desain-logo-kemasan", untuk: "KREATOR" } }),
    prisma.kategori.create({ data: { nama: "Foto Produk", slug: "foto-produk", untuk: "KREATOR" } }),
    prisma.kategori.create({ data: { nama: "Konten Promosi", slug: "konten-promosi", untuk: "KREATOR" } }),
  ]);

  // 2. Lokasi Lokal
  const [lokTembalang, lokBanyumanik, lokTengah, lokPedurungan, lokGunungpati] =
    await Promise.all([
      prisma.lokasi.create({ data: { nama: "Kec. Tembalang", kota: "Kota Semarang" } }),
      prisma.lokasi.create({ data: { nama: "Kec. Banyumanik", kota: "Kota Semarang" } }),
      prisma.lokasi.create({ data: { nama: "Kec. Semarang Tengah", kota: "Kota Semarang" } }),
      prisma.lokasi.create({ data: { nama: "Kec. Pedurungan", kota: "Kota Semarang" } }),
      prisma.lokasi.create({ data: { nama: "Kec. Gunungpati", kota: "Kota Semarang" } }),
    ]);

  // 3. Admin
  const adminUser = await prisma.pengguna.create({
    data: {
      nama: "Ratna Wijaya",
      email: "admin@pasarlokal.id",
      kataSandi: passwordHash,
      peran: "ADMIN",
      admin: { create: { jabatan: "Koordinator Verifikasi Lokal" } },
    },
  });

  // 4. Pemilik UMKM Utama (Pak Andi) + 6 UMKM Terverifikasi + 1 Menunggu Verifikasi
  const pakAndiUser = await prisma.pengguna.create({
    data: {
      nama: "Andi Prasetyo",
      email: "andi@kopisenja.id",
      kataSandi: passwordHash,
      peran: "UMKM",
      umkm: {
        create: {
          slug: "kopi-roti-senja",
          namaUsaha: "Kedai Kopi & Roti Senja",
          deskripsi:
            "Kedai kopi susu gula aren rumahan dan roti panggang hangat yang dipanggang tiap pagi untuk warga sekitar kampus dan perkantoran.",
          kategoriId: katKopi.id,
          lokasiId: lokTembalang.id,
          alamatLengkap: "Jl. Banjarsari Selatan No. 18, Kec. Tembalang",
          jamBuka: "07.00 - 21.30 WIB",
          kontak: "081234567890",
          fotoSampul: "/images/hero-umkm-kopi.jpg",
          statusVerifikasi: "TERVERIFIKASI",
          jumlahKunjungan: 284,
          produk: {
            create: [
              {
                nama: "Es Kopi Susu Gula Aren",
                harga: 18000,
                deskripsi: "Espresso biji lokal dengan susu segar dan gula aren organik.",
                foto: "/images/hero-umkm-kopi.jpg",
              },
              {
                nama: "Croissant Mentega Klasik",
                harga: 22000,
                deskripsi: "Lapisan renyah beraroma mentega, dipanggang setiap pukul 06.30.",
                foto: "/images/hero-umkm-kopi.jpg",
              },
              {
                nama: "Kue Putu Pandan Kelapa",
                harga: 14000,
                deskripsi: "Jajanan pandan harum dengan isian gula jawa dan parutan kelapa.",
                foto: "/images/hero-umkm-kopi.jpg",
              },
              {
                nama: "Biji Kopi Sangrai House Blend 250g",
                harga: 68000,
                deskripsi: "Campuran arabika dan robusta untuk seduhan rumahan.",
                foto: "/images/creator-packaging-design.jpg",
              },
            ],
          },
        },
      },
    },
    include: { umkm: true },
  });

  const pakAndiUmkm = pakAndiUser.umkm!;

  // Supplier untuk Pak Andi (Pilar 3)
  const supplierList = await Promise.all([
    prisma.supplier.create({
      data: {
        umkmId: pakAndiUmkm.id,
        nama: "CV Kemas Kraft Nusantara",
        bahanUtama: "Pouch Kopi Kraft & Gelas Paper Cup",
        hargaPerUnit: 1350,
        kualitasSkor: 4.7,
        waktuKirimHari: 2,
        tersedia: true,
        kontak: "081398761122",
      },
    }),
    prisma.supplier.create({
      data: {
        umkmId: pakAndiUmkm.id,
        nama: "UD Kemasan Prima Lokal",
        bahanUtama: "Paper Cup & Dus Roti Cetak",
        hargaPerUnit: 1180,
        kualitasSkor: 4.1,
        waktuKirimHari: 3,
        tersedia: true,
        kontak: "081544332211",
      },
    }),
    prisma.supplier.create({
      data: {
        umkmId: pakAndiUmkm.id,
        nama: "Sentra Karton Banyumanik",
        bahanUtama: "Kotak Kemasan & Tutup Gelas",
        hargaPerUnit: 1520,
        kualitasSkor: 4.9,
        waktuKirimHari: 1,
        tersedia: true,
        kontak: "082177665544",
      },
    }),
    prisma.supplier.create({
      data: {
        umkmId: pakAndiUmkm.id,
        nama: "Mitra Plastik Murah Jaya",
        bahanUtama: "Gelas Cup & Sedotan Bambu",
        hargaPerUnit: 980,
        kualitasSkor: 3.6,
        waktuKirimHari: 5,
        tersedia: false, // Syarat wajib BR-01: stok sedang kosong minggu ini
        kontak: "081900112233",
      },
    }),
  ]);

  // UMKM Lainnya
  const otherUmkms = [
    {
      namaPemilik: "Sari Hartati",
      email: "sari@sambalnusarasa.id",
      slug: "dapur-sambal-bu-sari",
      namaUsaha: "Dapur Sambal Bu Sari",
      deskripsi:
        "Sambal botol rumahan tanpa pengawet dan kacang bawang daun jeruk yang dimasak bertahap tiap hari.",
      kategoriId: katKuliner.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Karangrejo Raya No. 42, Kec. Banyumanik",
      jamBuka: "08.00 - 19.00 WIB",
      kontak: "081228899001",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 196,
      produk: [
        {
          nama: "Sambal Bawang Jeruk Purut 200g",
          harga: 28000,
          deskripsi: "Cabai rawit segar dengan bawang merah tumbuk dan aroma daun jeruk.",
          foto: "/images/umkm-kuliner-sambal.jpg",
        },
        {
          nama: "Kacang Bawang Daun Jeruk 250g",
          harga: 32000,
          deskripsi: "Kacang tanah kupas renyah dengan irisan bawang putih garing.",
          foto: "/images/umkm-kuliner-sambal.jpg",
        },
      ],
    },
    {
      namaPemilik: "Larasati Ningrum",
      email: "laras@tenunbumi.id",
      slug: "tenun-bumi-wastra",
      namaUsaha: "Tenun Bumi Wastra",
      deskripsi:
        "Busana linen harian dan kain tenun ikat pewarna alam indigo serta daun ketapang buatan pengrajin lokal.",
      kategoriId: katFashion.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Sriwijaya No. 114, Kec. Semarang Tengah",
      jamBuka: "09.30 - 20.00 WIB",
      kontak: "081355667788",
      fotoSampul: "/images/umkm-batik-tenun.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 241,
      produk: [
        {
          nama: "Kemeja Linen Tenun Ikat Indigo",
          harga: 245000,
          deskripsi: "Potongan santai dari linen bernapas dengan aksen tenun ikat.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
        {
          nama: "Selendang Katun Pewarna Alam",
          harga: 165000,
          deskripsi: "Tenun katun halus bermotif garis hijau lumut dan nila.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
      ],
    },
    {
      namaPemilik: "Hendra Kusuma",
      email: "hendra@anyamkriya.id",
      slug: "anyam-kriya-joglo",
      namaUsaha: "Anyam Kriya Joglo",
      deskripsi:
        "Tas tote kanvas celup alam, dompet kulit jahit tangan, dan nampan anyaman rotan untuk kebutuhan rumah tangga dan suvenir.",
      kategoriId: katKriya.id,
      lokasiId: lokGunungpati.id,
      alamatLengkap: "Jl. Raya Sekaran No. 9, Kec. Gunungpati",
      jamBuka: "09.00 - 17.30 WIB",
      kontak: "085711223344",
      fotoSampul: "/images/umkm-kriya-fashion.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 163,
      produk: [
        {
          nama: "Nampan Rotan Anyam Diameter 28cm",
          harga: 85000,
          deskripsi: "Anyaman rotan rapat berlapis pelindung aman untuk saji makanan.",
          foto: "/images/umkm-kriya-fashion.jpg",
        },
        {
          nama: "Tas Tote Kanvas Ecoprint",
          harga: 135000,
          deskripsi: "Tas bahu kanvas tebal dengan motif cetak daun alami.",
          foto: "/images/umkm-kriya-fashion.jpg",
        },
        {
          nama: "Dompet Lipat Kulit Sapi Nabati",
          harga: 190000,
          deskripsi: "Jahitan benang lilin tangan dengan 6 slot kartu rapi.",
          foto: "/images/umkm-kriya-fashion.jpg",
        },
      ],
    },
    {
      namaPemilik: "Dewi Lestari",
      email: "dewi@keripiknusa.id",
      slug: "keripik-nusa-rasa",
      namaUsaha: "Keripik Nusa Rasa",
      deskripsi:
        "Aneka keripik singkong balado, tempe sagu renyah, dan oleh-oleh rumahan kemasan kedap udara.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Majapahit No. 210, Kec. Pedurungan",
      jamBuka: "08.30 - 20.00 WIB",
      kontak: "081788990022",
      fotoSampul: "/images/umkm-kuliner-sambal.jpg",
      status: "MENUNGGU" as const,
      kunjungan: 0,
      produk: [
        {
          nama: "Keripik Tempe Sagu Renyah 150g",
          harga: 16000,
          deskripsi: "Irisan tipis tempe kedelai lokal digoreng minyak baru.",
          foto: "/images/umkm-kuliner-sambal.jpg",
        },
      ],
    },
  ];

  for (const u of otherUmkms) {
    await prisma.pengguna.create({
      data: {
        nama: u.namaPemilik,
        email: u.email,
        kataSandi: passwordHash,
        peran: "UMKM",
        umkm: {
          create: {
            slug: u.slug,
            namaUsaha: u.namaUsaha,
            deskripsi: u.deskripsi,
            kategoriId: u.kategoriId,
            lokasiId: u.lokasiId,
            alamatLengkap: u.alamatLengkap,
            jamBuka: u.jamBuka,
            kontak: u.kontak,
            fotoSampul: u.fotoSampul,
            statusVerifikasi: u.status,
            jumlahKunjungan: u.kunjungan,
            produk: { create: u.produk },
          },
        },
      },
    });
  }

  // 5. Kreator Lokal (Mbak Rina + 6 Kreator Terverifikasi + 1 Menunggu Verifikasi)
  const kreatorsData = [
    {
      nama: "Rina Wulandari",
      email: "rina@studiokarsa.id",
      namaStudio: "Studio Karsa Rina",
      bio: "Fotografer produk kuliner & kriya dengan pencahayaan alami serta penata gaya kemasan UMKM.",
      kategoriId: katFoto.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 180000,
      estimasiHari: 3,
      tersedia: true,
      rating: 4.8,
      kontak: "081299001122",
      status: "TERVERIFIKASI" as const,
      karya: [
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
    },
    {
      nama: "Bima Sakti Nugroho",
      email: "bima@bimalensa.id",
      namaStudio: "Bima Lensa Produk",
      bio: "Spesialis foto katalog e-commerce, menu minuman dingin, dan komposisi produk berlatar bersih.",
      kategoriId: katFoto.id,
      lokasiId: lokTengah.id,
      hargaMulai: 240000,
      estimasiHari: 2,
      tersedia: true,
      rating: 4.9,
      kontak: "081344556677",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Katalog Toples Sambal & Bumbu Dapur",
          ringkasan: "Pengambilan sudut atas dan detail tekstur sambal tanpa pantulan kaca.",
          gambar: "/images/umkm-kuliner-sambal.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Sari Amalia",
      email: "sari@sarivisual.id",
      namaStudio: "Sari Visual Lokal",
      bio: "Membantu UMKM pemula memiliki foto produk yang layak pakai dengan anggaran terjangkau.",
      kategoriId: katFoto.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 150000,
      estimasiHari: 4,
      tersedia: true,
      rating: 4.4,
      kontak: "085677889900",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Koleksi Foto Tote Bag & Kriya Rotan",
          ringkasan: "8 foto gaya hidup di permukaan kayu dan linen untuk etalase online.",
          gambar: "/images/umkm-kriya-fashion.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Dimas Pratama",
      email: "dimas@dimasframe.id",
      namaStudio: "Dimas Frame Studio",
      bio: "Fotografer produk cepat untuk UMKM kuliner & kerajinan lokal.",
      kategoriId: katFoto.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 125000,
      estimasiHari: 14,
      tersedia: false, // BR-01 test: tidak tersedia sebelum tenggat
      rating: 4.7,
      kontak: "081933445566",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Katalog Busana Linen & Tenun",
          ringkasan: "Pemotretan studio pakaian siap jual.",
          gambar: "/images/umkm-batik-tenun.jpg",
          tahun: 2026,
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
      hargaMulai: 275000,
      estimasiHari: 4,
      tersedia: true,
      rating: 4.9,
      kontak: "081288776655",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Sistem Label & Pouch Kopi Nusantara",
          ringkasan: "Konsep label siap cetak untuk kemasan kraft 250g dan 500g.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Gilang Mahendra",
      email: "gilang@rekagilang.id",
      namaStudio: "Gilang Reka Logo",
      bio: "Desain logo ringkas, kartu nama, dan papan menu kedai agar mudah dibaca pelanggan.",
      kategoriId: katDesain.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 195000,
      estimasiHari: 3,
      tersedia: true,
      rating: 4.5,
      kontak: "085233445566",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Identitas Kemasan Pangan Lokal",
          ringkasan: "Palet warna, ikon produk, dan panduan stiker kemasan.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Nadia Putri",
      email: "nadia@nadiakonten.id",
      namaStudio: "Nadia Konten Lokal",
      bio: "Pembuatan video pendek promosi gerai, penulisan takarir, dan jadwal unggah mingguan UMKM.",
      kategoriId: katKonten.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 210000,
      estimasiHari: 3,
      tersedia: true,
      rating: 4.7,
      kontak: "081322114455",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Seri Video Cerita Dapur Kedai Kopi",
          ringkasan: "3 video vertikal berdurasi 30 detik menyoroti proses seduh harian.",
          gambar: "/images/creator-studio-session.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Farhan Hakim",
      email: "farhan@farhanmedia.id",
      namaStudio: "Farhan Media Promo",
      bio: "Konten promosi singkat dan katalog WhatsApp Business untuk warung serta toko kerajinan.",
      kategoriId: katKonten.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 165000,
      estimasiHari: 3,
      tersedia: true,
      rating: 4.3,
      kontak: "081899887766",
      status: "MENUNGGU" as const,
      karya: [
        {
          judul: "Poster Digital & Video Menu Mingguan",
          ringkasan: "Paket 6 konten promosi mingguan siap unggah.",
          gambar: "/images/hero-umkm-kopi.jpg",
          tahun: 2026,
        },
      ],
    },
  ];

  const createdKreators = [];
  for (const k of kreatorsData) {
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
            kapasitasTersedia: k.tersedia,
            ratingHistori: k.rating,
            kontak: k.kontak,
            statusVerifikasi: k.status,
            portofolio: { create: k.karya },
          },
        },
      },
      include: { kreator: true },
    });
    createdKreators.push(user.kreator!);
  }

  const rinaKreator = createdKreators[0];
  const bimaKreator = createdKreators[1];

  // 6. Permintaan Jasa & Histori Keputusan awal milik Pak Andi (untuk Layar 2, 7, 11, 12)
  const permintaan1 = await prisma.permintaanJasa.create({
    data: {
      umkmId: pakAndiUmkm.id,
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Foto 10 menu kopi susu dan roti panggang untuk katalog etalase baru serta stiker menu meja.",
      anggaranMaks: 260000,
      tenggatHari: 5,
      status: "SELESAI",
      kreatorTerpilihId: rinaKreator.id,
    },
  });

  await prisma.historiKerja.create({
    data: {
      permintaanId: permintaan1.id,
      umkmId: pakAndiUmkm.id,
      kreatorId: rinaKreator.id,
      selesai: true,
      rating: 5,
      catatan: "Hasil foto cerah natural dan diserahkan tepat waktu 3 hari.",
    },
  });

  // Permintaan aktif yang siap dievaluasi ulang / dibuka di Layar 7
  await prisma.permintaanJasa.create({
    data: {
      umkmId: pakAndiUmkm.id,
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Foto produk kemasan biji kopi house blend 250g dan kue tradisional untuk promosi akhir pekan.",
      anggaranMaks: 250000,
      tenggatHari: 5,
      status: "MENINJAU",
    },
  });

  // 7. Satu Log Keputusan Kreator & Satu Log Keputusan Supplier terdokumentasi (FR-50, FR-51)
  const masalahKreator = await prisma.masalahKeputusan.create({
    data: {
      umkmId: pakAndiUmkm.id,
      jenis: "KREATOR",
      judul: "Pemilihan Fotografer Menu Kopi & Roti Batch 1",
      referensiId: permintaan1.id,
    },
  });

  await prisma.hasilKeputusan.create({
    data: {
      masalahId: masalahKreator.id,
      rekomendasiTeratasId: bimaKreator.id,
      pilihanAkhirId: rinaKreator.id,
      alasanPilihan:
        "Lokasi Studio Karsa Rina di Tembalang sangat dekat dengan kedai sehingga produk roti bisa difoto selagi hangat.",
      peringkatJson: [
        { nama: "Bima Lensa Produk", skor: 0.912, peringkat: 1 },
        { nama: "Studio Karsa Rina", skor: 0.896, peringkat: 2 },
        { nama: "Sari Visual Lokal", skor: 0.815, peringkat: 3 },
      ],
    },
  });

  await prisma.logKeputusan.create({
    data: {
      penggunaId: pakAndiUser.id,
      masalahId: masalahKreator.id,
      jenis: "KREATOR",
      ringkasanMasukan: {
        kategori: "Foto Produk",
        kandidatLolos: 3,
        kandidatGugur: 1,
        catatanGugur: "Dimas Frame Studio (kapasitas penuh sebelum tenggat)",
      },
      bobotDipakai: { harga: 0.35, rating: 0.35, kesesuaian: 0.3 },
      rekomendasiSistem: "Bima Lensa Produk",
      pilihanAkhir: "Studio Karsa Rina",
      berbedaDariSaran: true,
      alasan:
        "Lokasi Studio Karsa Rina di Tembalang sangat dekat dengan kedai sehingga produk roti bisa difoto selagi hangat.",
    },
  });

  const masalahSupplier = await prisma.masalahKeputusan.create({
    data: {
      umkmId: pakAndiUmkm.id,
      jenis: "SUPPLIER",
      judul: "Pemilihan Supplier Gelas & Kemasan Kraft Bulanan",
    },
  });

  await prisma.hasilKeputusan.create({
    data: {
      masalahId: masalahSupplier.id,
      rekomendasiTeratasId: supplierList[0].id,
      pilihanAkhirId: supplierList[0].id,
      alasanPilihan: null,
      peringkatJson: [
        { nama: "CV Kemas Kraft Nusantara", skor: 0.892, peringkat: 1 },
        { nama: "Sentra Karton Banyumanik", skor: 0.867, peringkat: 2 },
        { nama: "UD Kemasan Prima Lokal", skor: 0.831, peringkat: 3 },
      ],
    },
  });

  await prisma.logKeputusan.create({
    data: {
      penggunaId: pakAndiUser.id,
      masalahId: masalahSupplier.id,
      jenis: "SUPPLIER",
      ringkasanMasukan: {
        jumlahAlternatif: 4,
        kandidatLolos: 3,
        kandidatGugur: 1,
      },
      bobotDipakai: { harga: 0.4, kualitas: 0.35, waktuKirim: 0.25 },
      rekomendasiSistem: "CV Kemas Kraft Nusantara",
      pilihanAkhir: "CV Kemas Kraft Nusantara",
      berbedaDariSaran: false,
      alasan: "Mengikuti rekomendasi peringkat teratas mesin SAW.",
      statusHasil: "SESUAI_HARAPAN",
      ratingHasil: 5,
      catatanEvaluasi: "Pouch kraft tebal, cetakan rapi, dan tiba dalam 2 hari sesuai estimasi.",
      dievaluasiPada: new Date(),
    },
  });

  // Keputusan Supplier kedua untuk demonstrasi Audit Decision Health (bobot harga tinggi -> pengiriman terlambat)
  const masalahSupplier2 = await prisma.masalahKeputusan.create({
    data: {
      umkmId: pakAndiUmkm.id,
      jenis: "SUPPLIER",
      judul: "Pengadaan Cepat Gelas Cup Akhir Pekan",
    },
  });

  await prisma.hasilKeputusan.create({
    data: {
      masalahId: masalahSupplier2.id,
      rekomendasiTeratasId: supplierList[1].id,
      pilihanAkhirId: supplierList[1].id,
      alasanPilihan: null,
      peringkatJson: [
        { nama: "UD Kemasan Prima Lokal", skor: 0.908, peringkat: 1 },
        { nama: "CV Kemas Kraft Nusantara", skor: 0.871, peringkat: 2 },
        { nama: "Sentra Karton Banyumanik", skor: 0.812, peringkat: 3 },
      ],
    },
  });

  await prisma.logKeputusan.create({
    data: {
      penggunaId: pakAndiUser.id,
      masalahId: masalahSupplier2.id,
      jenis: "SUPPLIER",
      ringkasanMasukan: {
        jumlahAlternatif: 4,
        kandidatLolos: 3,
        kandidatGugur: 1,
      },
      bobotDipakai: { harga: 0.65, kualitas: 0.25, waktuKirim: 0.1 },
      rekomendasiSistem: "UD Kemasan Prima Lokal",
      pilihanAkhir: "UD Kemasan Prima Lokal",
      berbedaDariSaran: false,
      alasan: "Fokus menekan biaya cup untuk promo akhir pekan.",
      statusHasil: "TERLAMBAT",
      ratingHasil: 3,
      catatanEvaluasi: "Harga hemat, namun pengiriman mundur ke hari ke-4 saat akhir pekan ramai.",
      dievaluasiPada: new Date(),
    },
  });

  // Sampel log kunjungan kanal (QR kasir, direktori, tautan WA) untuk Laporan Eksekutif SDG 8
  await prisma.kunjunganEtalase.createMany({
    data: [
      { umkmId: pakAndiUmkm.id, sumber: "qr" },
      { umkmId: pakAndiUmkm.id, sumber: "qr" },
      { umkmId: pakAndiUmkm.id, sumber: "qr" },
      { umkmId: pakAndiUmkm.id, sumber: "qr" },
      { umkmId: pakAndiUmkm.id, sumber: "qr" },
      { umkmId: pakAndiUmkm.id, sumber: "direktori" },
      { umkmId: pakAndiUmkm.id, sumber: "direktori" },
      { umkmId: pakAndiUmkm.id, sumber: "direktori" },
      { umkmId: pakAndiUmkm.id, sumber: "tautan" },
      { umkmId: pakAndiUmkm.id, sumber: "tautan" },
      { umkmId: pakAndiUmkm.id, sumber: "tautan" },
      { umkmId: pakAndiUmkm.id, sumber: "tautan" },
    ],
  });

  // 8. Estimasi Stok Awal
  await prisma.estimasiStok.create({
    data: {
      umkmId: pakAndiUmkm.id,
      namaProduk: "Es Kopi Susu Gula Aren (porsi/hari)",
      rerataPenjualan: 48,
      faktorPenyesuaian: 1.25,
      stokSaatIni: 12,
      perkiraanPermintaan: 60,
      opsiDipilih: "Opsi Rekomendasi (100%)",
    },
  });

  return { seeded: true, adminId: adminUser.id };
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

