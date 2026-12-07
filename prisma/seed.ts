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
    {
      namaPemilik: "Sekar Ayu Lestari",
      email: "sekar@jamusekar.id",
      slug: "jamu-rempah-sekar",
      namaUsaha: "Warung Jamu & Rempah Sekar",
      deskripsi:
        "Minuman jamu tradisional botol kaca tanpa pemanis buatan, diracik segar setiap subuh dari kunyit, jahe emprit, dan gula aren.",
      kategoriId: katKopi.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Gajahmada Gg. Melati No. 7, Kec. Semarang Tengah",
      jamBuka: "06.30 - 18.00 WIB",
      kontak: "081244559900",
      fotoSampul: "/images/umkm-jamu-rempah.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 218,
      produk: [
        {
          nama: "Kunyit Asam Gula Aren 500ml",
          harga: 20000,
          deskripsi: "Perasan kunyit segar dan asam jawa matang dalam botol kaca higienis.",
          foto: "/images/umkm-jamu-rempah.jpg",
        },
        {
          nama: "Beras Kencur Jahe Emprit 500ml",
          harga: 22000,
          deskripsi: "Hangat, lembut, dan cocok diminum dingin maupun hangat selepas kerja.",
          foto: "/images/umkm-jamu-rempah.jpg",
        },
        {
          nama: "Paket Wedang Uwuh Kering Isi 6",
          harga: 34000,
          deskripsi: "Kayu secang, cengkeh, kapulaga, dan jahe kering siap seduh untuk keluarga.",
          foto: "/images/umkm-jamu-rempah.jpg",
        },
      ],
    },
    {
      namaPemilik: "Yuniarti Rahayu",
      email: "yuni@kuepasaryuni.id",
      slug: "kue-pasar-mbak-yuni",
      namaUsaha: "Dapur Kue Basah Mbak Yuni",
      deskripsi:
        "Jajanan pasar harian dan tampah hantaran dibuat dari santan kelapa segar serta pandan asli, menerima pesanan rapat dan arisan.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Tlogosari Raya II No. 65, Kec. Pedurungan",
      jamBuka: "05.30 - 16.00 WIB",
      kontak: "085640112233",
      fotoSampul: "/images/umkm-kue-pasar.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 175,
      produk: [
        {
          nama: "Klepon Pandan Gula Jawa (Isi 10)",
          harga: 15000,
          deskripsi: "Tepung ketan lembut berbalut kelapa parut kukus dengan gula aren lumer.",
          foto: "/images/umkm-kue-pasar.jpg",
        },
        {
          nama: "Kue Lapis Pandan Santan (1 Box)",
          harga: 38000,
          deskripsi: "Berlapis kenyal dengan harum pandan suji alami tanpa pewarna sintetis.",
          foto: "/images/umkm-kue-pasar.jpg",
        },
        {
          nama: "Tampah Jajanan Pasar 30 Pcs",
          harga: 95000,
          deskripsi: "Isian campur klepon, putu ayu, risoles ragout, dan lemper ayam siap saji.",
          foto: "/images/umkm-kue-pasar.jpg",
        },
      ],
    },
    {
      namaPemilik: "Bayu Aji Santoso",
      email: "bayu@keramikungaran.id",
      slug: "keramik-tanah-ungaran",
      namaUsaha: "Keramik Tanah Liat Ungaran",
      deskripsi:
        "Peralatan makan dan cangkir kopi keramik buatan tangan berglasir biru indigo serta putih matte, dibakar suhu tinggi aman untuk minuman panas.",
      kategoriId: katKriya.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Setiabudi No. 188, Kec. Banyumanik",
      jamBuka: "09.00 - 18.30 WIB",
      kontak: "081325678899",
      fotoSampul: "/images/umkm-keramik-indigo.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 209,
      produk: [
        {
          nama: "Mug Keramik Glasir Biru Indigo 280ml",
          harga: 65000,
          deskripsi: "Pegangan ergonomis dan dinding tebal menjaga suhu kopi lebih lama.",
          foto: "/images/umkm-keramik-indigo.jpg",
        },
        {
          nama: "Piring Saji Stoneware 24cm",
          harga: 78000,
          deskripsi: "Finishing matte lembut untuk penyajian hidangan rumah maupun kedai.",
          foto: "/images/umkm-keramik-indigo.jpg",
        },
        {
          nama: "Set Teko & 2 Cangkir Teh Minimalis",
          harga: 185000,
          deskripsi: "Satu teko 500ml dan dua cangkir senada dikemas kotak pelindung kraft.",
          foto: "/images/umkm-keramik-indigo.jpg",
        },
      ],
    },
    {
      namaPemilik: "Sri Mulyani",
      email: "sri@batikpesisir.id",
      slug: "batik-pesisir-kaligawe",
      namaUsaha: "Batik Tulis Pesisir Kaligawe",
      deskripsi:
        "Kain batik tulis dan cap khas pesisir Semarang dengan motif ombak, tugu, dan flora pesisir yang nyaman dipakai harian.",
      kategoriId: katFashion.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Woltermonginsidi No. 51, Kec. Pedurungan",
      jamBuka: "09.00 - 19.00 WIB",
      kontak: "081901223344",
      fotoSampul: "/images/umkm-batik-tenun.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 154,
      produk: [
        {
          nama: "Syal Katun Primisima Indigo",
          harga: 115000,
          deskripsi: "Katun halus bermotif ombak pesisir dengan pewarnaan biru tua tahan cuci.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
        {
          nama: "Kemeja Batik Cap Modern Lengan Pendek",
          harga: 195000,
          deskripsi: "Jahitan rapi berlapis furing katun adem untuk suasana kerja santai.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
        {
          nama: "Kain Batik Tulis Motif Ombak (2.2m)",
          harga: 310000,
          deskripsi: "Digambar tangan memakai canting tembaga dengan detail titik halus.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
      ],
    },
    {
      namaPemilik: "Doni Saputra",
      email: "doni@kopimerbabu.id",
      slug: "roastery-kopi-merbabu",
      namaUsaha: "Roastery Kopi Merbabu Lokal",
      deskripsi:
        "Penyangraian skala kecil biji kopi arabika lereng Merbabu dan Temanggung yang dipetik merah langsung dari kelompok tani.",
      kategoriId: katKopi.id,
      lokasiId: lokGunungpati.id,
      alamatLengkap: "Jl. Raya Gunungpati KM 4, Kec. Gunungpati",
      jamBuka: "08.00 - 20.00 WIB",
      kontak: "081390887766",
      fotoSampul: "/images/creator-packaging-design.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 189,
      produk: [
        {
          nama: "Arabika Merbabu Washed 200g",
          harga: 74000,
          deskripsi: "Profil sangrai medium dengan aroma jeruk manis dan cokelat ringan.",
          foto: "/images/creator-packaging-design.jpg",
        },
        {
          nama: "Cold Brew Hitam Botol 250ml",
          harga: 24000,
          deskripsi: "Ekstraksi dingin 14 jam menghasilkan rasa halus rendah asam.",
          foto: "/images/hero-umkm-kopi.jpg",
        },
        {
          nama: "Paket Seduh Rumahan (Biji + Filter)",
          harga: 145000,
          deskripsi: "Dua bungkus biji sangrai segar 200g lengkap dengan kertas saring.",
          foto: "/images/creator-packaging-design.jpg",
        },
      ],
    },
    {
      namaPemilik: "Kartini Susilo",
      email: "tini@lumpiabutini.id",
      slug: "lumpia-bu-tini",
      namaUsaha: "Lumpia Gang Lombok Bu Tini",
      deskripsi:
        "Lumpia Semarang isi rebung manis, udang segar, dan telur orak arik buatan resep keluarga lengkap dengan saus bawang kental dan acar.",
      kategoriId: katKuliner.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Gang Lombok No. 24, Kec. Semarang Tengah",
      jamBuka: "08.00 - 18.00 WIB",
      kontak: "081225500112",
      fotoSampul: "/images/umkm-lumpia-semarang.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 312,
      produk: [
        {
          nama: "Lumpia Goreng Rebung Udang (Isi 5)",
          harga: 55000,
          deskripsi: "Kulit tipis renyah tidak berminyak dengan saus kental dan daun bawang segar.",
          foto: "/images/umkm-lumpia-semarang.jpg",
        },
        {
          nama: "Lumpia Basah Rebung Ayam (Isi 5)",
          harga: 52000,
          deskripsi: "Kulit lembut hangat cocok disantap langsung di sore hari.",
          foto: "/images/umkm-lumpia-semarang.jpg",
        },
        {
          nama: "Paket Buah Tangan Vakum Isi 10",
          harga: 108000,
          deskripsi: "Dikemas kedap udara tahan perjalanan 3 hari untuk kirim ke luar kota.",
          foto: "/images/umkm-lumpia-semarang.jpg",
        },
      ],
    },
    {
      namaPemilik: "Nira Kusuma",
      email: "nira@tehnira.id",
      slug: "teh-melati-nira",
      namaUsaha: "Kedai Teh Melati & Matcha Nira",
      deskripsi:
        "Racikan teh melati seduh segar dari kebun Jawa Tengah dan minuman pandan matcha susu oat rendah gula.",
      kategoriId: katKopi.id,
      lokasiId: lokTembalang.id,
      alamatLengkap: "Jl. Sirojudin No. 31, Kec. Tembalang",
      jamBuka: "09.00 - 21.00 WIB",
      kontak: "081326778811",
      fotoSampul: "/images/umkm-es-matcha-teh.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 227,
      produk: [
        {
          nama: "Es Teh Melati Madu Hutan",
          harga: 15000,
          deskripsi: "Seduhan daun teh melati wangi dengan madu hutan murni tanpa sirup.",
          foto: "/images/umkm-es-matcha-teh.jpg",
        },
        {
          nama: "Pandan Matcha Oat Latte",
          harga: 23000,
          deskripsi: "Perpaduan bubuk matcha murni, ekstrak pandan alami, dan susu gandum.",
          foto: "/images/umkm-es-matcha-teh.jpg",
        },
        {
          nama: "Teh Tubruk Melati Kaleng 100g",
          harga: 48000,
          deskripsi: "Daun teh pilihan dalam kaleng kedap aroma untuk seduhan di rumah.",
          foto: "/images/umkm-es-matcha-teh.jpg",
        },
      ],
    },
    {
      namaPemilik: "Joko Santoso",
      email: "joko@kayujatigunungpati.id",
      slug: "karya-kayu-jati",
      namaUsaha: "Karya Kayu Jati Gunungpati",
      deskripsi:
        "Bengkel kriya kayu jati perhutani memproduksi talenan saji, peralatan masak kayu, dan tatakan gelas ukir motif kawung.",
      kategoriId: katKriya.id,
      lokasiId: lokGunungpati.id,
      alamatLengkap: "Jl. Mr. Koesbiyono Tjondrowibowo No. 16, Kec. Gunungpati",
      jamBuka: "08.30 - 17.00 WIB",
      kontak: "085729881100",
      fotoSampul: "/images/umkm-kayu-ukir.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 184,
      produk: [
        {
          nama: "Talenan Saji Kayu Jati 30cm",
          harga: 72000,
          deskripsi: "Diampelas halus dan dilapisi beeswax alami aman bersentuhan dengan makanan.",
          foto: "/images/umkm-kayu-ukir.jpg",
        },
        {
          nama: "Set Sendok & Spatula Jati (4 Pcs)",
          harga: 64000,
          deskripsi: "Kuat, ringan, dan tidak menggores permukaan wajan anti lengket.",
          foto: "/images/umkm-kayu-ukir.jpg",
        },
        {
          nama: "Tatakan Gelas Ukir Kawung (Isi 6)",
          harga: 58000,
          deskripsi: "Cocok untuk meja tamu rumah maupun pelengkap sajian kedai kopi.",
          foto: "/images/umkm-kayu-ukir.jpg",
        },
      ],
    },
    {
      namaPemilik: "Bambang Wijaya",
      email: "bambang@kulitpandean.id",
      slug: "kulit-jahit-pandean",
      namaUsaha: "Kulit Jahit Tangan Pandean",
      deskripsi:
        "Pengrajin sandal kulit sapi, tas selempang harian, dan dompet kartu berjahit benang lilin tangan yang awet bertahun tahun.",
      kategoriId: katFashion.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. MT Haryono No. 312, Kec. Semarang Tengah",
      jamBuka: "10.00 - 20.00 WIB",
      kontak: "081228765432",
      fotoSampul: "/images/umkm-tas-kulit-sepatu.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 236,
      produk: [
        {
          nama: "Sandal Kulit Sapi Jahit Sol",
          harga: 185000,
          deskripsi: "Alas empuk mengikuti bentuk kaki dengan sol karet anti selip.",
          foto: "/images/umkm-tas-kulit-sepatu.jpg",
        },
        {
          nama: "Tas Selempang Kulit Minimalis",
          harga: 295000,
          deskripsi: "Kulit nabati warna cokelat madu muat ponsel, dompet, dan buku catatan.",
          foto: "/images/umkm-tas-kulit-sepatu.jpg",
        },
        {
          nama: "Cardholder Kulit 4 Slot",
          harga: 95000,
          deskripsi: "Ringkas untuk saku depan dengan tepi kulit dipoles rapi.",
          foto: "/images/umkm-tas-kulit-sepatu.jpg",
        },
      ],
    },
    {
      namaPemilik: "Slamet Riyadi",
      email: "slamet@bandengslamet.id",
      slug: "bandeng-presto-slamet",
      namaUsaha: "Bandeng Presto Duri Lunak Pak Slamet",
      deskripsi:
        "Bandeng tambak segar dimasak panci presto bumbu kunyit bawang khas Semarang hingga duri lunak merata, siap goreng maupun panggang.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Soekarno Hatta No. 89, Kec. Pedurungan",
      jamBuka: "07.30 - 19.30 WIB",
      kontak: "081390112244",
      fotoSampul: "/images/umkm-bandeng-presto.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 268,
      produk: [
        {
          nama: "Bandeng Presto Vakum (Isi 2 Ekor)",
          harga: 62000,
          deskripsi: "Termasuk 2 bungkus sambal bajak khas siap santap bersama nasi hangat.",
          foto: "/images/umkm-bandeng-presto.jpg",
        },
        {
          nama: "Otak Otak Bandeng Bakar",
          harga: 48000,
          deskripsi: "Daging bandeng halus dibumbui santan dan rempah lalu dibungkus daun pisang.",
          foto: "/images/umkm-bandeng-presto.jpg",
        },
        {
          nama: "Sambal Terasi Limau Botol 150g",
          harga: 24000,
          deskripsi: "Sambal pendamping gurih pedas dengan perasan jeruk limau segar.",
          foto: "/images/umkm-kuliner-sambal.jpg",
        },
      ],
    },
    {
      namaPemilik: "Sukarno Hadi",
      email: "karno@kedelaikarno.id",
      slug: "susu-kedelai-karno",
      namaUsaha: "Susu Kedelai & Tahu Sutera Mbah Karno",
      deskripsi:
        "Produksi harian susu kedelai murni tanpa pengawet dan tahu sutera lembut dari kedelai lokal pilihan untuk sarapan keluarga.",
      kategoriId: katKopi.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Ngesrep Timur V No. 19, Kec. Banyumanik",
      jamBuka: "06.00 - 15.00 WIB",
      kontak: "085641223399",
      fotoSampul: "/images/umkm-susu-kedelai-tahu.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 149,
      produk: [
        {
          nama: "Susu Kedelai Murni Gula Batu 500ml",
          harga: 14000,
          deskripsi: "Tekstur lembut tidak langu, dimasak segar tiap pukul 04.30 pagi.",
          foto: "/images/umkm-susu-kedelai-tahu.jpg",
        },
        {
          nama: "Susu Kedelai Jahe Hangat 500ml",
          harga: 16000,
          deskripsi: "Perpaduan sari kedelai dan rebusan jahe geprek penghangat badan.",
          foto: "/images/umkm-susu-kedelai-tahu.jpg",
        },
        {
          nama: "Tahu Sutera Putih Segar (1 Kotak)",
          harga: 18000,
          deskripsi: "Isi 8 potong tahu lembut siap kukus, sup, atau goreng tepung.",
          foto: "/images/umkm-susu-kedelai-tahu.jpg",
        },
      ],
    },
    {
      namaPemilik: "Retno Srikandi",
      email: "retno@luriksrikandi.id",
      slug: "lurik-kebaya-srikandi",
      namaUsaha: "Lurik & Kebaya Harian Srikandi",
      deskripsi:
        "Rumah jahit lokal menghadirkan kebaya katun encim bordir halus dan rok lilit lurik yang ringan dipakai kuliah maupun acara resmi.",
      kategoriId: katFashion.id,
      lokasiId: lokBanyumanik.id,
      alamatLengkap: "Jl. Sukun Raya No. 27, Kec. Banyumanik",
      jamBuka: "09.00 - 19.00 WIB",
      kontak: "081325009988",
      fotoSampul: "/images/umkm-batik-tenun.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 192,
      produk: [
        {
          nama: "Kebaya Encim Katun Bordir Halus",
          harga: 225000,
          deskripsi: "Katun sejuk menyerap keringat dengan bordir bunga kecil di tepi kancing.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
        {
          nama: "Rok Lilit Lurik Tenun Tangan",
          harga: 175000,
          deskripsi: "Dilengkapi tali pinggang praktis sehingga mudah menyesuaikan ukuran.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
        {
          nama: "Blus Katun Toyobo Kerah Shanghai",
          harga: 160000,
          deskripsi: "Potongan rapi berlengan 7/8 cocok untuk kerja kantor dan pertemuan.",
          foto: "/images/umkm-batik-tenun.jpg",
        },
      ],
    },
    {
      namaPemilik: "Vina Permatasari",
      email: "vina@sourdoughtembalang.id",
      slug: "sourdough-granola-tembalang",
      namaUsaha: "Roti Sourdough & Granola Pagi Tembalang",
      deskripsi:
        "Dapur roti rumahan fermentasi alami 20 jam tanpa pengembang instan serta granola panggang madu kayu manis.",
      kategoriId: katKuliner.id,
      lokasiId: lokTembalang.id,
      alamatLengkap: "Jl. Mulawarman Selatan No. 11, Kec. Tembalang",
      jamBuka: "07.00 - 18.00 WIB",
      kontak: "081215443322",
      fotoSampul: "/images/umkm-sourdough-granola.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 204,
      produk: [
        {
          nama: "Country Sourdough Loaf 500g",
          harga: 45000,
          deskripsi: "Kulit garing karamel dengan remah lembut beraroma gandum utuh.",
          foto: "/images/umkm-sourdough-granola.jpg",
        },
        {
          nama: "Granola Madu Kayu Manis 250g",
          harga: 52000,
          deskripsi: "Campuran oat panggang, kacang mede, biji labu, dan madu bunga lokal.",
          foto: "/images/umkm-sourdough-granola.jpg",
        },
        {
          nama: "Cinnamon Roll Gula Palem (Isi 4)",
          harga: 48000,
          deskripsi: "Roti gulung kayu manis lembut dipanggang tiap pagi dengan glasir tipis.",
          foto: "/images/umkm-sourdough-granola.jpg",
        },
      ],
    },
    {
      namaPemilik: "Clara Wijaya",
      email: "clara@kalimasalami.id",
      slug: "lilin-sabun-kalimas",
      namaUsaha: "Lilin Aromaterapi & Sabun Alami Kalimas",
      deskripsi:
        "Kriya rumahan lilin kedelai beraroma minyak atsiri serai dan melati serta sabun batang minyak kelapa alami untuk bingkisan.",
      kategoriId: katKriya.id,
      lokasiId: lokTengah.id,
      alamatLengkap: "Jl. Pemuda Gg. Kalimas No. 8, Kec. Semarang Tengah",
      jamBuka: "09.30 - 18.30 WIB",
      kontak: "081802334455",
      fotoSampul: "/images/umkm-lilin-sabun.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 178,
      produk: [
        {
          nama: "Lilin Soy Wax Aroma Serai & Jeruk",
          harga: 68000,
          deskripsi: "Dituang ke gelas keramik pakai ulang dengan durasi nyala hingga 35 jam.",
          foto: "/images/umkm-lilin-sabun.jpg",
        },
        {
          nama: "Sabun Batang Minyak Kelapa & Kopi",
          harga: 32000,
          deskripsi: "Membantu mengangkat sel kulit mati secara lembut tanpa deterjen keras.",
          foto: "/images/umkm-lilin-sabun.jpg",
        },
        {
          nama: "Paket Kado 2 Lilin & 1 Sabun Alami",
          harga: 155000,
          deskripsi: "Dikemas kotak kraft pita kain siap diberikan untuk hadiah rekan.",
          foto: "/images/umkm-lilin-sabun.jpg",
        },
      ],
    },
    {
      namaPemilik: "Fajar Nugraha",
      email: "fajar@cokelatpedurungan.id",
      slug: "cokelat-mete-pedurungan",
      namaUsaha: "Cokelat & Kacang Mete Sangrai Pedurungan",
      deskripsi:
        "Olahan biji kakao fermentasi petani Jawa Tengah dan kacang mete panggang oven tanpa goreng minyak untuk camilan sehat.",
      kategoriId: katKuliner.id,
      lokasiId: lokPedurungan.id,
      alamatLengkap: "Jl. Fatmawati No. 134, Kec. Pedurungan",
      jamBuka: "09.00 - 20.00 WIB",
      kontak: "085290118877",
      fotoSampul: "/images/umkm-cokelat-mete.jpg",
      status: "TERVERIFIKASI" as const,
      kunjungan: 167,
      produk: [
        {
          nama: "Dark Chocolate 70% Kakao Jawa 80g",
          harga: 36000,
          deskripsi: "Rasa cokelat pekat dengan catatan aroma buah kering alami.",
          foto: "/images/umkm-cokelat-mete.jpg",
        },
        {
          nama: "Kacang Mete Panggang Madu 200g",
          harga: 64000,
          deskripsi: "Mete utuh renyah dipanggang tipis bersama madu dan garam laut.",
          foto: "/images/umkm-cokelat-mete.jpg",
        },
        {
          nama: "Choco Almond Clusters Toples 180g",
          harga: 49000,
          deskripsi: "Irisan kacang almond panggang dibalut cokelat hitam renyah.",
          foto: "/images/umkm-cokelat-mete.jpg",
        },
      ],
    },
    {
      namaPemilik: "Murniati",
      email: "murni@rajutmurni.id",
      slug: "rajut-tangan-murni",
      namaUsaha: "Rajut Tangan Ibu Murni",
      deskripsi:
        "Dompet rajut katun, tempat botol minum, dan tatakan gelas rajut warna natural buatan rumahan.",
      kategoriId: katKriya.id,
      lokasiId: lokTembalang.id,
      alamatLengkap: "Jl. Bulusan Selatan No. 14, Kec. Tembalang",
      jamBuka: "09.00 - 17.00 WIB",
      kontak: "085866778899",
      fotoSampul: "/images/umkm-kriya-fashion.jpg",
      status: "MENUNGGU" as const,
      kunjungan: 0,
      produk: [
        {
          nama: "Set 4 Tatakan Gelas Rajut Katun",
          harga: 42000,
          deskripsi: "Benang katun tebal mudah dicuci untuk meja makan atau kedai kopi.",
          foto: "/images/umkm-kriya-fashion.jpg",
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
    {
      nama: "Raka Pradipta",
      email: "raka@rakacahaya.id",
      namaStudio: "Raka Cahaya Studio",
      bio: "Foto minuman botol, jamu tradisional, dan kue pasar dengan tampilan cerah seperti majalah kuliner.",
      kategoriId: katFoto.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 205000,
      estimasiHari: 2,
      tersedia: true,
      rating: 4.7,
      kontak: "081233448877",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Foto Botol Jamu & Rempah Alami",
          ringkasan: "10 foto pencahayaan siang bersih untuk etalase dan poster meja.",
          gambar: "/images/umkm-jamu-rempah.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Maya Puspita",
      email: "maya@mayagrafis.id",
      namaStudio: "Maya Grafis Semarang",
      bio: "Desainer stiker botol, dus kue pasar, dan katalog cetak QR meja untuk warung sekitar Semarang.",
      kategoriId: katDesain.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 220000,
      estimasiHari: 3,
      tersedia: true,
      rating: 4.7,
      kontak: "081399224466",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Label Botol Jamu & Kotak Kue",
          ringkasan: "Tata letak stiker tahan air siap cetak di percetakan lokal.",
          gambar: "/images/umkm-jamu-rempah.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Bagas Setiawan",
      email: "bagas@bagasreel.id",
      namaStudio: "Bagas Reel & Cerita",
      bio: "Produksi video singkat profil pengrajin dan liputan suasana warung agar mudah dikenal warga sekitar.",
      kategoriId: katKonten.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 175000,
      estimasiHari: 2,
      tersedia: true,
      rating: 4.6,
      kontak: "085722339911",
      status: "TERVERIFIKASI" as const,
      karya: [
        {
          judul: "Liputan Pagi Dapur Kue Pasar",
          ringkasan: "Video singkat 45 detik menyoroti proses pembuatan klepon dan kue lapis.",
          gambar: "/images/umkm-kue-pasar.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      nama: "Arif Budiman",
      email: "arif@arifkemasan.id",
      namaStudio: "Arif Kemasan Kreatif",
      bio: "Spesialis desain kemasan hampers kue basah dan kotak suvenir kriya lokal.",
      kategoriId: katDesain.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 185000,
      estimasiHari: 4,
      tersedia: true,
      rating: 4.4,
      kontak: "081566778800",
      status: "MENUNGGU" as const,
      karya: [
        {
          judul: "Kotak Hantaran Keramik & Teh",
          ringkasan: "Rancangan dus pelindung bergaya minimalis dengan selongsong cetak.",
          gambar: "/images/umkm-keramik-indigo.jpg",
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

