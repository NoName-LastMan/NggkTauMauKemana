export interface DistrictGeoPoint {
  lat: number;
  lng: number;
  zoom: number;
  query: string;
}

const DEFAULT_SEMARANG_GEO: DistrictGeoPoint = {
  lat: -7.0155,
  lng: 110.4255,
  zoom: 12,
  query: "Kota Semarang, Jawa Tengah",
};

const KNOWN_DISTRICT_GEO: Record<string, DistrictGeoPoint> = {
  "semarang tengah": {
    lat: -6.9825,
    lng: 110.4158,
    zoom: 14,
    query: "Kecamatan Semarang Tengah, Kota Semarang",
  },
  pedurungan: {
    lat: -7.0074,
    lng: 110.4742,
    zoom: 14,
    query: "Kecamatan Pedurungan, Kota Semarang",
  },
  gunungpati: {
    lat: -7.0928,
    lng: 110.3886,
    zoom: 13,
    query: "Kecamatan Gunungpati, Kota Semarang",
  },
  banyumanik: {
    lat: -7.0715,
    lng: 110.4156,
    zoom: 14,
    query: "Kecamatan Banyumanik, Kota Semarang",
  },
  tembalang: {
    lat: -7.0558,
    lng: 110.4401,
    zoom: 14,
    query: "Kecamatan Tembalang, Kota Semarang",
  },
};

export function resolveDistrictGeo(nama?: string, kota?: string): DistrictGeoPoint {
  if (!nama || !nama.trim()) return DEFAULT_SEMARANG_GEO;
  const lower = nama.toLowerCase();
  for (const [key, geo] of Object.entries(KNOWN_DISTRICT_GEO)) {
    if (lower.includes(key)) return geo;
  }
  const cleanQuery = [nama.trim(), kota?.trim() || "Semarang", "Indonesia"]
    .filter(Boolean)
    .join(", ");
  return {
    lat: DEFAULT_SEMARANG_GEO.lat,
    lng: DEFAULT_SEMARANG_GEO.lng,
    zoom: 13,
    query: cleanQuery,
  };
}

export function buildGoogleMapsEmbedUrl(query: string, zoom = 13): string {
  const safeZoom = Math.min(18, Math.max(8, Math.round(zoom)));
  const clean = query.trim() || DEFAULT_SEMARANG_GEO.query;
  return `https://maps.google.com/maps?q=${encodeURIComponent(clean)}&z=${safeZoom}&hl=id&output=embed`;
}

export function buildGoogleMapsExternalUrl(query: string): string {
  const clean = query.trim() || DEFAULT_SEMARANG_GEO.query;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean)}`;
}

