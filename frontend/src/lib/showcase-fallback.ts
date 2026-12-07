import { decodeSessionToken, type SessionPayload, type UserRole } from "./auth/token";
import type {
  ApiAdminDashboard,
  ApiDampakStats,
  ApiEstimasiStok,
  ApiHistoriKerja,
  ApiKategori,
  ApiKreator,
  ApiKreatorDashboard,
  ApiLayananKreator,
  ApiLogKeputusan,
  ApiLokasi,
  ApiMeResponse,
  ApiPenawaranJasa,
  ApiPermintaanJasa,
  ApiProduk,
  ApiSupplier,
  ApiUmkm,
  ApiUmkmDashboard,
} from "./api-client";

// shortcut: in-memory showcase fallback resets on server restart; live Go + Postgres takes precedence whenever :8080 is reachable.

interface ShowcaseStore {
  kategoris: ApiKategori[];
  lokasis: ApiLokasi[];
  umkms: ApiUmkm[];
  kreators: ApiKreator[];
  layanan: ApiLayananKreator[];
  penawaran: ApiPenawaranJasa[];
  suppliers: ApiSupplier[];
  briefs: ApiPermintaanJasa[];
  historiKerja: ApiHistoriKerja[];
  logs: ApiLogKeputusan[];
  stok: ApiEstimasiStok[];
  visitChannels: { qr: number; direktori: number; tautan: number };
  registeredAccounts: Array<ShowcaseDemoAccount & { password: string }>;
}

function createInitialStore(): ShowcaseStore {
  const katKuliner: ApiKategori = { id: "kat-kuliner", nama: "Kuliner", slug: "kuliner", untuk: "UMKM", terpakaiCount: 7 };
  const katKopi: ApiKategori = { id: "kat-kopi", nama: "Minuman & Kopi", slug: "minuman-kopi", untuk: "UMKM", terpakaiCount: 5 };
  const katFashion: ApiKategori = { id: "kat-fashion", nama: "Fashion & Wastra", slug: "fashion-wastra", untuk: "UMKM", terpakaiCount: 4 };
  const katKriya: ApiKategori = { id: "kat-kriya", nama: "Kriya & Kerajinan", slug: "kriya-kerajinan", untuk: "UMKM", terpakaiCount: 5 };
  const katDesain: ApiKategori = { id: "kat-desain", nama: "Desain Logo & Kemasan", slug: "desain-logo-kemasan", untuk: "KREATOR", terpakaiCount: 4 };
  const katFoto: ApiKategori = { id: "kat-foto", nama: "Foto Produk", slug: "foto-produk", untuk: "KREATOR", terpakaiCount: 5 };
  const katKonten: ApiKategori = { id: "kat-konten", nama: "Konten Promosi", slug: "konten-promosi", untuk: "KREATOR", terpakaiCount: 4 };

  const lokTembalang: ApiLokasi = { id: "lok-tembalang", nama: "Kec. Tembalang", kota: "Kota Semarang", terpakaiCount: 7 };
  const lokBanyumanik: ApiLokasi = { id: "lok-banyumanik", nama: "Kec. Banyumanik", kota: "Kota Semarang", terpakaiCount: 7 };
  const lokTengah: ApiLokasi = { id: "lok-tengah", nama: "Kec. Semarang Tengah", kota: "Kota Semarang", terpakaiCount: 8 };
  const lokPedurungan: ApiLokasi = { id: "lok-pedurungan", nama: "Kec. Pedurungan", kota: "Kota Semarang", terpakaiCount: 7 };
  const lokGunungpati: ApiLokasi = { id: "lok-gunungpati", nama: "Kec. Gunungpati", kota: "Kota Semarang", terpakaiCount: 5 };

  const umkmAndi: ApiUmkm = {
    id: "umkm-senja",
    penggunaId: "usr-andi",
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
    temaEtalase: "cobalt",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 284,
    pengguna: { id: "usr-andi", nama: "Andi Prasetyo", email: "andi@kopisenja.id", peran: "UMKM" },
    kategori: katKopi,
    lokasi: lokTembalang,
    produk: [
      {
        id: "prod-1",
        umkmId: "umkm-senja",
        nama: "Es Kopi Susu Gula Aren",
        harga: 18000,
        deskripsi: "Espresso biji lokal dengan susu segar dan gula aren organik.",
        foto: "/images/hero-umkm-kopi.jpg",
        tersedia: true,
      },
      {
        id: "prod-2",
        umkmId: "umkm-senja",
        nama: "Croissant Mentega Klasik",
        harga: 22000,
        deskripsi: "Lapisan renyah beraroma mentega, dipanggang setiap pukul 06.30.",
        foto: "/images/hero-umkm-kopi.jpg",
        tersedia: true,
      },
      {
        id: "prod-3",
        umkmId: "umkm-senja",
        nama: "Kue Putu Pandan Kelapa",
        harga: 14000,
        deskripsi: "Jajanan pandan harum dengan isian gula jawa dan parutan kelapa.",
        foto: "/images/umkm-kue-pasar.jpg",
        tersedia: true,
      },
      {
        id: "prod-4",
        umkmId: "umkm-senja",
        nama: "Biji Kopi Sangrai House Blend 250g",
        harga: 68000,
        deskripsi: "Campuran arabika dan robusta untuk seduhan rumahan.",
        foto: "/images/creator-packaging-design.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmSambal: ApiUmkm = {
    id: "umkm-sambal",
    penggunaId: "usr-sari",
    slug: "dapur-sambal-bu-sari",
    namaUsaha: "Dapur Sambal Bu Sari",
    deskripsi:
      "Sambal botol rumahan tanpa pengawet, abon sapi rempah, dan kacang bawang daun jeruk yang dimasak bertahap tiap hari.",
    kategoriId: katKuliner.id,
    lokasiId: lokBanyumanik.id,
    alamatLengkap: "Jl. Karangrejo Raya No. 42, Kec. Banyumanik",
    jamBuka: "08.00 - 19.00 WIB",
    kontak: "081228899001",
    fotoSampul: "/images/umkm-kuliner-sambal.jpg",
    temaEtalase: "kuliner",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 196,
    pengguna: { id: "usr-sari", nama: "Sari Hartati", email: "sari@sambalnusarasa.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokBanyumanik,
    produk: [
      {
        id: "prod-5",
        umkmId: "umkm-sambal",
        nama: "Sambal Bawang Jeruk Purut 200g",
        harga: 28000,
        deskripsi: "Cabai rawit segar dengan bawang merah tumbuk dan aroma daun jeruk.",
        foto: "/images/umkm-kuliner-sambal.jpg",
        tersedia: true,
      },
      {
        id: "prod-6",
        umkmId: "umkm-sambal",
        nama: "Kacang Bawang Daun Jeruk 250g",
        harga: 32000,
        deskripsi: "Kacang tanah kupas renyah dengan irisan bawang putih garing.",
        foto: "/images/umkm-kuliner-sambal.jpg",
        tersedia: true,
      },
      {
        id: "prod-6b",
        umkmId: "umkm-sambal",
        nama: "Abon Sapi Rempah Rumahan 150g",
        harga: 46000,
        deskripsi: "Serat daging sapi pilihan dimasak kering dengan bumbu ketumbar dan lengkuas.",
        foto: "/images/umkm-kuliner-sambal.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmTenun: ApiUmkm = {
    id: "umkm-tenun",
    penggunaId: "usr-laras",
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
    temaEtalase: "midnight",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 241,
    pengguna: { id: "usr-laras", nama: "Larasati Ningrum", email: "laras@tenunbumi.id", peran: "UMKM" },
    kategori: katFashion,
    lokasi: lokTengah,
    produk: [
      {
        id: "prod-7",
        umkmId: "umkm-tenun",
        nama: "Kemeja Linen Tenun Ikat Indigo",
        harga: 245000,
        deskripsi: "Potongan santai dari linen bernapas dengan aksen tenun ikat.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
      {
        id: "prod-8",
        umkmId: "umkm-tenun",
        nama: "Selendang Katun Pewarna Alam",
        harga: 165000,
        deskripsi: "Tenun katun halus bermotif garis indigo dan daun ketapang.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
      {
        id: "prod-8b",
        umkmId: "umkm-tenun",
        nama: "Outer Katun Lurik Sogan",
        harga: 215000,
        deskripsi: "Luaran kasual berbahan lurik tenun tangan untuk kerja maupun acara keluarga.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmJamu: ApiUmkm = {
    id: "umkm-jamu",
    penggunaId: "usr-sekar",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 218,
    pengguna: { id: "usr-sekar", nama: "Sekar Ayu Lestari", email: "sekar@jamusekar.id", peran: "UMKM" },
    kategori: katKopi,
    lokasi: lokTengah,
    produk: [
      {
        id: "prod-13",
        umkmId: "umkm-jamu",
        nama: "Kunyit Asam Gula Aren 500ml",
        harga: 20000,
        deskripsi: "Perasan kunyit segar dan asam jawa matang dalam botol kaca higienis.",
        foto: "/images/umkm-jamu-rempah.jpg",
        tersedia: true,
      },
      {
        id: "prod-14",
        umkmId: "umkm-jamu",
        nama: "Beras Kencur Jahe Emprit 500ml",
        harga: 22000,
        deskripsi: "Hangat, lembut, dan cocok diminum dingin maupun hangat selepas kerja.",
        foto: "/images/umkm-jamu-rempah.jpg",
        tersedia: true,
      },
      {
        id: "prod-15",
        umkmId: "umkm-jamu",
        nama: "Paket Wedang Uwuh Kering Isi 6",
        harga: 34000,
        deskripsi: "Kayu secang, cengkeh, kapulaga, dan jahe kering siap seduh untuk keluarga.",
        foto: "/images/umkm-jamu-rempah.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKue: ApiUmkm = {
    id: "umkm-kue",
    penggunaId: "usr-yuni",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 175,
    pengguna: { id: "usr-yuni", nama: "Yuniarti Rahayu", email: "yuni@kuepasaryuni.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokPedurungan,
    produk: [
      {
        id: "prod-16",
        umkmId: "umkm-kue",
        nama: "Klepon Pandan Gula Jawa (Isi 10)",
        harga: 15000,
        deskripsi: "Tepung ketan lembut berbalut kelapa parut kukus dengan gula aren lumer.",
        foto: "/images/umkm-kue-pasar.jpg",
        tersedia: true,
      },
      {
        id: "prod-17",
        umkmId: "umkm-kue",
        nama: "Kue Lapis Pandan Santan (1 Box)",
        harga: 38000,
        deskripsi: "Berlapis kenyal dengan harum pandan suji alami tanpa pewarna sintetis.",
        foto: "/images/umkm-kue-pasar.jpg",
        tersedia: true,
      },
      {
        id: "prod-18",
        umkmId: "umkm-kue",
        nama: "Tampah Jajanan Pasar 30 Pcs",
        harga: 95000,
        deskripsi: "Isian campur klepon, putu ayu, risoles ragout, dan lemper ayam siap saji.",
        foto: "/images/umkm-kue-pasar.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKeramik: ApiUmkm = {
    id: "umkm-keramik",
    penggunaId: "usr-bayu",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 209,
    pengguna: { id: "usr-bayu", nama: "Bayu Aji Santoso", email: "bayu@keramikungaran.id", peran: "UMKM" },
    kategori: katKriya,
    lokasi: lokBanyumanik,
    produk: [
      {
        id: "prod-19",
        umkmId: "umkm-keramik",
        nama: "Mug Keramik Glasir Biru Indigo 280ml",
        harga: 65000,
        deskripsi: "Pegangan ergonomis dan dinding tebal menjaga suhu kopi lebih lama.",
        foto: "/images/umkm-keramik-indigo.jpg",
        tersedia: true,
      },
      {
        id: "prod-20",
        umkmId: "umkm-keramik",
        nama: "Piring Saji Stoneware 24cm",
        harga: 78000,
        deskripsi: "Finishing matte lembut untuk penyajian hidangan rumah maupun kedai.",
        foto: "/images/umkm-keramik-indigo.jpg",
        tersedia: true,
      },
      {
        id: "prod-21",
        umkmId: "umkm-keramik",
        nama: "Set Teko & 2 Cangkir Teh Minimalis",
        harga: 185000,
        deskripsi: "Satu teko 500ml dan dua cangkir senada dikemas kotak pelindung kraft.",
        foto: "/images/umkm-keramik-indigo.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKriya: ApiUmkm = {
    id: "umkm-kriya",
    penggunaId: "usr-hendra",
    slug: "anyam-kriya-joglo",
    namaUsaha: "Anyam Kriya Joglo",
    deskripsi:
      "Tas tote kanvas celup alam, dompet kulit jahit tangan, dan nampan anyaman rotan untuk rumah tangga dan suvenir.",
    kategoriId: katKriya.id,
    lokasiId: lokGunungpati.id,
    alamatLengkap: "Jl. Raya Sekaran No. 9, Kec. Gunungpati",
    jamBuka: "09.00 - 17.30 WIB",
    kontak: "085711223344",
    fotoSampul: "/images/umkm-kriya-rotan.jpg",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 163,
    pengguna: { id: "usr-hendra", nama: "Hendra Kusuma", email: "hendra@anyamkriya.id", peran: "UMKM" },
    kategori: katKriya,
    lokasi: lokGunungpati,
    produk: [
      {
        id: "prod-9",
        umkmId: "umkm-kriya",
        nama: "Nampan Rotan Anyam Diameter 28cm",
        harga: 85000,
        deskripsi: "Anyaman rotan rapat berlapis pelindung aman untuk saji makanan.",
        foto: "/images/umkm-kriya-rotan.jpg",
        tersedia: true,
      },
      {
        id: "prod-10",
        umkmId: "umkm-kriya",
        nama: "Tas Tote Kanvas Ecoprint",
        harga: 135000,
        deskripsi: "Tas bahu kanvas tebal dengan motif cetak daun alami.",
        foto: "/images/umkm-kriya-fashion.jpg",
        tersedia: true,
      },
      {
        id: "prod-11",
        umkmId: "umkm-kriya",
        nama: "Dompet Lipat Kulit Sapi Nabati",
        harga: 190000,
        deskripsi: "Jahitan benang lilin tangan dengan 6 slot kartu rapi.",
        foto: "/images/umkm-tas-kulit-sepatu.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmBatik: ApiUmkm = {
    id: "umkm-batik",
    penggunaId: "usr-sri",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 154,
    pengguna: { id: "usr-sri", nama: "Sri Mulyani", email: "sri@batikpesisir.id", peran: "UMKM" },
    kategori: katFashion,
    lokasi: lokPedurungan,
    produk: [
      {
        id: "prod-22",
        umkmId: "umkm-batik",
        nama: "Syal Katun Primisima Indigo",
        harga: 115000,
        deskripsi: "Katun halus bermotif ombak pesisir dengan pewarnaan biru tua tahan cuci.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
      {
        id: "prod-23",
        umkmId: "umkm-batik",
        nama: "Kemeja Batik Cap Modern Lengan Pendek",
        harga: 195000,
        deskripsi: "Jahitan rapi berlapis furing katun adem untuk suasana kerja santai.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
      {
        id: "prod-24",
        umkmId: "umkm-batik",
        nama: "Kain Batik Tulis Motif Ombak (2.2m)",
        harga: 310000,
        deskripsi: "Digambar tangan memakai canting tembaga dengan detail titik halus.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmRoastery: ApiUmkm = {
    id: "umkm-roastery",
    penggunaId: "usr-doni",
    slug: "roastery-kopi-merbabu",
    namaUsaha: "Roastery Kopi Merbabu Lokal",
    deskripsi:
      "Penyangraian skala kecil biji kopi arabika lereng Merbabu dan Temanggung yang dipetik merah langsung dari kelompok tani.",
    kategoriId: katKopi.id,
    lokasiId: lokGunungpati.id,
    alamatLengkap: "Jl. Raya Gunungpati KM 4, Kec. Gunungpati",
    jamBuka: "08.00 - 20.00 WIB",
    kontak: "081390887766",
    fotoSampul: "/images/umkm-kopi-sangrai.jpg",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 189,
    pengguna: { id: "usr-doni", nama: "Doni Saputra", email: "doni@kopimerbabu.id", peran: "UMKM" },
    kategori: katKopi,
    lokasi: lokGunungpati,
    produk: [
      {
        id: "prod-25",
        umkmId: "umkm-roastery",
        nama: "Arabika Merbabu Washed 200g",
        harga: 74000,
        deskripsi: "Profil sangrai medium dengan aroma jeruk manis dan cokelat ringan.",
        foto: "/images/umkm-kopi-sangrai.jpg",
        tersedia: true,
      },
      {
        id: "prod-26",
        umkmId: "umkm-roastery",
        nama: "Cold Brew Hitam Botol 250ml",
        harga: 24000,
        deskripsi: "Ekstraksi dingin 14 jam menghasilkan rasa halus rendah asam.",
        foto: "/images/hero-umkm-kopi.jpg",
        tersedia: true,
      },
      {
        id: "prod-27",
        umkmId: "umkm-roastery",
        nama: "Paket Seduh Rumahan (Biji + Filter)",
        harga: 145000,
        deskripsi: "Dua bungkus biji sangrai segar 200g lengkap dengan kertas saring.",
        foto: "/images/umkm-kopi-sangrai.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmLumpia: ApiUmkm = {
    id: "umkm-lumpia",
    penggunaId: "usr-tini",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 312,
    pengguna: { id: "usr-tini", nama: "Kartini Susilo", email: "tini@lumpiabutini.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokTengah,
    produk: [
      {
        id: "prod-29",
        umkmId: "umkm-lumpia",
        nama: "Lumpia Goreng Rebung Udang (Isi 5)",
        harga: 55000,
        deskripsi: "Kulit tipis renyah tidak berminyak dengan saus kental dan daun bawang segar.",
        foto: "/images/umkm-lumpia-semarang.jpg",
        tersedia: true,
      },
      {
        id: "prod-30",
        umkmId: "umkm-lumpia",
        nama: "Lumpia Basah Rebung Ayam (Isi 5)",
        harga: 52000,
        deskripsi: "Kulit lembut hangat cocok disantap langsung di sore hari.",
        foto: "/images/umkm-lumpia-semarang.jpg",
        tersedia: true,
      },
      {
        id: "prod-31",
        umkmId: "umkm-lumpia",
        nama: "Paket Buah Tangan Vakum Isi 10",
        harga: 108000,
        deskripsi: "Dikemas kedap udara tahan perjalanan 3 hari untuk kirim ke luar kota.",
        foto: "/images/umkm-lumpia-semarang.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmTeh: ApiUmkm = {
    id: "umkm-teh",
    penggunaId: "usr-nira",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 227,
    pengguna: { id: "usr-nira", nama: "Nira Kusuma", email: "nira@tehnira.id", peran: "UMKM" },
    kategori: katKopi,
    lokasi: lokTembalang,
    produk: [
      {
        id: "prod-32",
        umkmId: "umkm-teh",
        nama: "Es Teh Melati Madu Hutan",
        harga: 15000,
        deskripsi: "Seduhan daun teh melati wangi dengan madu hutan murni tanpa sirup.",
        foto: "/images/umkm-es-matcha-teh.jpg",
        tersedia: true,
      },
      {
        id: "prod-33",
        umkmId: "umkm-teh",
        nama: "Pandan Matcha Oat Latte",
        harga: 23000,
        deskripsi: "Perpaduan bubuk matcha murni, ekstrak pandan alami, dan susu gandum.",
        foto: "/images/umkm-es-matcha-teh.jpg",
        tersedia: true,
      },
      {
        id: "prod-34",
        umkmId: "umkm-teh",
        nama: "Teh Tubruk Melati Kaleng 100g",
        harga: 48000,
        deskripsi: "Daun teh pilihan dalam kaleng kedap aroma untuk seduhan di rumah.",
        foto: "/images/umkm-es-matcha-teh.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKayu: ApiUmkm = {
    id: "umkm-kayu",
    penggunaId: "usr-joko",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 184,
    pengguna: { id: "usr-joko", nama: "Joko Santoso", email: "joko@kayujatigunungpati.id", peran: "UMKM" },
    kategori: katKriya,
    lokasi: lokGunungpati,
    produk: [
      {
        id: "prod-35",
        umkmId: "umkm-kayu",
        nama: "Talenan Saji Kayu Jati 30cm",
        harga: 72000,
        deskripsi: "Diampelas halus dan dilapisi beeswax alami aman bersentuhan dengan makanan.",
        foto: "/images/umkm-kayu-ukir.jpg",
        tersedia: true,
      },
      {
        id: "prod-36",
        umkmId: "umkm-kayu",
        nama: "Set Sendok & Spatula Jati (4 Pcs)",
        harga: 64000,
        deskripsi: "Kuat, ringan, dan tidak menggores permukaan wajan anti lengket.",
        foto: "/images/umkm-kayu-ukir.jpg",
        tersedia: true,
      },
      {
        id: "prod-37",
        umkmId: "umkm-kayu",
        nama: "Tatakan Gelas Ukir Kawung (Isi 6)",
        harga: 58000,
        deskripsi: "Cocok untuk meja tamu rumah maupun pelengkap sajian kedai kopi.",
        foto: "/images/umkm-kayu-ukir.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKulit: ApiUmkm = {
    id: "umkm-kulit",
    penggunaId: "usr-bambang",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 236,
    pengguna: { id: "usr-bambang", nama: "Bambang Wijaya", email: "bambang@kulitpandean.id", peran: "UMKM" },
    kategori: katFashion,
    lokasi: lokTengah,
    produk: [
      {
        id: "prod-38",
        umkmId: "umkm-kulit",
        nama: "Sandal Kulit Sapi Jahit Sol",
        harga: 185000,
        deskripsi: "Alas empuk mengikuti bentuk kaki dengan sol karet anti selip.",
        foto: "/images/umkm-tas-kulit-sepatu.jpg",
        tersedia: true,
      },
      {
        id: "prod-39",
        umkmId: "umkm-kulit",
        nama: "Tas Selempang Kulit Minimalis",
        harga: 295000,
        deskripsi: "Kulit nabati warna cokelat madu muat ponsel, dompet, dan buku catatan.",
        foto: "/images/umkm-tas-kulit-sepatu.jpg",
        tersedia: true,
      },
      {
        id: "prod-40",
        umkmId: "umkm-kulit",
        nama: "Cardholder Kulit 4 Slot",
        harga: 95000,
        deskripsi: "Ringkas untuk saku depan dengan tepi kulit dipoles rapi.",
        foto: "/images/umkm-tas-kulit-sepatu.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmBandeng: ApiUmkm = {
    id: "umkm-bandeng",
    penggunaId: "usr-slamet",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 268,
    pengguna: { id: "usr-slamet", nama: "Slamet Riyadi", email: "slamet@bandengslamet.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokPedurungan,
    produk: [
      {
        id: "prod-41",
        umkmId: "umkm-bandeng",
        nama: "Bandeng Presto Vakum (Isi 2 Ekor)",
        harga: 62000,
        deskripsi: "Termasuk 2 bungkus sambal bajak khas siap santap bersama nasi hangat.",
        foto: "/images/umkm-bandeng-presto.jpg",
        tersedia: true,
      },
      {
        id: "prod-42",
        umkmId: "umkm-bandeng",
        nama: "Otak Otak Bandeng Bakar",
        harga: 48000,
        deskripsi: "Daging bandeng halus dibumbui santan dan rempah lalu dibungkus daun pisang.",
        foto: "/images/umkm-bandeng-presto.jpg",
        tersedia: true,
      },
      {
        id: "prod-43",
        umkmId: "umkm-bandeng",
        nama: "Sambal Terasi Limau Botol 150g",
        harga: 24000,
        deskripsi: "Sambal pendamping gurih pedas dengan perasan jeruk limau segar.",
        foto: "/images/umkm-kuliner-sambal.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKedelai: ApiUmkm = {
    id: "umkm-kedelai",
    penggunaId: "usr-karno",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 149,
    pengguna: { id: "usr-karno", nama: "Sukarno Hadi", email: "karno@kedelaikarno.id", peran: "UMKM" },
    kategori: katKopi,
    lokasi: lokBanyumanik,
    produk: [
      {
        id: "prod-44",
        umkmId: "umkm-kedelai",
        nama: "Susu Kedelai Murni Gula Batu 500ml",
        harga: 14000,
        deskripsi: "Tekstur lembut tidak langu, dimasak segar tiap pukul 04.30 pagi.",
        foto: "/images/umkm-susu-kedelai-tahu.jpg",
        tersedia: true,
      },
      {
        id: "prod-45",
        umkmId: "umkm-kedelai",
        nama: "Susu Kedelai Jahe Hangat 500ml",
        harga: 16000,
        deskripsi: "Perpaduan sari kedelai dan rebusan jahe geprek penghangat badan.",
        foto: "/images/umkm-susu-kedelai-tahu.jpg",
        tersedia: true,
      },
      {
        id: "prod-46",
        umkmId: "umkm-kedelai",
        nama: "Tahu Sutera Putih Segar (1 Kotak)",
        harga: 18000,
        deskripsi: "Isi 8 potong tahu lembut siap kukus, sup, atau goreng tepung.",
        foto: "/images/umkm-susu-kedelai-tahu.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmKebaya: ApiUmkm = {
    id: "umkm-kebaya",
    penggunaId: "usr-srikandi",
    slug: "lurik-kebaya-srikandi",
    namaUsaha: "Lurik & Kebaya Harian Srikandi",
    deskripsi:
      "Rumah jahit lokal menghadirkan kebaya katun encim bordir halus dan rok lilit lurik yang ringan dipakai kuliah maupun acara resmi.",
    kategoriId: katFashion.id,
    lokasiId: lokBanyumanik.id,
    alamatLengkap: "Jl. Sukun Raya No. 27, Kec. Banyumanik",
    jamBuka: "09.00 - 19.00 WIB",
    kontak: "081325009988",
    fotoSampul: "/images/umkm-kebaya-bordir.jpg",
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 192,
    pengguna: { id: "usr-srikandi", nama: "Retno Srikandi", email: "retno@luriksrikandi.id", peran: "UMKM" },
    kategori: katFashion,
    lokasi: lokBanyumanik,
    produk: [
      {
        id: "prod-47",
        umkmId: "umkm-kebaya",
        nama: "Kebaya Encim Katun Bordir Halus",
        harga: 225000,
        deskripsi: "Katun sejuk menyerap keringat dengan bordir bunga kecil di tepi kancing.",
        foto: "/images/umkm-kebaya-bordir.jpg",
        tersedia: true,
      },
      {
        id: "prod-48",
        umkmId: "umkm-kebaya",
        nama: "Rok Lilit Lurik Tenun Tangan",
        harga: 175000,
        deskripsi: "Dilengkapi tali pinggang praktis sehingga mudah menyesuaikan ukuran.",
        foto: "/images/umkm-batik-tenun.jpg",
        tersedia: true,
      },
      {
        id: "prod-49",
        umkmId: "umkm-kebaya",
        nama: "Blus Katun Toyobo Kerah Shanghai",
        harga: 160000,
        deskripsi: "Potongan rapi berlengan 7/8 cocok untuk kerja kantor dan pertemuan.",
        foto: "/images/umkm-kebaya-bordir.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmSourdough: ApiUmkm = {
    id: "umkm-sourdough",
    penggunaId: "usr-vina",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 204,
    pengguna: { id: "usr-vina", nama: "Vina Permatasari", email: "vina@sourdoughtembalang.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokTembalang,
    produk: [
      {
        id: "prod-50",
        umkmId: "umkm-sourdough",
        nama: "Country Sourdough Loaf 500g",
        harga: 45000,
        deskripsi: "Kulit garing karamel dengan remah lembut beraroma gandum utuh.",
        foto: "/images/umkm-sourdough-granola.jpg",
        tersedia: true,
      },
      {
        id: "prod-51",
        umkmId: "umkm-sourdough",
        nama: "Granola Madu Kayu Manis 250g",
        harga: 52000,
        deskripsi: "Campuran oat panggang, kacang mede, biji labu, dan madu bunga lokal.",
        foto: "/images/umkm-sourdough-granola.jpg",
        tersedia: true,
      },
      {
        id: "prod-52",
        umkmId: "umkm-sourdough",
        nama: "Cinnamon Roll Gula Palem (Isi 4)",
        harga: 48000,
        deskripsi: "Roti gulung kayu manis lembut dipanggang tiap pagi dengan glasir tipis.",
        foto: "/images/umkm-sourdough-granola.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmLilin: ApiUmkm = {
    id: "umkm-lilin",
    penggunaId: "usr-clara",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 178,
    pengguna: { id: "usr-clara", nama: "Clara Wijaya", email: "clara@kalimasalami.id", peran: "UMKM" },
    kategori: katKriya,
    lokasi: lokTengah,
    produk: [
      {
        id: "prod-53",
        umkmId: "umkm-lilin",
        nama: "Lilin Soy Wax Aroma Serai & Jeruk",
        harga: 68000,
        deskripsi: "Dituang ke gelas keramik pakai ulang dengan durasi nyala hingga 35 jam.",
        foto: "/images/umkm-lilin-sabun.jpg",
        tersedia: true,
      },
      {
        id: "prod-54",
        umkmId: "umkm-lilin",
        nama: "Sabun Batang Minyak Kelapa & Kopi",
        harga: 32000,
        deskripsi: "Membantu mengangkat sel kulit mati secara lembut tanpa deterjen keras.",
        foto: "/images/umkm-lilin-sabun.jpg",
        tersedia: true,
      },
      {
        id: "prod-55",
        umkmId: "umkm-lilin",
        nama: "Paket Kado 2 Lilin & 1 Sabun Alami",
        harga: 155000,
        deskripsi: "Dikemas kotak kraft pita kain siap diberikan untuk hadiah rekan.",
        foto: "/images/umkm-lilin-sabun.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmCokelat: ApiUmkm = {
    id: "umkm-cokelat",
    penggunaId: "usr-fajar",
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
    statusVerifikasi: "TERVERIFIKASI",
    catatanAdmin: null,
    jumlahKunjungan: 167,
    pengguna: { id: "usr-fajar", nama: "Fajar Nugraha", email: "fajar@cokelatpedurungan.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokPedurungan,
    produk: [
      {
        id: "prod-56",
        umkmId: "umkm-cokelat",
        nama: "Dark Chocolate 70% Kakao Jawa 80g",
        harga: 36000,
        deskripsi: "Rasa cokelat pekat dengan catatan aroma buah kering alami.",
        foto: "/images/umkm-cokelat-mete.jpg",
        tersedia: true,
      },
      {
        id: "prod-57",
        umkmId: "umkm-cokelat",
        nama: "Kacang Mete Panggang Madu 200g",
        harga: 64000,
        deskripsi: "Mete utuh renyah dipanggang tipis bersama madu dan garam laut.",
        foto: "/images/umkm-cokelat-mete.jpg",
        tersedia: true,
      },
      {
        id: "prod-58",
        umkmId: "umkm-cokelat",
        nama: "Choco Almond Clusters Toples 180g",
        harga: 49000,
        deskripsi: "Irisan kacang almond panggang dibalut cokelat hitam renyah.",
        foto: "/images/umkm-cokelat-mete.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmPending: ApiUmkm = {
    id: "umkm-keripik",
    penggunaId: "usr-dewi",
    slug: "keripik-nusa-rasa",
    namaUsaha: "Keripik Nusa Rasa",
    deskripsi:
      "Aneka keripik singkong balado, tempe sagu renyah, dan buah tangan rumahan kemasan kedap udara.",
    kategoriId: katKuliner.id,
    lokasiId: lokPedurungan.id,
    alamatLengkap: "Jl. Majapahit No. 210, Kec. Pedurungan",
    jamBuka: "08.30 - 20.00 WIB",
    kontak: "081788990022",
    fotoSampul: "/images/umkm-kuliner-sambal.jpg",
    statusVerifikasi: "MENUNGGU",
    catatanAdmin: null,
    jumlahKunjungan: 0,
    pengguna: { id: "usr-dewi", nama: "Dewi Lestari", email: "dewi@keripiknusa.id", peran: "UMKM" },
    kategori: katKuliner,
    lokasi: lokPedurungan,
    produk: [
      {
        id: "prod-12",
        umkmId: "umkm-keripik",
        nama: "Keripik Tempe Sagu Renyah 150g",
        harga: 16000,
        deskripsi: "Irisan tipis tempe kedelai lokal digoreng minyak baru.",
        foto: "/images/umkm-kuliner-sambal.jpg",
        tersedia: true,
      },
    ],
  };

  const umkmPending2: ApiUmkm = {
    id: "umkm-rajut",
    penggunaId: "usr-murni",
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
    statusVerifikasi: "MENUNGGU",
    catatanAdmin: null,
    jumlahKunjungan: 0,
    pengguna: { id: "usr-murni", nama: "Murniati", email: "murni@rajutmurni.id", peran: "UMKM" },
    kategori: katKriya,
    lokasi: lokTembalang,
    produk: [
      {
        id: "prod-28",
        umkmId: "umkm-rajut",
        nama: "Set 4 Tatakan Gelas Rajut Katun",
        harga: 42000,
        deskripsi: "Benang katun tebal mudah dicuci untuk meja makan atau kedai kopi.",
        foto: "/images/umkm-kriya-fashion.jpg",
        tersedia: true,
      },
    ],
  };

  const kreators: ApiKreator[] = [
    {
      id: "kr-rina",
      penggunaId: "usr-rina",
      namaStudio: "Studio Karsa Rina",
      bio: "Fotografer produk kuliner dan kriya dengan pencahayaan alami serta penata gaya kemasan UMKM.",
      kategoriId: katFoto.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 180000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.8,
      kontak: "081299001122",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-rina", nama: "Rina Wulandari", email: "rina@studiokarsa.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokTembalang,
      portofolio: [
        {
          id: "pf-1",
          kreatorId: "kr-rina",
          judul: "Sesi Foto Menu Kopi & Roti Pagi",
          ringkasan: "12 foto resolusi tinggi dengan cahaya jendela alami untuk katalog dan media sosial.",
          gambar: "/images/hero-umkm-kopi.jpg",
          tahun: 2026,
        },
        {
          id: "pf-2",
          kreatorId: "kr-rina",
          judul: "Penataan Produk Keramik & Tenun",
          ringkasan: "Foto katalog dengan latar netral dan detail tekstur bahan.",
          gambar: "/images/umkm-keramik-indigo.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-bima",
      penggunaId: "usr-bima",
      namaStudio: "Bima Lensa Produk",
      bio: "Spesialis foto katalog toko daring, menu minuman dingin, dan komposisi produk berlatar bersih.",
      kategoriId: katFoto.id,
      lokasiId: lokTengah.id,
      hargaMulai: 240000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081344556677",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-bima", nama: "Bima Sakti Nugroho", email: "bima@bimalensa.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokTengah,
      portofolio: [
        {
          id: "pf-3",
          kreatorId: "kr-bima",
          judul: "Sesi Foto Kuliner Klepon, Lapis & Sambal",
          ringkasan: "Pengambilan sudut atas dengan reflektor kain linen untuk menu warung & catering.",
          gambar: "/images/kreator-food-shoot.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-raka",
      penggunaId: "usr-raka",
      namaStudio: "Raka Cahaya Studio",
      bio: "Foto minuman botol, jamu tradisional, dan kue pasar dengan tampilan cerah seperti majalah kuliner.",
      kategoriId: katFoto.id,
      lokasiId: lokSemarangOr(lokBanyumanik),
      hargaMulai: 205000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.7,
      kontak: "081233448877",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-raka", nama: "Raka Pradipta", email: "raka@rakacahaya.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokBanyumanik,
      portofolio: [
        {
          id: "pf-10",
          kreatorId: "kr-raka",
          judul: "Foto Botol Jamu & Rempah Alami",
          ringkasan: "10 foto pencahayaan siang bersih untuk etalase dan poster meja.",
          gambar: "/images/umkm-jamu-rempah.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-sari",
      penggunaId: "usr-sari-v",
      namaStudio: "Sari Visual Lokal",
      bio: "Membantu UMKM pemula memiliki foto produk yang layak pakai dengan anggaran terjangkau.",
      kategoriId: katFoto.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 150000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.4,
      kontak: "085677889900",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-sari-v", nama: "Sari Amalia", email: "sari@sarivisual.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokBanyumanik,
      portofolio: [
        {
          id: "pf-4",
          kreatorId: "kr-sari",
          judul: "Koleksi Foto Tote Bag & Kriya Rotan",
          ringkasan: "8 foto gaya hidup di permukaan kayu dan linen untuk etalase daring.",
          gambar: "/images/umkm-kriya-rotan.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-dimas",
      penggunaId: "usr-dimas",
      namaStudio: "Dimas Frame Studio",
      bio: "Fotografer produk cepat untuk UMKM kuliner dan kerajinan lokal.",
      kategoriId: katFoto.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 125000,
      estimasiHari: 14,
      kapasitasTersedia: false,
      ratingHistori: 4.7,
      kontak: "081933445566",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-dimas", nama: "Dimas Pratama", email: "dimas@dimasframe.id", peran: "KREATOR" },
      kategori: katFoto,
      lokasi: lokPedurungan,
      portofolio: [
        {
          id: "pf-5",
          kreatorId: "kr-dimas",
          judul: "Katalog Busana Linen & Tenun",
          ringkasan: "Pemotretan studio pakaian siap jual.",
          gambar: "/images/umkm-batik-tenun.jpg",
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
      hargaMulai: 275000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.9,
      kontak: "081288776655",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-tara", nama: "Tara Kusumawati", email: "tara@taraaksara.id", peran: "KREATOR" },
      kategori: katDesain,
      lokasi: lokTengah,
      portofolio: [
        {
          id: "pf-6",
          kreatorId: "kr-tara",
          judul: "Sistem Label & Pouch Kopi Nusantara",
          ringkasan: "Konsep label siap cetak untuk kemasan kraft 250g dan 500g.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-gilang",
      penggunaId: "usr-gilang",
      namaStudio: "Gilang Reka Logo",
      bio: "Desain logo ringkas, kartu nama, dan papan menu kedai agar mudah dibaca pelanggan.",
      kategoriId: katDesain.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 195000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.5,
      kontak: "085233445566",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-gilang", nama: "Gilang Mahendra", email: "gilang@rekagilang.id", peran: "KREATOR" },
      kategori: katDesain,
      lokasi: lokTembalang,
      portofolio: [
        {
          id: "pf-7",
          kreatorId: "kr-gilang",
          judul: "Identitas Kemasan Pangan Lokal",
          ringkasan: "Palet warna, ikon produk, dan panduan stiker kemasan.",
          gambar: "/images/creator-packaging-design.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-maya",
      penggunaId: "usr-maya",
      namaStudio: "Maya Grafis Semarang",
      bio: "Desainer stiker botol, dus kue pasar, dan katalog cetak QR meja untuk warung sekitar Semarang.",
      kategoriId: katDesain.id,
      lokasiId: lokPedurungan.id,
      hargaMulai: 220000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.7,
      kontak: "081399224466",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-maya", nama: "Maya Puspita", email: "maya@mayagrafis.id", peran: "KREATOR" },
      kategori: katDesain,
      lokasi: lokPedurungan,
      portofolio: [
        {
          id: "pf-11",
          kreatorId: "kr-maya",
          judul: "Label Botol Jamu & Kotak Kue",
          ringkasan: "Tata letak stiker tahan air siap cetak di percetakan lokal.",
          gambar: "/images/umkm-jamu-rempah.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-nadia",
      penggunaId: "usr-nadia",
      namaStudio: "Nadia Konten Lokal",
      bio: "Pembuatan video pendek promosi gerai, penulisan takarir, dan jadwal unggah mingguan UMKM.",
      kategoriId: katKonten.id,
      lokasiId: lokBanyumanik.id,
      hargaMulai: 210000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.7,
      kontak: "081322114455",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-nadia", nama: "Nadia Putri", email: "nadia@nadiakonten.id", peran: "KREATOR" },
      kategori: katKonten,
      lokasi: lokBanyumanik,
      portofolio: [
        {
          id: "pf-8",
          kreatorId: "kr-nadia",
          judul: "Seri Video Cerita Dapur Kedai Kopi",
          ringkasan: "3 video vertikal berdurasi 30 detik menyoroti proses seduh harian.",
          gambar: "/images/kreator-video-reels.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-bagas",
      penggunaId: "usr-bagas",
      namaStudio: "Bagas Reel & Cerita",
      bio: "Produksi video singkat profil pengrajin dan liputan suasana warung agar mudah dikenal warga sekitar.",
      kategoriId: katKonten.id,
      lokasiId: lokTembalang.id,
      hargaMulai: 175000,
      estimasiHari: 2,
      kapasitasTersedia: true,
      ratingHistori: 4.6,
      kontak: "085722339911",
      statusVerifikasi: "TERVERIFIKASI",
      catatanAdmin: null,
      pengguna: { id: "usr-bagas", nama: "Bagas Setiawan", email: "bagas@bagasreel.id", peran: "KREATOR" },
      kategori: katKonten,
      lokasi: lokTembalang,
      portofolio: [
        {
          id: "pf-12",
          kreatorId: "kr-bagas",
          judul: "Liputan Pagi Dapur Kue Pasar",
          ringkasan: "Video singkat 45 detik menyoroti proses pembuatan klepon dan kue lapis.",
          gambar: "/images/umkm-kue-pasar.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-farhan",
      penggunaId: "usr-farhan",
      namaStudio: "Farhan Media Promo",
      bio: "Konten promosi singkat dan katalog WhatsApp Business untuk warung serta toko kerajinan.",
      kategoriId: katKonten.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 165000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.3,
      kontak: "081899887766",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      pengguna: { id: "usr-farhan", nama: "Farhan Hakim", email: "farhan@farhanmedia.id", peran: "KREATOR" },
      kategori: katKonten,
      lokasi: lokGunungpati,
      portofolio: [
        {
          id: "pf-9",
          kreatorId: "kr-farhan",
          judul: "Poster Digital & Video Menu Mingguan",
          ringkasan: "Paket 6 konten promosi mingguan siap unggah.",
          gambar: "/images/hero-umkm-kopi.jpg",
          tahun: 2026,
        },
      ],
    },
    {
      id: "kr-arif",
      penggunaId: "usr-arif",
      namaStudio: "Arif Kemasan Kreatif",
      bio: "Spesialis desain kemasan hampers kue basah dan kotak suvenir kriya lokal.",
      kategoriId: katDesain.id,
      lokasiId: lokGunungpati.id,
      hargaMulai: 185000,
      estimasiHari: 4,
      kapasitasTersedia: true,
      ratingHistori: 4.4,
      kontak: "081566778800",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      pengguna: { id: "usr-arif", nama: "Arif Budiman", email: "arif@arifkemasan.id", peran: "KREATOR" },
      kategori: katDesain,
      lokasi: lokGunungpati,
      portofolio: [
        {
          id: "pf-13",
          kreatorId: "kr-arif",
          judul: "Kotak Hantaran Keramik & Teh",
          ringkasan: "Rancangan dus pelindung bergaya minimalis dengan selongsong cetak.",
          gambar: "/images/umkm-keramik-indigo.jpg",
          tahun: 2026,
        },
      ],
    },
  ];

  const suppliers: ApiSupplier[] = [
    {
      id: "sup-1",
      umkmId: "umkm-senja",
      nama: "CV Kemas Kraft Nusantara",
      bahanUtama: "Pouch Kopi Kraft & Gelas Paper Cup",
      hargaPerUnit: 1350,
      kualitasSkor: 4.7,
      waktuKirimHari: 2,
      tersedia: true,
      kontak: "081398761122",
    },
    {
      id: "sup-2",
      umkmId: "umkm-senja",
      nama: "UD Kemasan Prima Lokal",
      bahanUtama: "Paper Cup & Dus Roti Cetak",
      hargaPerUnit: 1180,
      kualitasSkor: 4.1,
      waktuKirimHari: 3,
      tersedia: true,
      kontak: "081544332211",
    },
    {
      id: "sup-3",
      umkmId: "umkm-senja",
      nama: "Sentra Karton Banyumanik",
      bahanUtama: "Kotak Kemasan & Tutup Gelas",
      hargaPerUnit: 1520,
      kualitasSkor: 4.9,
      waktuKirimHari: 1,
      tersedia: true,
      kontak: "082177665544",
    },
    {
      id: "sup-5",
      umkmId: "umkm-senja",
      nama: "Koperasi Gula Aren Kendal",
      bahanUtama: "Gula Aren Cair Organik (per 100ml)",
      hargaPerUnit: 1420,
      kualitasSkor: 4.8,
      waktuKirimHari: 2,
      tersedia: true,
      kontak: "081226688990",
    },
    {
      id: "sup-6",
      umkmId: "umkm-senja",
      nama: "Sinar Cetak Label Semarang",
      bahanUtama: "Stiker Anti Air & Segel Tutup Cup",
      hargaPerUnit: 1260,
      kualitasSkor: 4.5,
      waktuKirimHari: 2,
      tersedia: true,
      kontak: "085740998877",
    },
    {
      id: "sup-4",
      umkmId: "umkm-senja",
      nama: "Mitra Plastik Murah Jaya",
      bahanUtama: "Gelas Cup & Sedotan Bambu",
      hargaPerUnit: 980,
      kualitasSkor: 3.6,
      waktuKirimHari: 5,
      tersedia: false,
      kontak: "081900112233",
    },
  ];

  const histori1: ApiHistoriKerja = {
    id: "hk-1",
    permintaanId: "req-1",
    umkmId: "umkm-senja",
    kreatorId: "kr-rina",
    selesai: true,
    rating: 5,
    catatan: "Hasil foto cerah natural dan diserahkan tepat waktu 3 hari.",
    dicatatPada: "2026-11-12T08:30:00.000Z",
  };

  const histori2: ApiHistoriKerja = {
    id: "hk-2",
    permintaanId: "req-4",
    umkmId: "umkm-senja",
    kreatorId: "kr-tara",
    selesai: true,
    rating: 5,
    catatan: "Desain stiker pouch kopi sangat rapi dan langsung siap naik cetak.",
    dicatatPada: "2026-11-16T07:15:00.000Z",
  };

  const briefs: ApiPermintaanJasa[] = [
    {
      id: "req-2",
      umkmId: "umkm-senja",
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Foto produk kemasan biji kopi house blend 250g dan kue tradisional untuk promosi akhir pekan.",
      anggaranMaks: 250000,
      tenggatHari: 5,
      status: "MENINJAU",
      kreatorTerpilihId: null,
      dibuatPada: "2026-11-19T04:15:00.000Z",
      umkm: umkmAndi,
    },
    {
      id: "req-3",
      umkmId: "umkm-senja",
      kategoriJasa: "Konten Promosi",
      deskripsi:
        "3 video pendek 30 detik tentang proses seduh pagi dan promosi paket sarapan kopi plus roti.",
      anggaranMaks: 230000,
      tenggatHari: 4,
      status: "MENINJAU",
      kreatorTerpilihId: null,
      dibuatPada: "2026-11-20T05:00:00.000Z",
      umkm: umkmAndi,
    },
    {
      id: "req-4",
      umkmId: "umkm-senja",
      kategoriJasa: "Desain Logo & Kemasan",
      deskripsi:
        "Pembaruan label stiker pouch biji kopi 250g dengan kode QR menuju katalog daring kedai.",
      anggaranMaks: 300000,
      tenggatHari: 5,
      status: "SELESAI",
      kreatorTerpilihId: "kr-tara",
      dibuatPada: "2026-11-11T04:00:00.000Z",
      kreatorTerpilih: kreators[5],
      umkm: umkmAndi,
      historiKerja: [histori2],
    },
    {
      id: "req-1",
      umkmId: "umkm-senja",
      kategoriJasa: "Foto Produk",
      deskripsi:
        "Foto 10 menu kopi susu dan roti panggang untuk katalog etalase baru serta stiker menu meja.",
      anggaranMaks: 260000,
      tenggatHari: 5,
      status: "SELESAI",
      kreatorTerpilihId: "kr-rina",
      dibuatPada: "2026-11-08T03:00:00.000Z",
      kreatorTerpilih: kreators[0],
      umkm: umkmAndi,
      historiKerja: [histori1],
    },
  ];

  const logs: ApiLogKeputusan[] = [
    {
      id: "log-5",
      penggunaId: "usr-andi",
      masalahId: "msl-5",
      jenis: "SUPPLIER",
      ringkasanMasukan: { jumlahAlternatif: 6, kandidatLolos: 5, kandidatGugur: 1 },
      bobotDipakai: { harga: 0.35, kualitas: 0.4, waktuKirim: 0.25 },
      rekomendasiSistem: "Koperasi Gula Aren Kendal",
      pilihanAkhir: "Koperasi Gula Aren Kendal",
      berbedaDariSaran: false,
      alasan: "Mutu gula aren konsisten untuk rasa kopi susu khas kedai.",
      statusHasil: "SESUAI_HARAPAN",
      ratingHasil: 5,
      catatanEvaluasi: "Aroma aren wangi dan pengiriman tepat hari kedua.",
      dievaluasiPada: "2026-11-21T08:00:00.000Z",
      waktu: "2026-11-20T03:20:00.000Z",
      masalah: {
        id: "msl-5",
        judul: "Pemilihan Pemasok Gula Aren Cair Bulanan",
        referensiId: null,
        hasil: {
          peringkatJson: [
            { nama: "Koperasi Gula Aren Kendal", skor: 0.914, peringkat: 1 },
            { nama: "CV Kemas Kraft Nusantara", skor: 0.885, peringkat: 2 },
            { nama: "Sinar Cetak Label Semarang", skor: 0.861, peringkat: 3 },
          ],
        },
      },
    },
    {
      id: "log-4",
      penggunaId: "usr-andi",
      masalahId: "msl-4",
      jenis: "KREATOR",
      ringkasanMasukan: { kategori: "Desain Logo & Kemasan", kandidatLolos: 3, kandidatGugur: 0 },
      bobotDipakai: { harga: 0.25, rating: 0.4, kesesuaian: 0.35 },
      rekomendasiSistem: "Tara Aksara Kemasan",
      pilihanAkhir: "Tara Aksara Kemasan",
      berbedaDariSaran: false,
      alasan: "Portofolio pouch kopi sangat sesuai dengan nuansa kedai.",
      waktu: "2026-11-12T02:15:00.000Z",
      historiKerja: histori2,
      masalah: {
        id: "msl-4",
        judul: "Pemilihan Desainer Label Pouch Kopi 250g",
        referensiId: "req-4",
        hasil: {
          peringkatJson: [
            { nama: "Tara Aksara Kemasan", skor: 0.928, peringkat: 1 },
            { nama: "Maya Grafis Semarang", skor: 0.881, peringkat: 2 },
            { nama: "Gilang Reka Logo", skor: 0.854, peringkat: 3 },
          ],
        },
      },
    },
    {
      id: "log-3",
      penggunaId: "usr-andi",
      masalahId: "msl-3",
      jenis: "SUPPLIER",
      ringkasanMasukan: { jumlahAlternatif: 6, kandidatLolos: 5, kandidatGugur: 1 },
      bobotDipakai: { harga: 0.65, kualitas: 0.25, waktuKirim: 0.1 },
      rekomendasiSistem: "UD Kemasan Prima Lokal",
      pilihanAkhir: "UD Kemasan Prima Lokal",
      berbedaDariSaran: false,
      alasan: "Fokus menekan biaya cup untuk promo akhir pekan.",
      statusHasil: "TERLAMBAT",
      ratingHasil: 3,
      catatanEvaluasi: "Harga hemat, namun pengiriman mundur ke hari ke-4 saat akhir pekan ramai.",
      dievaluasiPada: "2026-11-18T09:00:00.000Z",
      waktu: "2026-11-17T06:20:00.000Z",
      masalah: {
        id: "msl-3",
        judul: "Pengadaan Cepat Gelas Cup Akhir Pekan",
        referensiId: null,
        hasil: {
          peringkatJson: [
            { nama: "UD Kemasan Prima Lokal", skor: 0.908, peringkat: 1 },
            { nama: "CV Kemas Kraft Nusantara", skor: 0.871, peringkat: 2 },
            { nama: "Sentra Karton Banyumanik", skor: 0.812, peringkat: 3 },
          ],
        },
      },
    },
    {
      id: "log-2",
      penggunaId: "usr-andi",
      masalahId: "msl-2",
      jenis: "SUPPLIER",
      ringkasanMasukan: { jumlahAlternatif: 6, kandidatLolos: 5, kandidatGugur: 1 },
      bobotDipakai: { harga: 0.4, kualitas: 0.35, waktuKirim: 0.25 },
      rekomendasiSistem: "CV Kemas Kraft Nusantara",
      pilihanAkhir: "CV Kemas Kraft Nusantara",
      berbedaDariSaran: false,
      alasan: "Mengikuti rekomendasi peringkat teratas.",
      statusHasil: "SESUAI_HARAPAN",
      ratingHasil: 5,
      catatanEvaluasi: "Pouch kraft tebal, cetakan rapi, dan tiba dalam 2 hari sesuai estimasi.",
      dievaluasiPada: "2026-11-15T10:00:00.000Z",
      waktu: "2026-11-14T04:10:00.000Z",
      masalah: {
        id: "msl-2",
        judul: "Pemilihan Pemasok Gelas & Kemasan Kraft Bulanan",
        referensiId: null,
        hasil: {
          peringkatJson: [
            { nama: "CV Kemas Kraft Nusantara", skor: 0.892, peringkat: 1 },
            { nama: "Sentra Karton Banyumanik", skor: 0.867, peringkat: 2 },
            { nama: "UD Kemasan Prima Lokal", skor: 0.831, peringkat: 3 },
          ],
        },
      },
    },
    {
      id: "log-1",
      penggunaId: "usr-andi",
      masalahId: "msl-1",
      jenis: "KREATOR",
      ringkasanMasukan: {
        kategori: "Foto Produk",
        kandidatLolos: 4,
        kandidatGugur: 1,
        catatanGugur: "Dimas Frame Studio (kapasitas penuh sebelum tenggat)",
      },
      bobotDipakai: { harga: 0.35, rating: 0.35, kesesuaian: 0.3 },
      rekomendasiSistem: "Bima Lensa Produk",
      pilihanAkhir: "Studio Karsa Rina",
      berbedaDariSaran: true,
      alasan:
        "Lokasi Studio Karsa Rina di Tembalang sangat dekat dengan kedai sehingga roti bisa difoto selagi hangat.",
      waktu: "2026-11-09T03:45:00.000Z",
      historiKerja: histori1,
      masalah: {
        id: "msl-1",
        judul: "Pemilihan Fotografer Menu Kopi & Roti Batch 1",
        referensiId: "req-1",
        hasil: {
          peringkatJson: [
            { nama: "Bima Lensa Produk", skor: 0.912, peringkat: 1 },
            { nama: "Studio Karsa Rina", skor: 0.896, peringkat: 2 },
            { nama: "Raka Cahaya Studio", skor: 0.862, peringkat: 3 },
            { nama: "Sari Visual Lokal", skor: 0.815, peringkat: 4 },
          ],
        },
      },
    },
  ];

  const stok: ApiEstimasiStok[] = [
    {
      id: "stk-1",
      umkmId: "umkm-senja",
      namaProduk: "Es Kopi Susu Gula Aren (porsi/hari)",
      rerataPenjualan: 48,
      faktorPenyesuaian: 1.25,
      stokSaatIni: 12,
      perkiraanPermintaan: 60,
      opsiDipilih: "Opsi Rekomendasi (100%)",
      dibuatPada: "2026-11-21T02:00:00.000Z",
    },
    {
      id: "stk-2",
      umkmId: "umkm-senja",
      namaProduk: "Croissant Mentega Klasik",
      rerataPenjualan: 30,
      faktorPenyesuaian: 1.35,
      stokSaatIni: 6,
      perkiraanPermintaan: 41,
      opsiDipilih: "Opsi Aman (+15%)",
      dibuatPada: "2026-11-20T01:45:00.000Z",
    },
    {
      id: "stk-3",
      umkmId: "umkm-senja",
      namaProduk: "Kue Putu Pandan Kelapa",
      rerataPenjualan: 36,
      faktorPenyesuaian: 0.75,
      stokSaatIni: 8,
      perkiraanPermintaan: 27,
      opsiDipilih: "Opsi Hemat (85%)",
      dibuatPada: "2026-11-18T02:15:00.000Z",
    },
  ];

  return {
    kategoris: [katKuliner, katKopi, katFashion, katKriya, katDesain, katFoto, katKonten],
    lokasis: [lokTembalang, lokBanyumanik, lokTengah, lokPedurungan, lokGunungpati],
    umkms: [
      umkmAndi,
      umkmLumpia,
      umkmJamu,
      umkmKeramik,
      umkmTeh,
      umkmKulit,
      umkmKue,
      umkmKayu,
      umkmTenun,
      umkmSambal,
      umkmBandeng,
      umkmSourdough,
      umkmKriya,
      umkmKebaya,
      umkmLilin,
      umkmBatik,
      umkmRoastery,
      umkmCokelat,
      umkmKedelai,
      umkmPending,
      umkmPending2,
    ],
    kreators,
    layanan: [
      {
        id: "lay-karsa-1",
        kreatorId: kreators[0].id,
        judul: "Paket Foto Katalog Menu UMKM (10 Foto HD)",
        deskripsi: "Pemotretan studio pencahayaan alami siap unggah ke etalase & media sosial.",
        deliverables: "10 foto resolusi tinggi, koreksi warna, 2x revisi minor",
        harga: 165000,
        estimasiHari: 3,
        jumlahRevisi: 2,
        aktif: true,
        dibuatPada: "2026-11-10T08:00:00.000Z",
      },
      {
        id: "lay-karsa-2",
        kreatorId: kreators[0].id,
        judul: "Foto Hero Banner & Kemasan Produk",
        deskripsi: "Komposisi penataan properti kayu & kain untuk foto sampul toko unggulan.",
        deliverables: "5 foto hero rasio 16:10 + 4:3, siap cetak poster QR",
        harga: 220000,
        estimasiHari: 4,
        jumlahRevisi: 2,
        aktif: true,
        dibuatPada: "2026-11-14T09:00:00.000Z",
      },
    ],
    penawaran: [],
    suppliers,
    briefs,
    historiKerja: [histori1, histori2],
    logs,
    stok,
    visitChannels: { qr: 42, direktori: 31, tautan: 27 },
    registeredAccounts: [],
  };
}

function lokSemarangOr(lok: ApiLokasi): string {
  return lok.id;
}

const globalForShowcase = globalThis as unknown as { __plpShowcaseStore?: ShowcaseStore };

export function getShowcaseStore(): ShowcaseStore {
  if (!globalForShowcase.__plpShowcaseStore) {
    globalForShowcase.__plpShowcaseStore = createInitialStore();
  }
  return globalForShowcase.__plpShowcaseStore;
}

export function resetShowcaseStoreForTests(): void {
  globalForShowcase.__plpShowcaseStore = createInitialStore();
}

export interface ShowcaseDemoAccount {
  id: string;
  nama: string;
  email: string;
  peran: "UMKM" | "KREATOR" | "ADMIN";
}

const DEMO_ACCOUNTS: ShowcaseDemoAccount[] = [
  { id: "usr-andi", nama: "Andi Prasetyo", email: "andi@kopisenja.id", peran: "UMKM" },
  { id: "usr-rina", nama: "Rina Wulandari", email: "rina@studiokarsa.id", peran: "KREATOR" },
  { id: "usr-admin", nama: "Ratna Wijaya", email: "admin@pasarlokal.id", peran: "ADMIN" },
];

export function authenticateShowcaseAccount(
  email: string,
  password: string
): ShowcaseDemoAccount | null {
  const cleanEmail = email.trim().toLowerCase();
  if (password === "LokalPintar2026!") {
    const seeded = DEMO_ACCOUNTS.find((a) => a.email === cleanEmail);
    if (seeded) return seeded;
  }
  const store = getShowcaseStore();
  const reg = store.registeredAccounts.find(
    (a) => a.email === cleanEmail && a.password === password
  );
  if (reg) {
    return { id: reg.id, nama: reg.nama, email: reg.email, peran: reg.peran };
  }
  return null;
}

export function registerShowcaseAccount(
  body: Record<string, unknown>
):
  | { account: ShowcaseDemoAccount; me: ApiMeResponse }
  | { status: number; error: string } {
  const store = getShowcaseStore();
  const nama = String(body.nama || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const peran = String(body.peran || "").toUpperCase();
  const namaUsahaAtauStudio = String(body.namaUsahaAtauStudio || "").trim();
  const kategoriId = String(body.kategori || "").trim();
  const lokasiId = String(body.area || "").trim();
  const kontak = String(body.kontak || "").trim();

  if (
    nama.length < 3 ||
    !email.includes("@") ||
    password.length < 8 ||
    namaUsahaAtauStudio.length < 3 ||
    !kategoriId ||
    !lokasiId
  ) {
    return {
      status: 400,
      error:
        "Data pendaftaran belum lengkap (nama, email, sandi minimal 8 karakter, usaha/studio, kategori, dan wilayah wajib diisi).",
    };
  }
  if (peran !== "UMKM" && peran !== "KREATOR") {
    return { status: 400, error: "Peran harus berupa UMKM atau KREATOR." };
  }

  const emailTaken =
    DEMO_ACCOUNTS.some((a) => a.email === email) ||
    store.registeredAccounts.some((a) => a.email === email) ||
    store.umkms.some((u) => u.pengguna?.email.toLowerCase() === email) ||
    store.kreators.some((k) => k.pengguna?.email.toLowerCase() === email);
  if (emailTaken) {
    return { status: 409, error: "Email sudah terdaftar. Silakan gunakan email lain." };
  }

  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const userId = `usr-${suffix}`;
  const account: ShowcaseDemoAccount = {
    id: userId,
    nama,
    email,
    peran,
  };
  store.registeredAccounts.push({ ...account, password });

  const lokasi = store.lokasis.find((l) => l.id === lokasiId) ?? store.lokasis[0];

  if (peran === "UMKM") {
    const kategori =
      store.kategoris.find((k) => k.id === kategoriId) ??
      store.kategoris.find((k) => k.untuk === "UMKM") ??
      store.kategoris[0];
    const slugBase =
      namaUsahaAtauStudio
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "usaha";
    const newUmkm: ApiUmkm = {
      id: `umkm-${suffix}`,
      penggunaId: userId,
      slug: `${slugBase}-${suffix.slice(-4)}`,
      namaUsaha: namaUsahaAtauStudio,
      deskripsi: "Profil usaha baru terdaftar di ekosistem Pasar Lokal Pintar Semarang.",
      kategoriId: kategori.id,
      lokasiId: lokasi.id,
      alamatLengkap: lokasi.nama,
      jamBuka: "08.00 - 20.00 WIB",
      kontak: kontak || "-",
      fotoSampul: "/images/hero-umkm-kopi.jpg",
      temaEtalase: "cobalt",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      jumlahKunjungan: 0,
      pengguna: { id: userId, nama, email, peran: "UMKM" },
      kategori,
      lokasi,
      produk: [],
    };
    store.umkms = [...store.umkms, newUmkm];
  } else {
    const kategori =
      store.kategoris.find((k) => k.id === kategoriId) ??
      store.kategoris.find((k) => k.untuk === "KREATOR") ??
      store.kategoris[0];
    const newKreator: ApiKreator = {
      id: `kr-${suffix}`,
      penggunaId: userId,
      namaStudio: namaUsahaAtauStudio,
      bio: "Kreator lokal siap bermitra dengan UMKM Semarang.",
      kategoriId: kategori.id,
      lokasiId: lokasi.id,
      hargaMulai: 150000,
      estimasiHari: 3,
      kapasitasTersedia: true,
      ratingHistori: 4.6,
      kontak: kontak || "-",
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      pengguna: { id: userId, nama, email, peran: "KREATOR" },
      kategori,
      lokasi,
      portofolio: [],
    };
    store.kreators = [...store.kreators, newKreator];
  }

  return { account, me: buildShowcaseMe(email) };
}

function verifyShowcaseRole(
  token: string | undefined,
  allowedRoles?: UserRole[]
): { session: SessionPayload } | { error: ShowcaseFallbackResult } {
  if (!token) {
    return { error: { status: 401, error: "Sesi belum aktif. Silakan masuk terlebih dahulu." } };
  }
  const session = decodeSessionToken(token);
  if (!session) {
    return { error: { status: 401, error: "Token sesi tidak valid atau sudah kedaluwarsa." } };
  }
  if (allowedRoles && !allowedRoles.includes(session.peran)) {
    return { error: { status: 403, error: "Anda tidak memiliki izin mengakses sumber daya ini." } };
  }
  return { session };
}

export function buildShowcaseMe(identityHint?: string | null): ApiMeResponse {
  const store = getShowcaseStore();
  const hint = (identityHint || "").trim().toLowerCase();

  if (hint) {
    const exactUmkm = store.umkms.find(
      (u) => u.pengguna?.email.toLowerCase() === hint || u.penggunaId.toLowerCase() === hint
    );
    if (exactUmkm) {
      return {
        id: exactUmkm.penggunaId,
        nama: exactUmkm.pengguna?.nama || exactUmkm.namaUsaha,
        email: exactUmkm.pengguna?.email || hint,
        peran: "UMKM",
        umkm: exactUmkm,
      };
    }

    const exactKreator = store.kreators.find(
      (k) => k.pengguna?.email.toLowerCase() === hint || k.penggunaId.toLowerCase() === hint
    );
    if (exactKreator) {
      return {
        id: exactKreator.penggunaId,
        nama: exactKreator.pengguna?.nama || exactKreator.namaStudio,
        email: exactKreator.pengguna?.email || hint,
        peran: "KREATOR",
        kreator: exactKreator,
      };
    }
  }

  if (hint.includes("admin")) {
    return {
      id: "usr-admin",
      nama: "Ratna Wijaya",
      email: "admin@pasarlokal.id",
      peran: "ADMIN",
      admin: { id: "adm-1", penggunaId: "usr-admin", jabatan: "Koordinator Verifikasi Lokal" },
    };
  }
  if (hint.includes("rina") || hint.includes("kreator")) {
    const rinaKr = store.kreators.find((k) => k.id === "kr-rina") ?? store.kreators[0];
    return {
      id: "usr-rina",
      nama: "Rina Wulandari",
      email: "rina@studiokarsa.id",
      peran: "KREATOR",
      kreator: rinaKr,
    };
  }
  const andiUmkm = store.umkms.find((u) => u.id === "umkm-senja") ?? store.umkms[0];
  return {
    id: "usr-andi",
    nama: "Andi Prasetyo",
    email: "andi@kopisenja.id",
    peran: "UMKM",
    umkm: andiUmkm,
  };
}

export function buildShowcaseDampakStats(): ApiDampakStats {
  const store = getShowcaseStore();
  const verifiedUmkms = store.umkms.filter((u) => u.statusVerifikasi === "TERVERIFIKASI");
  const pendingUmkms = store.umkms.filter((u) => u.statusVerifikasi === "MENUNGGU");
  const verifiedKreators = store.kreators.filter((k) => k.statusVerifikasi === "TERVERIFIKASI");
  const adhered = store.logs.filter((l) => !l.berbedaDariSaran).length;
  const fulfilled = store.briefs.filter((b) => b.status === "SELESAI" || Boolean(b.kreatorTerpilihId)).length;

  return {
    totalUmkmVerified: verifiedUmkms.length,
    totalUmkmPending: pendingUmkms.length,
    totalKreatorVerified: verifiedKreators.length,
    totalBriefs: store.briefs.length,
    fulfilledBriefs: fulfilled,
    totalDecisions: store.logs.length,
    adheredDecisions: adhered,
    totalEstimasiStok: store.stok.length,
    visitChannels: { ...store.visitChannels },
    collaborationStats: {
      totalRecorded: store.historiKerja.length,
      completed: store.historiKerja.filter((h) => h.selesai).length,
      cancelled: store.historiKerja.filter((h) => !h.selesai).length,
      avgRating: 5.0,
    },
    supplierOutcomes: {
      evaluated: 3,
      sesuaiHarapan: 2,
      avgRating: 4.3,
    },
    sawWeightProfile: {
      kreatorSamples: 2,
      supplierSamples: 3,
      kreator: { harga: 30, rating: 38, kesesuaian: 32 },
      supplier: { harga: 47, kualitas: 33, waktu: 20 },
    },
    umkms: verifiedUmkms,
    kreators: verifiedKreators,
  };
}

export interface ShowcaseFallbackResult {
  status: number;
  data?: unknown;
  message?: string;
  error?: string;
}

export function resolveShowcaseEndpoint(
  method: string,
  rawEndpoint: string,
  body?: Record<string, unknown> | null,
  token?: string
): ShowcaseFallbackResult | null {
  if (process.env.DISABLE_OFFLINE_SHOWCASE === "true") {
    return null;
  }

  const store = getShowcaseStore();
  const upperMethod = method.toUpperCase();
  const urlObj = new URL(rawEndpoint.startsWith("/") ? rawEndpoint : `/${rawEndpoint}`, "http://local");
  const pathname = urlObj.pathname.replace(/^\/api\/v1/, "").replace(/^\/v1/, "").replace(/\/+$/, "") || "/";
  const sp = urlObj.searchParams;

  if (upperMethod === "GET" && pathname === "/master/kategori") {
    const untuk = sp.get("untuk");
    const list = untuk ? store.kategoris.filter((k) => k.untuk === untuk) : store.kategoris;
    return { status: 200, data: list };
  }

  if (upperMethod === "GET" && pathname === "/master/lokasi") {
    return { status: 200, data: store.lokasis };
  }

  if (upperMethod === "GET" && pathname === "/etalase") {
    const q = (sp.get("q") || "").trim().toLowerCase();
    const kat = sp.get("kategori") || "";
    const lok = sp.get("lokasi") || "";
    const filtered = store.umkms.filter((u) => {
      if (u.statusVerifikasi !== "TERVERIFIKASI") return false;
      if (kat && u.kategori?.slug !== kat && u.kategoriId !== kat) return false;
      if (lok && u.lokasiId !== lok) return false;
      if (q) {
        const hay = `${u.namaUsaha} ${u.deskripsi} ${u.kategori?.nama || ""} ${u.lokasi?.nama || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return { status: 200, data: filtered };
  }

  const visitMatch = pathname.match(/^\/etalase\/([^/]+)\/kunjungan$/);
  if (upperMethod === "POST" && visitMatch) {
    const slug = decodeURIComponent(visitMatch[1]);
    const found = store.umkms.find((u) => u.slug === slug);
    if (found) {
      found.jumlahKunjungan += 1;
      const src = String(body?.sumber || "direktori");
      if (src === "qr") store.visitChannels.qr += 1;
      else if (src === "tautan") store.visitChannels.tautan += 1;
      else store.visitChannels.direktori += 1;
    }
    return { status: 200, data: { recorded: true } };
  }

  const detailMatch = pathname.match(/^\/etalase\/([^/]+)$/);
  if (upperMethod === "GET" && detailMatch) {
    const slug = decodeURIComponent(detailMatch[1]);
    const found = store.umkms.find((u) => u.slug === slug && u.statusVerifikasi === "TERVERIFIKASI");
    if (!found) return { status: 404, error: "Etalase tidak ditemukan." };
    return { status: 200, data: found };
  }

  if (upperMethod === "GET" && pathname === "/dampak") {
    return { status: 200, data: buildShowcaseDampakStats() };
  }

  if (upperMethod === "GET" && pathname === "/kreator/list") {
    const kat = sp.get("kategori") || "";
    const lok = sp.get("lokasi") || "";
    const q = (sp.get("q") || "").trim().toLowerCase();
    const maxHarga = Number(sp.get("maxHarga") || 0);
    const maxHari = Number(sp.get("maxHari") || 0);
    const tersediaOnly = sp.get("tersedia") === "true";
    const filtered = store.kreators
      .filter((k) => {
        if (k.statusVerifikasi !== "TERVERIFIKASI") return false;
        if (kat && kat !== "semua" && k.kategori?.slug !== kat && k.kategoriId !== kat) return false;
        if (lok && lok !== "semua" && k.lokasiId !== lok) return false;
        if (tersediaOnly && !k.kapasitasTersedia) return false;
        if (maxHarga > 0 && k.hargaMulai > maxHarga) return false;
        if (maxHari > 0 && k.estimasiHari > maxHari) return false;
        if (q && !`${k.namaStudio} ${k.bio}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((k) => ({
        ...k,
        layanan: store.layanan.filter((l) => l.kreatorId === k.id && l.aktif),
      }));
    return { status: 200, data: filtered };
  }

  // Public Kreator Detail & Public Layanan (Gigs) — registered before protected /kreator/* guard
  const RESERVED_KREATOR_SLUGS = new Set([
    "dashboard",
    "profil",
    "portofolio",
    "layanan",
    "brief-terbuka",
    "penawaran",
    "permintaan",
  ]);
  const pubLayananMatch = pathname.match(/^\/kreator\/([^/]+)\/layanan$/);
  if (upperMethod === "GET" && pubLayananMatch && !RESERVED_KREATOR_SLUGS.has(pubLayananMatch[1])) {
    const krId = decodeURIComponent(pubLayananMatch[1]);
    const kr = store.kreators.find((k) => k.id === krId && k.statusVerifikasi === "TERVERIFIKASI");
    if (!kr) return { status: 404, error: "Kreator tidak ditemukan atau belum terverifikasi." };
    const list = store.layanan
      .filter((l) => l.kreatorId === kr.id && l.aktif)
      .sort((a, b) => a.harga - b.harga);
    return { status: 200, data: list };
  }

  const pubKrMatch = pathname.match(/^\/kreator\/([^/]+)$/);
  if (upperMethod === "GET" && pubKrMatch && !RESERVED_KREATOR_SLUGS.has(pubKrMatch[1])) {
    const krId = decodeURIComponent(pubKrMatch[1]);
    const kr = store.kreators.find((k) => k.id === krId && k.statusVerifikasi === "TERVERIFIKASI");
    if (!kr) return { status: 404, error: "Kreator tidak ditemukan atau belum terverifikasi." };
    const ulasan = store.historiKerja.filter((h) => h.kreatorId === kr.id && h.selesai);
    return {
      status: 200,
      data: {
        kreator: {
          ...kr,
          layanan: store.layanan.filter((l) => l.kreatorId === kr.id && l.aktif),
        },
        totalSelesai: ulasan.length,
        totalUlasan: ulasan.length,
        ulasan,
      },
    };
  }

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
      const idx = store.umkms.findIndex(
        (u) =>
          u.penggunaId === auth.session.userId ||
          u.pengguna?.email.toLowerCase() === auth.session.email?.toLowerCase()
      );
      if (idx < 0) return { status: 404, error: "Profil UMKM tidak ditemukan." };
      if (store.umkms[idx].statusVerifikasi !== "DITOLAK") {
        return {
          status: 400,
          error: "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator.",
        };
      }
      store.umkms[idx] = {
        ...store.umkms[idx],
        statusVerifikasi: "MENUNGGU",
        catatanAdmin: null,
        ...(namaBaru ? { namaUsaha: namaBaru } : {}),
        ...(deskripsiBaru ? { deskripsi: deskripsiBaru } : {}),
        ...(kontakBaru ? { kontak: kontakBaru } : {}),
      };
      return {
        status: 200,
        data: store.umkms[idx],
        message: "Perbaikan profil UMKM dikirim kembali ke antrean kurasi.",
      };
    }

    const idx = store.kreators.findIndex(
      (k) =>
        k.penggunaId === auth.session.userId ||
        k.pengguna?.email.toLowerCase() === auth.session.email?.toLowerCase()
    );
    if (idx < 0) return { status: 404, error: "Profil kreator tidak ditemukan." };
    if (store.kreators[idx].statusVerifikasi !== "DITOLAK") {
      return {
        status: 400,
        error: "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator.",
      };
    }
    store.kreators[idx] = {
      ...store.kreators[idx],
      statusVerifikasi: "MENUNGGU",
      catatanAdmin: null,
      ...(namaBaru ? { namaStudio: namaBaru } : {}),
      ...(deskripsiBaru ? { bio: deskripsiBaru } : {}),
      ...(kontakBaru ? { kontak: kontakBaru } : {}),
    };
    return {
      status: 200,
      data: store.kreators[idx],
      message: "Perbaikan profil kreator dikirim kembali ke antrean kurasi.",
    };
  }

  // Protected UMKM routes (strict HMAC + UMKM role check)
  if (pathname.startsWith("/umkm/") || pathname === "/saw/commit") {
    const auth = verifyShowcaseRole(token, ["UMKM"]);
    if ("error" in auth) return auth.error;
  }

  if (upperMethod === "GET" && pathname === "/umkm/dashboard") {
    const sess = token ? decodeSessionToken(token) : null;
    const umkm =
      (sess
        ? store.umkms.find(
            (u) =>
              u.penggunaId === sess.userId ||
              u.pengguna?.email.toLowerCase() === sess.email?.toLowerCase()
          )
        : undefined) ?? store.umkms[0];
    const isSeededOwner = umkm.id === store.umkms[0].id;
    const dash: ApiUmkmDashboard = {
      umkm,
      productCount: umkm.produk?.length || 0,
      supplierCount: isSeededOwner ? store.suppliers.length : 0,
      decisionCount: isSeededOwner ? store.logs.length : 0,
      visitChannels: isSeededOwner ? { ...store.visitChannels } : { qr: 0, direktori: 0, tautan: 0 },
      activeBriefs: isSeededOwner ? store.briefs : store.briefs.filter((b) => b.umkmId === umkm.id),
      recentLogs: isSeededOwner ? store.logs.slice(0, 5) : [],
    };
    return { status: 200, data: dash };
  }

  if (upperMethod === "GET" && pathname === "/umkm/produk") {
    return { status: 200, data: store.umkms[0].produk || [] };
  }

  if (upperMethod === "POST" && pathname === "/umkm/produk") {
    const prod: ApiProduk = {
      id: `prod-${Date.now()}`,
      umkmId: store.umkms[0].id,
      nama: String(body?.nama || "Produk Baru"),
      harga: Number(body?.harga || 15000),
      deskripsi: String(body?.deskripsi || ""),
      foto: String(body?.foto || "/images/hero-umkm-kopi.jpg"),
      tersedia: true,
    };
    store.umkms[0].produk = [prod, ...(store.umkms[0].produk || [])];
    return { status: 201, data: prod, message: "Produk ditambahkan (mode pratinjau lokal)." };
  }

  const prodIdMatch = pathname.match(/^\/umkm\/produk\/([^/]+)$/);
  if (prodIdMatch) {
    const id = decodeURIComponent(prodIdMatch[1]);
    const list = store.umkms[0].produk || [];
    if (upperMethod === "PATCH") {
      const idx = list.findIndex((p) => p.id === id);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          ...(body?.nama !== undefined ? { nama: String(body.nama) } : {}),
          ...(body?.harga !== undefined ? { harga: Number(body.harga) } : {}),
          ...(body?.deskripsi !== undefined ? { deskripsi: String(body.deskripsi) } : {}),
          ...(body?.foto !== undefined ? { foto: String(body.foto) } : {}),
          ...(body?.tersedia !== undefined ? { tersedia: Boolean(body.tersedia) } : {}),
        };
        return { status: 200, data: list[idx] };
      }
    }
    if (upperMethod === "DELETE") {
      store.umkms[0].produk = list.filter((p) => p.id !== id);
      return { status: 200, data: { deleted: true } };
    }
  }

  if (upperMethod === "PATCH" && (pathname === "/umkm/profil" || pathname === "/umkm/etalase")) {
    store.umkms[0] = {
      ...store.umkms[0],
      ...(body?.namaUsaha ? { namaUsaha: String(body.namaUsaha) } : {}),
      ...(body?.deskripsi ? { deskripsi: String(body.deskripsi) } : {}),
      ...(body?.alamatLengkap ? { alamatLengkap: String(body.alamatLengkap) } : {}),
      ...(body?.jamBuka ? { jamBuka: String(body.jamBuka) } : {}),
      ...(body?.kontak ? { kontak: String(body.kontak) } : {}),
      ...(body?.fotoSampul ? { fotoSampul: String(body.fotoSampul) } : {}),
      ...(body?.temaEtalase ? { temaEtalase: String(body.temaEtalase) } : {}),
    };
    return { status: 200, data: store.umkms[0] };
  }

  if (upperMethod === "GET" && pathname === "/umkm/supplier") {
    return { status: 200, data: store.suppliers };
  }

  if (upperMethod === "POST" && pathname === "/umkm/supplier") {
    const sup: ApiSupplier = {
      id: `sup-${Date.now()}`,
      umkmId: store.umkms[0].id,
      nama: String(body?.nama || "Pemasok Baru"),
      bahanUtama: String(body?.bahanUtama || "Bahan baku"),
      hargaPerUnit: Number(body?.hargaPerUnit || 1000),
      kualitasSkor: Number(body?.kualitasSkor || 4.0),
      waktuKirimHari: Number(body?.waktuKirimHari || 2),
      tersedia: body?.tersedia !== undefined ? Boolean(body.tersedia) : true,
      kontak: String(body?.kontak || "081200000000"),
    };
    store.suppliers = [sup, ...store.suppliers];
    return { status: 201, data: sup };
  }

  const supIdMatch = pathname.match(/^\/umkm\/supplier\/([^/]+)$/);
  if (supIdMatch) {
    const id = decodeURIComponent(supIdMatch[1]);
    if (upperMethod === "PATCH") {
      const idx = store.suppliers.findIndex((s) => s.id === id);
      if (idx >= 0) {
        store.suppliers[idx] = {
          ...store.suppliers[idx],
          ...(body?.nama !== undefined ? { nama: String(body.nama) } : {}),
          ...(body?.bahanUtama !== undefined ? { bahanUtama: String(body.bahanUtama) } : {}),
          ...(body?.hargaPerUnit !== undefined ? { hargaPerUnit: Number(body.hargaPerUnit) } : {}),
          ...(body?.kualitasSkor !== undefined ? { kualitasSkor: Number(body.kualitasSkor) } : {}),
          ...(body?.waktuKirimHari !== undefined ? { waktuKirimHari: Number(body.waktuKirimHari) } : {}),
          ...(body?.kontak !== undefined ? { kontak: String(body.kontak) } : {}),
          ...(body?.tersedia !== undefined ? { tersedia: Boolean(body.tersedia) } : {}),
        };
        return { status: 200, data: store.suppliers[idx] };
      }
    }
    if (upperMethod === "DELETE") {
      store.suppliers = store.suppliers.filter((s) => s.id !== id);
      return { status: 200, data: { deleted: true } };
    }
  }

  if (upperMethod === "GET" && pathname === "/umkm/stok") {
    return { status: 200, data: store.stok };
  }

  if (upperMethod === "POST" && pathname === "/umkm/stok") {
    const item: ApiEstimasiStok = {
      id: `stk-${Date.now()}`,
      umkmId: store.umkms[0].id,
      namaProduk: String(body?.namaProduk || "Produk Harian"),
      rerataPenjualan: Number(body?.rerataPenjualan || 40),
      faktorPenyesuaian: Number(body?.faktorPenyesuaian || 1),
      stokSaatIni: Number(body?.stokSaatIni || 0),
      perkiraanPermintaan: Number(body?.perkiraanPermintaan || 40),
      opsiDipilih: String(body?.opsiDipilih || "Opsi Rekomendasi (100%)"),
      dibuatPada: new Date().toISOString(),
    };
    store.stok = [item, ...store.stok];
    return { status: 201, data: item };
  }

  if (upperMethod === "GET" && pathname === "/umkm/riwayat") {
    return { status: 200, data: store.logs };
  }

  const evalMatch = pathname.match(/^\/umkm\/riwayat\/([^/]+)\/evaluasi$/);
  if (upperMethod === "PATCH" && evalMatch) {
    const id = decodeURIComponent(evalMatch[1]);
    const idx = store.logs.findIndex((l) => l.id === id);
    if (idx >= 0) {
      store.logs[idx] = {
        ...store.logs[idx],
        statusHasil: body?.statusHasil as ApiLogKeputusan["statusHasil"],
        ratingHasil: Number(body?.ratingHasil || 5),
        catatanEvaluasi: String(body?.catatanEvaluasi || ""),
        dievaluasiPada: new Date().toISOString(),
      };
      return { status: 200, data: store.logs[idx] };
    }
  }

  if (upperMethod === "GET" && pathname === "/umkm/permintaan-jasa") {
    const list = store.briefs.map((b) => ({
      ...b,
      jumlahPenawaran: store.penawaran.filter((p) => p.permintaanId === b.id).length,
    }));
    return { status: 200, data: list };
  }

  if (upperMethod === "POST" && pathname === "/umkm/permintaan-jasa") {
    const reqItem: ApiPermintaanJasa = {
      id: `req-${Date.now()}`,
      umkmId: store.umkms[0].id,
      kategoriJasa: String(body?.kategoriJasa || "Foto Produk"),
      deskripsi: String(body?.deskripsi || ""),
      anggaranMaks: Number(body?.anggaranMaks || 250000),
      tenggatHari: Number(body?.tenggatHari || 5),
      status: "MENINJAU",
      kreatorTerpilihId: null,
      dibuatPada: new Date().toISOString(),
      umkm: store.umkms[0],
    };
    store.briefs = [reqItem, ...store.briefs];
    return { status: 201, data: reqItem };
  }

  const briefOffersMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)\/penawaran$/);
  if (upperMethod === "GET" && briefOffersMatch) {
    const briefId = decodeURIComponent(briefOffersMatch[1]);
    const list = store.penawaran
      .filter((p) => p.permintaanId === briefId)
      .map((p) => ({
        ...p,
        kreator: store.kreators.find((k) => k.id === p.kreatorId),
      }));
    return { status: 200, data: list };
  }

  const acceptOfferMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)\/terima-penawaran$/);
  if (upperMethod === "POST" && acceptOfferMatch) {
    const briefId = decodeURIComponent(acceptOfferMatch[1]);
    const penawaranId = String(body?.penawaranId || "");
    const bIdx = store.briefs.findIndex((b) => b.id === briefId);
    const offer = store.penawaran.find((p) => p.id === penawaranId && p.permintaanId === briefId);
    if (bIdx < 0 || !offer) return { status: 404, error: "Penawaran atau permintaan jasa tidak ditemukan." };
    if (store.briefs[bIdx].status !== "MENINJAU" || store.briefs[bIdx].kreatorTerpilihId) {
      return { status: 409, error: "Permintaan jasa ini sudah memiliki kreator terpilih." };
    }
    const chosenKr = store.kreators.find((k) => k.id === offer.kreatorId);
    store.briefs[bIdx] = {
      ...store.briefs[bIdx],
      kreatorTerpilihId: offer.kreatorId,
      kreatorTerpilih: chosenKr,
      status: "DIPILIH",
    };
    store.penawaran = store.penawaran.map((p) =>
      p.permintaanId === briefId
        ? { ...p, status: p.id === offer.id ? "DITERIMA" : "DITOLAK" }
        : p
    );
    return { status: 200, data: store.briefs[bIdx] };
  }

  const reqMatch = pathname.match(/^\/umkm\/permintaan-jasa\/([^/]+)$/);
  if (upperMethod === "GET" && reqMatch) {
    const id = decodeURIComponent(reqMatch[1]);
    const found = store.briefs.find((b) => b.id === id);
    if (!found) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
    return { status: 200, data: found };
  }

  if (upperMethod === "POST" && (pathname === "/saw/commit" || pathname === "/umkm/saw/commit")) {
    const chosenId = String(body?.alternatifTerpilihId || body?.pilihanAkhirId || "");
    const refId = body?.referensiId ? String(body.referensiId) : null;
    if (body?.jenis === "KREATOR" && refId && chosenId) {
      const bIdx = store.briefs.findIndex((b) => b.id === refId);
      if (bIdx >= 0) {
        store.briefs[bIdx] = {
          ...store.briefs[bIdx],
          status: "DIPILIH",
          kreatorTerpilihId: chosenId,
          kreatorTerpilih: store.kreators.find((k) => k.id === chosenId),
        };
      }
      store.penawaran = store.penawaran.map((p) =>
        p.permintaanId === refId
          ? { ...p, status: p.kreatorId === chosenId ? "DITERIMA" : "DITOLAK" }
          : p
      );
    }
    const newLog: ApiLogKeputusan = {
      id: `log-${Date.now()}`,
      penggunaId: "usr-andi",
      masalahId: `msl-${Date.now()}`,
      jenis: body?.jenis === "KREATOR" ? "KREATOR" : "SUPPLIER",
      ringkasanMasukan: body?.ringkasanMasukan || {},
      bobotDipakai: body?.bobotDipakai || {},
      rekomendasiSistem: String(body?.rekomendasiSistem || "-"),
      pilihanAkhir: String(body?.pilihanAkhir || "-"),
      berbedaDariSaran: body?.alternatifTerpilihId !== body?.peringkatTeratasId,
      alasan: String(body?.alasan || ""),
      waktu: new Date().toISOString(),
      masalah: {
        id: `msl-${Date.now()}`,
        judul: String(body?.judul || "Keputusan Baru"),
        referensiId: body?.referensiId ? String(body.referensiId) : null,
        hasil: { peringkatJson: body?.peringkatJson || [] },
      },
    };
    store.logs = [newLog, ...store.logs];
    return { status: 201, data: newLog };
  }

  // Protected Kreator routes
  if (pathname.startsWith("/kreator/") && pathname !== "/kreator/list") {
    const auth = verifyShowcaseRole(token, ["KREATOR"]);
    if ("error" in auth) return auth.error;
  }

  if (upperMethod === "GET" && pathname === "/kreator/dashboard") {
    const sess = token ? decodeSessionToken(token) : null;
    const kreator =
      (sess
        ? store.kreators.find(
            (k) =>
              k.penggunaId === sess.userId ||
              k.pengguna?.email.toLowerCase() === sess.email?.toLowerCase()
          )
        : undefined) ?? store.kreators[0];
    const isSeededKr = kreator.id === store.kreators[0].id;
    const dash: ApiKreatorDashboard = {
      kreator,
      activeBriefs: isSeededKr
        ? store.briefs
        : store.briefs.filter((b) => b.kreatorTerpilihId === kreator.id),
      history: isSeededKr
        ? store.historiKerja
        : store.historiKerja.filter((h) => h.kreatorId === kreator.id),
      opportunityRadar: [
        { lokasiId: "lok-tembalang", lokasiNama: "Kec. Tembalang", kategoriJasa: "Foto Produk", jumlahBrief: 3, kreatorAktif: 1 },
        { lokasiId: "lok-pedurungan", lokasiNama: "Kec. Pedurungan", kategoriJasa: "Foto Produk", jumlahBrief: 2, kreatorAktif: 0 },
        { lokasiId: "lok-banyumanik", lokasiNama: "Kec. Banyumanik", kategoriJasa: "Desain Logo & Kemasan", jumlahBrief: 2, kreatorAktif: 0 },
        { lokasiId: "lok-gunungpati", lokasiNama: "Kec. Gunungpati", kategoriJasa: "Konten Promosi", jumlahBrief: 2, kreatorAktif: 0 },
      ],
    };
    return { status: 200, data: dash };
  }

  if (upperMethod === "PATCH" && pathname === "/kreator/profil") {
    const nextKategori = body?.kategoriId
      ? store.kategoris.find((k) => k.id === String(body.kategoriId)) ?? store.kreators[0].kategori
      : store.kreators[0].kategori;
    const nextLokasi = body?.lokasiId
      ? store.lokasis.find((l) => l.id === String(body.lokasiId)) ?? store.kreators[0].lokasi
      : store.kreators[0].lokasi;
    store.kreators[0] = {
      ...store.kreators[0],
      ...(body?.namaStudio !== undefined ? { namaStudio: String(body.namaStudio) } : {}),
      ...(body?.bio !== undefined ? { bio: String(body.bio) } : {}),
      ...(body?.kategoriId !== undefined ? { kategoriId: String(body.kategoriId), kategori: nextKategori } : {}),
      ...(body?.lokasiId !== undefined ? { lokasiId: String(body.lokasiId), lokasi: nextLokasi } : {}),
      ...(body?.hargaMulai !== undefined ? { hargaMulai: Number(body.hargaMulai) } : {}),
      ...(body?.estimasiHari !== undefined ? { estimasiHari: Number(body.estimasiHari) } : {}),
      ...(body?.kapasitasTersedia !== undefined ? { kapasitasTersedia: Boolean(body.kapasitasTersedia) } : {}),
      ...(body?.kontak !== undefined ? { kontak: String(body.kontak) } : {}),
    };
    return { status: 200, data: store.kreators[0] };
  }

  if (upperMethod === "POST" && pathname === "/kreator/portofolio") {
    const item = {
      id: `pf-${Date.now()}`,
      kreatorId: store.kreators[0].id,
      judul: String(body?.judul || "Karya Portofolio"),
      ringkasan: String(body?.ringkasan || "Contoh karya profesional untuk UMKM lokal."),
      gambar: String(body?.gambar || "/images/creator-studio-session.jpg"),
      tahun: new Date().getFullYear(),
    };
    store.kreators[0].portofolio = [item, ...(store.kreators[0].portofolio || [])];
    return { status: 201, data: item };
  }

  const pfMatch = pathname.match(/^\/kreator\/portofolio\/([^/]+)$/);
  if (upperMethod === "DELETE" && pfMatch) {
    const id = decodeURIComponent(pfMatch[1]);
    store.kreators[0].portofolio = (store.kreators[0].portofolio || []).filter((p) => p.id !== id);
    return { status: 200, data: { deleted: true } };
  }

  // Kreator Layanan (Gigs), Open Briefs, Proposals, & Brief Responses
  if (upperMethod === "GET" && pathname === "/kreator/layanan") {
    return {
      status: 200,
      data: store.layanan.filter((l) => l.kreatorId === store.kreators[0].id),
    };
  }

  if (upperMethod === "POST" && pathname === "/kreator/layanan") {
    const item: ApiLayananKreator = {
      id: `lay-${Date.now()}`,
      kreatorId: store.kreators[0].id,
      judul: String(body?.judul || "Paket Layanan Kreatif"),
      deskripsi: String(body?.deskripsi || ""),
      deliverables: String(body?.deliverables || "File siap pakai"),
      harga: Number(body?.harga || 150000),
      estimasiHari: Number(body?.estimasiHari || 3),
      jumlahRevisi: body?.jumlahRevisi !== undefined ? Number(body.jumlahRevisi) : 2,
      aktif: body?.aktif !== undefined ? Boolean(body.aktif) : true,
      dibuatPada: new Date().toISOString(),
    };
    store.layanan = [item, ...store.layanan];
    return { status: 201, data: item };
  }

  const layIdMatch = pathname.match(/^\/kreator\/layanan\/([^/]+)$/);
  if (layIdMatch) {
    const id = decodeURIComponent(layIdMatch[1]);
    if (upperMethod === "PATCH") {
      const idx = store.layanan.findIndex((l) => l.id === id && l.kreatorId === store.kreators[0].id);
      if (idx < 0) return { status: 404, error: "Paket layanan tidak ditemukan." };
      store.layanan[idx] = {
        ...store.layanan[idx],
        ...(body?.judul ? { judul: String(body.judul) } : {}),
        ...(body?.deskripsi ? { deskripsi: String(body.deskripsi) } : {}),
        ...(body?.deliverables ? { deliverables: String(body.deliverables) } : {}),
        ...(body?.harga ? { harga: Number(body.harga) } : {}),
        ...(body?.estimasiHari ? { estimasiHari: Number(body.estimasiHari) } : {}),
        ...(body?.jumlahRevisi !== undefined ? { jumlahRevisi: Number(body.jumlahRevisi) } : {}),
        ...(body?.aktif !== undefined ? { aktif: Boolean(body.aktif) } : {}),
      };
      return { status: 200, data: store.layanan[idx] };
    }
    if (upperMethod === "DELETE") {
      store.layanan = store.layanan.filter((l) => !(l.id === id && l.kreatorId === store.kreators[0].id));
      return { status: 200, data: { deleted: true } };
    }
  }

  if (upperMethod === "GET" && pathname === "/kreator/brief-terbuka") {
    const myKrId = store.kreators[0].id;
    const openList = store.briefs
      .filter((b) => b.status === "MENINJAU" && !b.kreatorTerpilihId)
      .map((b) => {
        const myOffer = store.penawaran.find(
          (p) => p.permintaanId === b.id && p.kreatorId === myKrId
        );
        return {
          ...b,
          sudahMenawar: Boolean(myOffer),
          statusPenawaran: myOffer?.status,
        };
      });
    return { status: 200, data: openList };
  }

  if (upperMethod === "GET" && pathname === "/kreator/penawaran") {
    const myKrId = store.kreators[0].id;
    return {
      status: 200,
      data: store.penawaran
        .filter((p) => p.kreatorId === myKrId)
        .map((p) => ({
          ...p,
          permintaan: store.briefs.find((b) => b.id === p.permintaanId),
        })),
    };
  }

  if (upperMethod === "POST" && pathname === "/kreator/penawaran") {
    const myKrId = store.kreators[0].id;
    const permintaanId = String(body?.permintaanId || "");
    const brief = store.briefs.find((b) => b.id === permintaanId);
    if (!brief) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
    if (brief.status !== "MENINJAU" || brief.kreatorTerpilihId) {
      return { status: 409, error: "Permintaan jasa ini sudah tidak terbuka." };
    }
    if (store.penawaran.some((p) => p.permintaanId === permintaanId && p.kreatorId === myKrId)) {
      return { status: 409, error: "Anda sudah mengirim penawaran untuk brief ini." };
    }
    const offer: ApiPenawaranJasa = {
      id: `pnw-${Date.now()}`,
      permintaanId,
      kreatorId: myKrId,
      hargaTawaran: Number(body?.hargaTawaran || 175000),
      estimasiHari: Number(body?.estimasiHari || 3),
      pesanProposal: String(body?.pesanProposal || ""),
      status: "MENUNGGU",
      dibuatPada: new Date().toISOString(),
    };
    store.penawaran = [offer, ...store.penawaran];
    return { status: 201, data: offer };
  }

  const respBriefMatch = pathname.match(/^\/kreator\/permintaan\/([^/]+)\/tanggapan$/);
  if (upperMethod === "PATCH" && respBriefMatch) {
    const briefId = decodeURIComponent(respBriefMatch[1]);
    const aksi = String(body?.aksi || "").toUpperCase();
    const myKrId = store.kreators[0].id;
    const idx = store.briefs.findIndex((b) => b.id === briefId && b.kreatorTerpilihId === myKrId);
    if (idx < 0) return { status: 404, error: "Permintaan jasa tidak ditemukan." };
    if (aksi === "TOLAK") {
      store.briefs[idx] = {
        ...store.briefs[idx],
        kreatorTerpilihId: null,
        kreatorTerpilih: undefined,
        status: "MENINJAU",
      };
      store.penawaran = store.penawaran.map((p) => {
        if (p.permintaanId !== briefId) return p;
        return { ...p, status: p.kreatorId === myKrId ? "DITOLAK" : "MENUNGGU" };
      });
    }
    return { status: 200, data: store.briefs[idx] };
  }

  // Protected Admin routes
  if (pathname.startsWith("/admin/")) {
    const auth = verifyShowcaseRole(token, ["ADMIN"]);
    if ("error" in auth) return auth.error;
  }

  if (upperMethod === "GET" && pathname === "/admin/dashboard") {
    const allProducts: ApiProduk[] = store.umkms.flatMap((u) =>
      (u.produk || []).map((p) => ({
        ...p,
        umkm: { id: u.id, namaUsaha: u.namaUsaha, slug: u.slug, statusVerifikasi: u.statusVerifikasi },
      }))
    );
    const dash: ApiAdminDashboard = {
      umkms: store.umkms,
      kreators: store.kreators,
      produk: allProducts,
      kategoris: store.kategoris,
      lokasis: store.lokasis,
    };
    return { status: 200, data: dash };
  }

  if (upperMethod === "PATCH" && pathname === "/admin/verifikasi") {
    const target = String(body?.target || "");
    const id = String(body?.id || "");
    if (target === "UMKM") {
      const idx = store.umkms.findIndex((u) => u.id === id);
      if (idx >= 0) {
        const nextStatus = body?.status as ApiUmkm["statusVerifikasi"];
        store.umkms[idx] = {
          ...store.umkms[idx],
          statusVerifikasi: nextStatus,
          catatanAdmin: body?.catatanAdmin !== undefined ? String(body.catatanAdmin) : null,
        };
        return { status: 200, data: store.umkms[idx] };
      }
    }
    if (target === "KREATOR") {
      const idx = store.kreators.findIndex((k) => k.id === id);
      if (idx >= 0) {
        const nextStatus = body?.status as ApiKreator["statusVerifikasi"];
        store.kreators[idx] = {
          ...store.kreators[idx],
          statusVerifikasi: nextStatus,
          catatanAdmin: body?.catatanAdmin !== undefined ? String(body.catatanAdmin) : null,
        };
        return { status: 200, data: store.kreators[idx] };
      }
    }
    if (target === "PRODUK") {
      const aksi = String(body?.aksi || "TOGGLE");
      for (const u of store.umkms) {
        const list = u.produk || [];
        const pIdx = list.findIndex((p) => p.id === id);
        if (pIdx >= 0) {
          if (aksi === "HAPUS") {
            u.produk = list.filter((p) => p.id !== id);
            return { status: 200, data: { deleted: true } };
          }
          list[pIdx] = {
            ...list[pIdx],
            tersedia: body?.tersedia !== undefined ? Boolean(body.tersedia) : !list[pIdx].tersedia,
          };
          return { status: 200, data: list[pIdx] };
        }
      }
    }
    return { status: 404, error: "Entitas kurasi tidak ditemukan." };
  }

  if (upperMethod === "POST" && pathname === "/admin/master") {
    const type = String(body?.type || "");
    if (type === "KATEGORI") {
      const nama = String(body?.nama || "").trim();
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
        nama: String(body?.nama || "").trim(),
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
      return { status: 200, data: { deleted: true } };
    }
    if (type === "LOKASI" && id) {
      store.lokasis = store.lokasis.filter((l) => l.id !== id);
      return { status: 200, data: { deleted: true } };
    }
  }

  return null;
}
