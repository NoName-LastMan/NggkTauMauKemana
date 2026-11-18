"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Package } from "@phosphor-icons/react";
import { estimateDailyStock } from "@/lib/saw/engine";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface SavedStockItem {
  id: string;
  namaProduk: string;
  rerataPenjualan: number;
  faktorPenyesuaian: number;
  stokSaatIni: number;
  perkiraanPermintaan: number;
  opsiDipilih: string;
  dibuatPada: string;
}

const SCENARIO_PRESETS = [
  { label: "Hari Biasa (1.0x)", factor: 1.0 },
  { label: "Akhir Pekan (1.25x)", factor: 1.25 },
  { label: "Promo / Libur (1.5x)", factor: 1.5 },
  { label: "Hari Sepi (0.8x)", factor: 0.8 },
];

export function StockEstimatorClient({ history }: { history: SavedStockItem[] }) {
  const router = useRouter();
  const [namaProduk, setNamaProduk] = React.useState("Es Kopi Susu Gula Aren (porsi)");
  const [rerataPenjualan, setRerataPenjualan] = React.useState(48);
  const [faktorPenyesuaian, setFaktorPenyesuaian] = React.useState(1.25);
  const [stokSaatIni, setStokSaatIni] = React.useState(12);
  const [selectedOptionLabel, setSelectedOptionLabel] = React.useState("Opsi Rekomendasi (100%)");
  const [saving, setSaving] = React.useState(false);
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);

  const estimation = estimateDailyStock(
    Math.max(0, rerataPenjualan),
    Math.max(0.1, faktorPenyesuaian),
    Math.max(0, stokSaatIni)
  );

  async function handleSave() {
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/umkm/stok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaProduk,
          rerataPenjualan,
          faktorPenyesuaian,
          stokSaatIni,
          perkiraanPermintaan: estimation.estimatedDemand,
          opsiDipilih: selectedOptionLabel,
        }),
      });
      if (res.ok) {
        setSavedMsg("Perkiraan stok harian tersimpan ke catatan operasional.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: What-If Controls (FR-42) */}
        <section className="lg:col-span-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-5">
          <div className="border-b border-[var(--color-rule)] pb-3 space-y-1">
            <h2 className="title-1 text-[var(--color-ink)]">Parameter Simulasi What-If (FR-42)</h2>
            <p className="caption-2">
              Rumus sederhana: Perkiraan Permintaan = Rerata Penjualan Historis × Faktor
              Penyesuaian.
            </p>
          </div>

          <Field id="stok-produk" label="Nama produk atau bahan harian" required>
            {(props) => (
              <input
                {...props}
                value={namaProduk}
                onChange={(e) => setNamaProduk(e.target.value)}
                className="input-field"
              />
            )}
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="stok-rerata" label="Rerata penjualan harian (unit)">
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={0}
                  value={rerataPenjualan}
                  onChange={(e) => setRerataPenjualan(Number(e.target.value) || 0)}
                  className="input-field"
                />
              )}
            </Field>

            <Field id="stok-sisa" label="Stok tersisa saat ini (unit)">
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={0}
                  value={stokSaatIni}
                  onChange={(e) => setStokSaatIni(Number(e.target.value) || 0)}
                  className="input-field"
                />
              )}
            </Field>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="stok-faktor" className="body-5 text-[var(--color-ink)]">
                Faktor penyesuaian skenario
              </label>
              <span className="font-mono text-[var(--text-sm)] font-semibold text-[var(--color-accent)] num">
                {faktorPenyesuaian.toFixed(2)}x
              </span>
            </div>
            <input
              id="stok-faktor"
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={faktorPenyesuaian}
              onChange={(e) => setFaktorPenyesuaian(Number(e.target.value))}
              className="w-full min-h-[36px] accent-[var(--color-accent)] cursor-pointer"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {SCENARIO_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setFaktorPenyesuaian(p.factor)}
                  className="btn btn--secondary btn--sm"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: 3 Stock Output Options with Surplus/Shortage Projection (FR-43) */}
        <section className="lg:col-span-7 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
            <div>
              <h2 className="title-1 text-[var(--color-ink)]">Opsi Stok Disiapkan (FR-43)</h2>
              <p className="caption-2">
                Proyeksi kebutuhan harian:{" "}
                <strong className="font-mono num text-[var(--color-ink)]">
                  {estimation.estimatedDemand} unit
                </strong>{" "}
                (sudah memperhitungkan {stokSaatIni} stok tersisa).
              </p>
            </div>
            <Package size={24} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>

          {savedMsg && (
            <div role="status" className="p-3.5 rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] body-6 text-[var(--color-ink)] flex items-center gap-2">
              <CheckCircle size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div className="space-y-3">
            {estimation.options.map((opt) => {
              const selected = selectedOptionLabel === opt.label;
              return (
                <label
                  key={opt.id}
                  className={cn(
                    "block p-4 rounded-[10px] border cursor-pointer transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                    selected
                      ? "border-[var(--color-accent)] bg-[var(--color-paper)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] hover:bg-[var(--color-paper-2)]"
                  )}
                >
                  <input
                    type="radio"
                    name="opsi-stok"
                    value={opt.label}
                    checked={selected}
                    onChange={() => setSelectedOptionLabel(opt.label)}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="title-3 text-[var(--color-ink)]">{opt.label}</span>
                    <span className="heading-5 font-mono num text-[var(--color-accent)]">
                      +{opt.units} unit disiapkan
                    </span>
                  </div>
                  <p className="body-6 text-[var(--color-ink-2)] mt-1">{opt.note}</p>
                  <div className="flex flex-wrap gap-4 mt-2 pt-2 border-t border-[var(--color-rule)] caption-4 num">
                    <span>
                      Perkiraan sisa/kurang:{" "}
                      <strong>
                        {opt.projectedLeftover >= 0
                          ? `Sisa +${opt.projectedLeftover} unit`
                          : `Kurang ${Math.abs(opt.projectedLeftover)} unit`}
                      </strong>
                    </span>
                    <span>Risiko kehabisan: {opt.stockoutRisk}</span>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="primary" size="lg" loading={saving} onClick={handleSave}>
              {saving ? "Menyimpan..." : "Tetapkan Pilihan Stok Hari Ini"}
            </Button>
          </div>
        </section>
      </div>

      {/* Saved Stock History */}
      <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-4">
        <h2 className="title-2 text-[var(--color-ink)]">Catatan Estimasi Stok Tersimpan</h2>
        {history.length === 0 ? (
          <p className="body-6 text-[var(--color-muted)]">Belum ada catatan estimasi stok.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-rule)] caption-4">
                  <th className="py-2 pr-4 font-medium">Produk</th>
                  <th className="py-2 pr-4 font-medium">Rerata × Faktor</th>
                  <th className="py-2 pr-4 font-medium">Perkiraan Permintaan</th>
                  <th className="py-2 pr-4 font-medium">Opsi Dipilih</th>
                  <th className="py-2 font-medium text-right">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)] body-6">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-3 pr-4 font-medium text-[var(--color-ink)]">{h.namaProduk}</td>
                    <td className="py-3 pr-4 font-mono num">
                      {h.rerataPenjualan} × {h.faktorPenyesuaian}x
                    </td>
                    <td className="py-3 pr-4 font-mono num">{h.perkiraanPermintaan} unit</td>
                    <td className="py-3 pr-4">{h.opsiDipilih}</td>
                    <td className="py-3 font-mono num text-right">
                      {new Date(h.dibuatPada).toLocaleDateString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

