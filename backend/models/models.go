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

type Admin struct {
	ID         string `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID string `gorm:"column:penggunaId;unique" json:"penggunaId"`
	Jabatan    string `gorm:"column:jabatan" json:"jabatan"`
}

func (Admin) TableName() string {
	return "\"Admin\""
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

type Umkm struct {
	ID               string    `gorm:"column:id;primaryKey" json:"id"`
	PenggunaID       string    `gorm:"column:penggunaId;unique" json:"penggunaId"`
	NamaUsaha        string    `gorm:"column:namaUsaha" json:"namaUsaha"`
	Deskripsi        string    `gorm:"column:deskripsi" json:"deskripsi"`
	KategoriID       string    `gorm:"column:kategoriId" json:"kategoriId"`
	LokasiID         string    `gorm:"column:lokasiId" json:"lokasiId"`
	AlamatLengkap    string    `gorm:"column:alamatLengkap" json:"alamatLengkap"`
	Kontak           string    `gorm:"column:kontak" json:"kontak"`
	FotoSampul       string    `gorm:"column:fotoSampul" json:"fotoSampul"`
	StatusVerifikasi string    `gorm:"column:statusVerifikasi" json:"statusVerifikasi"` // MENUNGGU | TERVERIFIKASI | DITOLAK
	CatatanAdmin     *string   `gorm:"column:catatanAdmin" json:"catatanAdmin"`
	DibuatPada       time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`
	Diperbarui       time.Time `gorm:"column:diperbarui" json:"diperbarui"`

	Pengguna *Pengguna `gorm:"foreignKey:PenggunaID" json:"pengguna,omitempty"`
	Kategori *Kategori `gorm:"foreignKey:KategoriID" json:"kategori,omitempty"`
	Lokasi   *Lokasi   `gorm:"foreignKey:LokasiID" json:"lokasi,omitempty"`
}

func (Umkm) TableName() string {
	return "\"Umkm\""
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

	Kreator *Kreator `gorm:"foreignKey:KreatorID" json:"kreator,omitempty"`
}

func (LayananKreator) TableName() string {
	return "\"LayananKreator\""
}

type PermintaanJasa struct {
	ID                string    `gorm:"column:id;primaryKey" json:"id"`
	UmkmID            string    `gorm:"column:umkmId" json:"umkmId"`
	Tipe              string    `gorm:"column:tipe;default:BRIEF" json:"tipe"` // BRIEF | PAKET_LANGSUNG
	LayananID         *string   `gorm:"column:layananId" json:"layananId"`
	KategoriJasa      string    `gorm:"column:kategoriJasa" json:"kategoriJasa"`
	Deskripsi         string    `gorm:"column:deskripsi" json:"deskripsi"`
	AnggaranMaks      int       `gorm:"column:anggaranMaks" json:"anggaranMaks"`
	TenggatHari       int       `gorm:"column:tenggatHari" json:"tenggatHari"`
	Status            string    `gorm:"column:status" json:"status"` // MENINJAU | DIPILIH | SELESAI | BATAL
	KreatorTerpilihID *string   `gorm:"column:kreatorTerpilihId" json:"kreatorTerpilihId"`
	DibuatPada        time.Time `gorm:"column:dibuatPada" json:"dibuatPada"`

	Layanan         *LayananKreator `gorm:"foreignKey:LayananID" json:"layanan,omitempty"`
	KreatorTerpilih *Kreator        `gorm:"foreignKey:KreatorTerpilihID" json:"kreatorTerpilih,omitempty"`
	Umkm            *Umkm           `gorm:"foreignKey:UmkmID" json:"umkm,omitempty"`
	HistoriKerja    []HistoriKerja  `gorm:"foreignKey:PermintaanID" json:"historiKerja,omitempty"`
	Penawaran       []PenawaranJasa `gorm:"foreignKey:PermintaanID" json:"penawaran,omitempty"`
}

func (PermintaanJasa) TableName() string {
	return "\"PermintaanJasa\""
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
