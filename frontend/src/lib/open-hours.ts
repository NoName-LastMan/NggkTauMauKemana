export interface StoreOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  opensAt?: string;
  closesAt?: string;
}

/**
 * Returns current time in WIB (Asia/Jakarta, UTC+7) as minutes since midnight (0..1439).
 */
export function getWibMinutes(now: Date = new Date()): number {
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  return (utcMinutes + 7 * 60) % (24 * 60);
}

/**
 * Parses Indonesian storefront hours such as "07.00 - 21.30 WIB", "06:30-14:00", or "24 Jam".
 */
export function getStoreOpenStatus(jamBuka: string, now: Date = new Date()): StoreOpenStatus {
  const clean = (jamBuka || "").trim();
  if (/24\s*jam/i.test(clean)) {
    return {
      isOpen: true,
      label: "Buka 24 Jam",
      detail: "Melayani sepanjang hari",
    };
  }

  const match = clean.match(/(\d{1,2})[.:](\d{2})\s*[-–—]\s*(\d{1,2})[.:](\d{2})/);
  if (!match) {
    return {
      isOpen: true,
      label: "Buka Hari Ini",
      detail: clean || "Hubungi via WhatsApp",
    };
  }

  const openH = Number(match[1]);
  const openM = Number(match[2]);
  const closeH = Number(match[3]);
  const closeM = Number(match[4]);

  const openMin = openH * 60 + openM;
  const closeMin = closeH * 60 + closeM;
  const nowMin = getWibMinutes(now);

  const pad = (n: number) => String(n).padStart(2, "0");
  const opensAt = `${pad(openH)}.${pad(openM)}`;
  const closesAt = `${pad(closeH)}.${pad(closeM)}`;

  const isOpen =
    closeMin > openMin
      ? nowMin >= openMin && nowMin < closeMin
      : nowMin >= openMin || nowMin < closeMin;

  if (isOpen) {
    return {
      isOpen: true,
      label: "Buka Sekarang",
      detail: `Tutup ${closesAt} WIB`,
      opensAt,
      closesAt,
    };
  }

  return {
    isOpen: false,
    label: "Tutup Sementara",
    detail: `Buka ${opensAt} WIB`,
    opensAt,
    closesAt,
  };
}

