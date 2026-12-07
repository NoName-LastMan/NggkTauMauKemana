package models

import (
	"time"
)

type Pengguna struct {
	ID         string    `gorm:"column:id;primaryKey" json:"id"`
	Nama       string    `gorm:"column:nama" json:"nama"`
	Email      string    `gorm:"column:email;unique" json:"email"`
	KataSandi  string    `gorm:"column:kataSandi" json:"-"`
	Peran      string    `gorm:"column:peran" json:"peran"` // UMKM | KREATOR | ADMIN
	DibuatPada time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`
	Diperbarui time.Time `gorm:"column:diperbarui" json:"diperbarui"`

	Umkm    *Umkm    `gorm:"foreignKey:PenggunaID" json:"umkm,omitempty"`
	Kreator *Kreator `gorm:"foreignKey:PenggunaID" json:"kreator,omitempty"`
	Admin   *Admin   `gorm:"foreignKey:PenggunaID" json:"admin,omitempty"`
}

func (Pengguna) TableName() string {
	return "\"Pengguna\""
}

type Kategori struct {
	ID    string `gorm:"column:id;primaryKey" json:"id"`
	Nama  string `gorm:"column:nama;unique" json:"nama"`
	Slug  string `gorm:"column:slug;unique" json:"slug"`
	Untuk string `gorm:"column:untuk" json:"untuk"` // UMKM | KREATOR
}

func (Kategori) TableName() string {
	return "\"Kategori\""
}

type Lokasi struct {
	ID   string `gorm:"column:id;primaryKey" json:"id"`
	Nama string `gorm:"column:nama;unique" json:"nama"`
	Kota string `gorm:"column:kota" json:"kota"`
}

func (Lokasi) TableName() string {
	return "\"Lokasi\""
}

type Admin struct {
	ID         string `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID string `gorm:"column:penggunaId;unique" json:"penggunaId"`
	Jabatan    string `gorm:"column:jabatan" json:"jabatan"`
}

func (Admin) TableName() string {
	return "\"Admin\""
}

type Umkm struct {
	ID               string    `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID       string    `gorm:"column:penggunaId;unique" json:"penggunaId"`
	Slug             string    `gorm:"column:slug;unique" json:"slug"`
	NamaUsaha        string    `gorm:"column:namaUsaha" json:"namaUsaha"`
	Deskripsi        string    `gorm:"column:deskripsi" json:"deskripsi"`
	KategoriID       string    `gorm:"column:kategoriId" json:"kategoriId"`
	LokasiID         string    `gorm:"column:lokasiId" json:"lokasiId"`
	AlamatLengkap    string    `gorm:"column:alamatLengkap" json:"alamatLengkap"`
	JamBuka          string    `gorm:"column:jamBuka" json:"jamBuka"`
	Kontak           string    `gorm:"column:kontak" json:"kontak"`
	FotoSampul       string    `gorm:"column:fotoSampul" json:"fotoSampul"`
	TemaEtalase      string    `gorm:"column:temaEtalase;default:cobalt" json:"temaEtalase"`
	StatusVerifikasi string    `gorm:"column:statusVerifikasi" json:"statusVerifikasi"` // MENUNGGU | TERVERIFIKASI | DITOLAK
	CatatanAdmin     *string   `gorm:"column:catatanAdmin" json:"catatanAdmin"`
	JumlahKunjungan  int       `gorm:"column:jumlahKunjungan" json:"jumlahKunjungan"`
	DibuatPada       time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`
	Diperbarui       time.Time `gorm:"column:diperbarui" json:"diperbarui"`

	Pengguna *Pengguna `gorm:"foreignKey:PenggunaID" json:"pengguna,omitempty"`
	Kategori *Kategori `gorm:"foreignKey:KategoriID" json:"kategori,omitempty"`
	Lokasi   *Lokasi   `gorm:"foreignKey:LokasiID" json:"lokasi,omitempty"`
	Produk   []Produk  `gorm:"foreignKey:UmkmID" json:"produk,omitempty"`
}

func (Umkm) TableName() string {
	return "\"Umkm\""
}

type Produk struct {
	ID         string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID     string    `gorm:"column:umkmId" json:"umkmId"`
	Nama       string    `gorm:"column:nama" json:"nama"`
	Harga      int       `gorm:"column:harga" json:"harga"`
	Deskripsi  string    `gorm:"column:deskripsi" json:"deskripsi"`
	Foto       string    `gorm:"column:foto" json:"foto"`
	Tersedia   bool      `gorm:"column:tersedia" json:"tersedia"`
	DibuatPada time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	Umkm *Umkm `gorm:"foreignKey:UmkmID" json:"umkm,omitempty"`
}

func (Produk) TableName() string {
	return "\"Produk\""
}

type KunjunganEtalase struct {
	ID     string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID string    `gorm:"column:umkmId" json:"umkmId"`
	Sumber string    `gorm:"column:sumber" json:"sumber"` // tautan | qr | direktori
	Waktu  time.Time `gorm:"column:waktu" json:"waktu"`
}

func (KunjunganEtalase) TableName() string {
	return "\"KunjunganEtalase\""
}

type Kreator struct {
	ID                string    `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID        string    `gorm:"column:penggunaId;unique" json:"penggunaId"`
	NamaStudio        string    `gorm:"column:namaStudio" json:"namaStudio"`
	Bio               string    `gorm:"column:bio" json:"bio"`
	KategoriID        string    `gorm:"column:kategoriId" json:"kategoriId"`
	LokasiID          string    `gorm:"column:lokasiId" json:"lokasiId"`
	HargaMulai        int       `gorm:"column:hargaMulai" json:"hargaMulai"`
	EstimasiHari      int       `gorm:"column:estimasiHari" json:"estimasiHari"`
	KapasitasTersedia bool      `gorm:"column:kapasitasTersedia" json:"kapasitasTersedia"`
	RatingHistori     float64   `gorm:"column:ratingHistori" json:"ratingHistori"`
	Kontak            string    `gorm:"column:kontak" json:"kontak"`
	StatusVerifikasi  string    `gorm:"column:statusVerifikasi" json:"statusVerifikasi"` // MENUNGGU | TERVERIFIKASI | DITOLAK
	CatatanAdmin      *string   `gorm:"column:catatanAdmin" json:"catatanAdmin"`
	DibuatPada        time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	Pengguna   *Pengguna        `gorm:"foreignKey:PenggunaID" json:"pengguna,omitempty"`
	Kategori   *Kategori        `gorm:"foreignKey:KategoriID" json:"kategori,omitempty"`
	Lokasi     *Lokasi          `gorm:"foreignKey:LokasiID" json:"lokasi,omitempty"`
	Portofolio []Portofolio     `gorm:"foreignKey:KreatorID" json:"portofolio,omitempty"`
	Layanan    []LayananKreator `gorm:"foreignKey:KreatorID" json:"layanan,omitempty"`
}

func (Kreator) TableName() string {
	return "\"Kreator\""
}

type Portofolio struct {
	ID        string `gorm:"column:id;primaryKey" json:"id"`
	KreatorID string `gorm:"column:kreatorId" json:"kreatorId"`
	Judul     string `gorm:"column:judul" json:"judul"`
	Ringkasan string `gorm:"column:ringkasan" json:"ringkasan"`
	Gambar    string `gorm:"column:gambar" json:"gambar"`
	Tahun     int    `gorm:"column:tahun" json:"tahun"`
}

func (Portofolio) TableName() string {
	return "\"Portofolio\""
}

type PermintaanJasa struct {
	ID                string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID            string    `gorm:"column:umkmId" json:"umkmId"`
	KategoriJasa      string    `gorm:"column:kategoriJasa" json:"kategoriJasa"`
	Deskripsi         string    `gorm:"column:deskripsi" json:"deskripsi"`
	AnggaranMaks      int       `gorm:"column:anggaranMaks" json:"anggaranMaks"`
	TenggatHari       int       `gorm:"column:tenggatHari" json:"tenggatHari"`
	Status            string    `gorm:"column:status" json:"status"` // MENINJAU | DIPILIH | SELESAI | BATAL
	KreatorTerpilihID *string   `gorm:"column:kreatorTerpilihId" json:"kreatorTerpilihId"`
	DibuatPada        time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	KreatorTerpilih *Kreator        `gorm:"foreignKey:KreatorTerpilihID" json:"kreatorTerpilih,omitempty"`
	Umkm            *Umkm           `gorm:"foreignKey:UmkmID" json:"umkm,omitempty"`
	HistoriKerja    []HistoriKerja  `gorm:"foreignKey:PermintaanID" json:"historiKerja,omitempty"`
	Penawaran       []PenawaranJasa `gorm:"foreignKey:PermintaanID" json:"penawaran,omitempty"`
}

func (PermintaanJasa) TableName() string {
	return "\"PermintaanJasa\""
}

type LayananKreator struct {
	ID           string    `gorm:"column:id;primaryKey" json:"id"`
	KreatorID    string    `gorm:"column:kreatorId" json:"kreatorId"`
	Judul        string    `gorm:"column:judul" json:"judul"`
	Deskripsi    string    `gorm:"column:deskripsi" json:"deskripsi"`
	Deliverables string    `gorm:"column:deliverables" json:"deliverables"`
	Harga        int       `gorm:"column:harga" json:"harga"`
	EstimasiHari int       `gorm:"column:estimasiHari" json:"estimasiHari"`
	JumlahRevisi int       `gorm:"column:jumlahRevisi" json:"jumlahRevisi"`
	Aktif        bool      `gorm:"column:aktif" json:"aktif"`
	DibuatPada   time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`
}

func (LayananKreator) TableName() string {
	return "\"LayananKreator\""
}

type PenawaranJasa struct {
	ID            string    `gorm:"column:id;primaryKey" json:"id"`
	PermintaanID  string    `gorm:"column:permintaanId" json:"permintaanId"`
	KreatorID     string    `gorm:"column:kreatorId" json:"kreatorId"`
	HargaTawaran  int       `gorm:"column:hargaTawaran" json:"hargaTawaran"`
	EstimasiHari  int       `gorm:"column:estimasiHari" json:"estimasiHari"`
	PesanProposal string    `gorm:"column:pesanProposal" json:"pesanProposal"`
	Status        string    `gorm:"column:status" json:"status"` // MENUNGGU | DITERIMA | DITOLAK
	DibuatPada    time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	Kreator    *Kreator        `gorm:"foreignKey:KreatorID" json:"kreator,omitempty"`
	Permintaan *PermintaanJasa `gorm:"foreignKey:PermintaanID" json:"permintaan,omitempty"`
}

func (PenawaranJasa) TableName() string {
	return "\"PenawaranJasa\""
}

type HistoriKerja struct {
	ID           string    `gorm:"column:id;primaryKey" json:"id"`
	PermintaanID string    `gorm:"column:permintaanId" json:"permintaanId"`
	UmkmID       string    `gorm:"column:umkmId" json:"umkmId"`
	KreatorID    string    `gorm:"column:kreatorId" json:"kreatorId"`
	Selesai      bool      `gorm:"column:selesai" json:"selesai"`
	Rating       int       `gorm:"column:rating" json:"rating"`
	Catatan      *string   `gorm:"column:catatan" json:"catatan"`
	DicatatPada  time.Time `gorm:"column:dicatatPada" json:"dicatatPada"`

	Umkm *Umkm `gorm:"foreignKey:UmkmID" json:"umkm,omitempty"`
}

func (HistoriKerja) TableName() string {
	return "\"HistoriKerja\""
}

type Supplier struct {
	ID             string  `gorm:"column:id;primaryKey" json:"id"`
	UmkmID         string  `gorm:"column:umkmId" json:"umkmId"`
	Nama           string  `gorm:"column:nama" json:"nama"`
	BahanUtama     string  `gorm:"column:bahanUtama" json:"bahanUtama"`
	HargaPerUnit   int     `gorm:"column:hargaPerUnit" json:"hargaPerUnit"`
	KualitasSkor   float64 `gorm:"column:kualitasSkor" json:"kualitasSkor"`
	WaktuKirimHari int     `gorm:"column:waktuKirimHari" json:"waktuKirimHari"`
	Tersedia       bool    `gorm:"column:tersedia" json:"tersedia"`
	Kontak         string  `gorm:"column:kontak" json:"kontak"`
}

func (Supplier) TableName() string {
	return "\"Supplier\""
}

type EstimasiStok struct {
	ID                  string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID              string    `gorm:"column:umkmId" json:"umkmId"`
	NamaProduk          string    `gorm:"column:namaProduk" json:"namaProduk"`
	RerataPenjualan     float64   `gorm:"column:rerataPenjualan" json:"rerataPenjualan"`
	FaktorPenyesuaian   float64   `gorm:"column:faktorPenyesuaian" json:"faktorPenyesuaian"`
	StokSaatIni         int       `gorm:"column:stokSaatIni" json:"stokSaatIni"`
	PerkiraanPermintaan int       `gorm:"column:perkiraanPermintaan" json:"perkiraanPermintaan"`
	OpsiDipilih         string    `gorm:"column:opsiDipilih" json:"opsiDipilih"`
	DibuatPada          time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`
}

func (EstimasiStok) TableName() string {
	return "\"EstimasiStok\""
}

type MasalahKeputusan struct {
	ID          string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID      string    `gorm:"column:umkmId" json:"umkmId"`
	Jenis       string    `gorm:"column:jenis" json:"jenis"` // KREATOR | SUPPLIER
	Judul       string    `gorm:"column:judul" json:"judul"`
	ReferensiID *string   `gorm:"column:referensiId" json:"referensiId"`
	DibuatPada  time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	Hasil *HasilKeputusan `gorm:"foreignKey:MasalahID" json:"hasil,omitempty"`
}

func (MasalahKeputusan) TableName() string {
	return "\"MasalahKeputusan\""
}

type HasilKeputusan struct {
	ID                   string    `gorm:"column:id;primaryKey" json:"id"`
	MasalahID            string    `gorm:"column:masalahId;unique" json:"masalahId"`
	PeringkatJSON        string    `gorm:"column:peringkatJson;type:jsonb" json:"peringkatJson"`
	RekomendasiTeratasID string    `gorm:"column:rekomendasiTeratasId" json:"rekomendasiTeratasId"`
	PilihanAkhirID       string    `gorm:"column:pilihanAkhirId" json:"pilihanAkhirId"`
	AlasanPilihan        *string   `gorm:"column:alasanPilihan" json:"alasanPilihan"`
	DitetapkanPada       time.Time `gorm:"column:ditetapkanPada" json:"ditetapkanPada"`
}

func (HasilKeputusan) TableName() string {
	return "\"HasilKeputusan\""
}

type LogKeputusan struct {
	ID                string    `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID        string    `gorm:"column:penggunaId" json:"penggunaId"`
	MasalahID         string    `gorm:"column:masalahId;unique" json:"masalahId"`
	Jenis             string    `gorm:"column:jenis" json:"jenis"` // KREATOR | SUPPLIER
	RingkasanMasukan  string    `gorm:"column:ringkasanMasukan;type:jsonb" json:"ringkasanMasukan"`
	BobotDipakai      string    `gorm:"column:bobotDipakai;type:jsonb" json:"bobotDipakai"`
	RekomendasiSistem string    `gorm:"column:rekomendasiSistem" json:"rekomendasiSistem"`
	PilihanAkhir      string    `gorm:"column:pilihanAkhir" json:"pilihanAkhir"`
	BerbedaDariSaran  bool       `gorm:"column:berbedaDariSaran" json:"berbedaDariSaran"`
	Alasan            *string    `gorm:"column:alasan" json:"alasan"`
	StatusHasil       *string    `gorm:"column:statusHasil" json:"statusHasil"`
	RatingHasil       *int       `gorm:"column:ratingHasil" json:"ratingHasil"`
	CatatanEvaluasi   *string    `gorm:"column:catatanEvaluasi" json:"catatanEvaluasi"`
	DievaluasiPada    *time.Time `gorm:"column:dievaluasiPada" json:"dievaluasiPada"`
	Waktu             time.Time  `gorm:"column:waktu" json:"waktu"`

	Masalah *MasalahKeputusan `gorm:"foreignKey:MasalahID" json:"masalah,omitempty"`
}

func (LogKeputusan) TableName() string {
	return "\"LogKeputusan\""
}
