import { ImageResponse } from "next/og";
import { getEtalaseDetail } from "@/lib/api-client";
import { OG_PALETTE } from "@/lib/og-palette";

export const alt = "Kartu Etalase Terverifikasi Pasar Lokal Pintar";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function EtalaseOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const umkm = await getEtalaseDetail(slug).catch(() => null);

  const title = umkm?.namaUsaha || "Etalase UMKM Lokal Terverifikasi";
  const category = umkm?.kategori?.nama || "UMKM Lokal";
  const location = umkm?.lokasi?.nama || "Kota Semarang";
  const hours = umkm?.jamBuka || "Buka Setiap Hari";
  const productCount = umkm?.produk?.length ?? 0;
  const description = (
    umkm?.deskripsi ||
    "Temukan katalog produk UMKM terverifikasi dan hubungi pemilik usaha langsung tanpa potongan komisi."
  ).slice(0, 145);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: OG_PALETTE.paper,
          color: OG_PALETTE.ink,
          padding: 56,
          border: `16px solid ${OG_PALETTE.paper2}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                backgroundColor: OG_PALETTE.accent,
                color: OG_PALETTE.paper,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              P
            </div>
            <span style={{ fontSize: 24, fontWeight: 600 }}>Pasar Lokal Pintar</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: 999,
              backgroundColor: OG_PALETTE.accentSubtle,
              color: OG_PALETTE.accent,
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Terverifikasi Kurator
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: OG_PALETTE.accent }}>
            <span>{category}</span>
            <span>/</span>
            <span>{location}</span>
          </div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08 }}>{title}</div>
          <div style={{ fontSize: 26, color: OG_PALETTE.ink2, lineHeight: 1.4 }}>{description}</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${OG_PALETTE.rule}`,
            paddingTop: 24,
            fontSize: 22,
            color: OG_PALETTE.muted,
          }}
        >
          <span>Jam buka: {hours}</span>
          <span>{productCount > 0 ? `${productCount} produk aktif` : "Katalog langsung WhatsApp"}</span>
          <span style={{ color: OG_PALETTE.accent, fontWeight: 600 }}>Rp 0 Komisi Platform</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

