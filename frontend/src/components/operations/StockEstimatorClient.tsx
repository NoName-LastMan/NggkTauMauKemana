"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle, CurrencyCircleDollar, Package, WarningCircle } from "@phosphor-icons/react";
import { estimateDailyStock, estimateStockFinancials } from "@/lib/saw/engine";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { TactileSlider } from "@/components/ui/TactileSlider";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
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

interface CatalogProductOption {
  id: string;
  nama: string;
  harga: number;
}

interface ActiveSupplierRef {
  id: string;
  nama: string;
  bahanUtama: string;
  hargaPerUnit: number;
}

const STOCK_DRAFT_KEY = "plp:stock-draft";
const emptyDraftSubscribe = () => () => {};

const SCENARIO_PRESETS = [
  { label: "Hujan Deras", factor: 0.75 },
  { label: "Hari Biasa", factor: 1.0 },
  { label: "Akhir Pekan", factor: 1.25 },
  { label: "Gajian Tgl 25-1", factor: 1.35 },
  { label: "Promo / Libur", factor: 1.5 },
];

export function StockEstimatorClient({
  history,
  catalogProducts = [],
  activeSuppliers = [],
}: {
  history: SavedStockItem[];
  catalogProducts?: CatalogProductOption[];
  activeSuppliers?: ActiveSupplierRef[];
}) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const firstCatalog = catalogProducts[0];
  const [selectedCatalogId, setSelectedCatalogId] = React.useState(firstCatalog?.id ?? "");
  const [namaProduk, setNamaProduk] = React.useState(
    firstCatalog ? firstCatalog.nama : "Es Kopi Susu Gula Aren (porsi)"
  );
  const [rerataPenjualan, setRerataPenjualan] = React.useState(48);
  const [faktorPenyesuaian, setFaktorPenyesuaian] = React.useState(1.25);
  const [stokSaatIni, setStokSaatIni] = React.useState(12);
  const [hppPerUnit, setHppPerUnit] = React.useState(
    firstCatalog ? Math.max(500, Math.round((firstCatalog.harga * 0.55) / 500) * 500) : 9000
  );
  const [hargaJual, setHargaJual] = React.useState(firstCatalog ? firstCatalog.harga : 18000);

  const cheapestSupplier = React.useMemo(() => {
    if (activeSuppliers.length === 0) return null;
    return activeSuppliers.reduce((best, cur) =>
      cur.hargaPerUnit < best.hargaPerUnit ? cur : best
    );
  }, [activeSuppliers]);

  function handleSelectCatalogProduct(prodId: string) {
    setSelectedCatalogId(prodId);
    const chosen = catalogProducts.find((p) => p.id === prodId);
    if (!chosen) return;
    setNamaProduk(chosen.nama);
    setHargaJual(chosen.harga);
    setHppPerUnit(Math.max(500, Math.round((chosen.harga * 0.55) / 500) * 500));
  }
  const [selectedOptionLabel, setSelectedOptionLabel] = React.useState("Opsi Rekomendasi (100%)");
  const [saving, setSaving] = React.useState(false);
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);
  const [saveErr, setSaveErr] = React.useState<string | null>(null);

  // Simpan draft otomatis ke localStorage agar isian aman walau sinyal terputus
  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        STOCK_DRAFT_KEY,
        JSON.stringify({
          namaProduk,
          rerataPenjualan,
          faktorPenyesuaian,
          stokSaatIni,
          hppPerUnit,
          hargaJual,
        })
      );
    } catch {
      // abaikan jika storage dibatasi
    }
  }, [namaProduk, rerataPenjualan, faktorPenyesuaian, stokSaatIni, hppPerUnit, hargaJual]);

  const savedDraftRaw = React.useSyncExternalStore(
    emptyDraftSubscribe,
    () => {
      try {
        return window.localStorage.getItem(STOCK_DRAFT_KEY) || "";
      } catch {
        return "";
      }
    },
    () => ""
  );

  function handleRestoreDraft() {
    if (!savedDraftRaw) return;
    try {
      const parsed = JSON.parse(savedDraftRaw) as {
        namaProduk?: string;
        rerataPenjualan?: number;
        faktorPenyesuaian?: number;
        stokSaatIni?: number;
        hppPerUnit?: number;
        hargaJual?: number;
      };
      if (parsed.namaProduk) setNamaProduk(parsed.namaProduk);
      if (Number.isFinite(parsed.rerataPenjualan)) setRerataPenjualan(Number(parsed.rerataPenjualan));
      if (Number.isFinite(parsed.faktorPenyesuaian)) setFaktorPenyesuaian(Number(parsed.faktorPenyesuaian));
      if (Number.isFinite(parsed.stokSaatIni)) setStokSaatIni(Number(parsed.stokSaatIni));
      if (Number.isFinite(parsed.hppPerUnit)) setHppPerUnit(Number(parsed.hppPerUnit));
      if (Number.isFinite(parsed.hargaJual)) setHargaJual(Number(parsed.hargaJual));
    } catch {
      // abaikan draft rusak
    }
  }

  const estimation = estimateDailyStock(
    Math.max(0, rerataPenjualan),
    Math.max(0.1, faktorPenyesuaian),
    Math.max(0, stokSaatIni)
  );
  const financialOptions = estimateStockFinancials(
    estimation.options,
    estimation.estimatedDemand,
    Math.max(0, stokSaatIni),
    hppPerUnit,
    hargaJual
  );
  const activeFinancial =
    financialOptions.find((o) => o.label === selectedOptionLabel) ?? financialOptions[1];
  const hasFinancialInputs = hppPerUnit > 0 || hargaJual > 0;

  const chartMax = Math.max(
    10,
    estimation.estimatedDemand,
    ...estimation.options.map((o) => stokSaatIni + o.units)
  );
  const demandLinePct = Math.min(100, (estimation.estimatedDemand / chartMax) * 100);

  async function handleSave() {
    setSaving(true);
    setSavedMsg(null);
    setSaveErr(null);
    try {
      await clientApiFetch(
        "/api/umkm/stok",
        {
          method: "POST",
          body: JSON.stringify({
            namaProduk,
            rerataPenjualan,
            faktorPenyesuaian,
            stokSaatIni,
            perkiraanPermintaan: estimation.estimatedDemand,
            opsiDipilih: selectedOptionLabel,
          }),
        },
        "Gagal menyimpan estimasi stok."
      );
      setSavedMsg("Perkiraan stok harian tersimpan ke catatan operasional.");
      router.refresh();
    } catch (err) {
      setSaveErr(err instanceof Error ? err.message : "Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: What-If Controls */}
        <section className="lg:col-span-5 surface-elevated p-6 space-y-5">
          <div className="border-b border-[var(--color-rule)] pb-3 flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h2 className="title-1 text-[var(--color-ink)]">Isi Perkiraan Penjualan Besok</h2>
              <p className="caption-2">
                Masukkan penjualan harian biasa dan perkiraan suasana besok untuk melihat jumlah
                yang aman disiapkan.
              </p>
            </div>
            {savedDraftRaw && (
              <button
                type="button"
                onClick={handleRestoreDraft}
                className="btn btn--quiet btn--sm shrink-0"
              >
                Muat Draft
              </button>
            )}
          </div>

          {catalogProducts.length > 0 && (
            <Field
              id="stok-katalog-select"
              label="Isi cepat dari Katalog Produk Anda"
              helperText="Mengisi nama produk, harga jual, dan perkiraan awal modal secara otomatis."
            >
              {(props) => (
                <select
                  {...props}
                  value={selectedCatalogId}
                  onChange={(e) => handleSelectCatalogProduct(e.target.value)}
                  className="input-field"
                >
                  <option value="">Tulis manual</option>
                  {catalogProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama} ({formatRupiah(p.harga)})
                    </option>
                  ))}
                </select>
              )}
            </Field>
          )}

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
            <Field id="stok-rerata" label="Rerata penjualan / hari">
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

            <Field id="stok-sisa" label="Stok tersisa saat ini">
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

          <div className="space-y-3">
            <TactileSlider
              id="stok-faktor"
              label="Kondisi keramaian besok"
              min={0.5}
              max={2.0}
              step={0.05}
              value={faktorPenyesuaian}
              readout={`${faktorPenyesuaian.toFixed(2)}x`}
              onChange={(val) => setFaktorPenyesuaian(val)}
            />

            <div className="flex flex-wrap gap-1.5">
              {SCENARIO_PRESETS.map((p) => {
                const active = Math.abs(faktorPenyesuaian - p.factor) < 0.01;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setFaktorPenyesuaian(p.factor)}
                    className={cn(
                      "relative min-h-[34px] px-3 rounded-[var(--radius-pill)] border caption-4 cursor-pointer transition-colors",
                      active
                        ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                        : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="stok-preset-pill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                      />
                    )}
                    <span className="relative z-10">
                      {p.label} ({p.factor}x)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional HPP & Margin Financial Inputs */}
          <div className="pt-4 border-t border-[var(--color-rule)] space-y-3">
            <div className="flex items-center gap-2">
              <CurrencyCircleDollar
                size={18}
                weight="regular"
                aria-hidden="true"
                className="text-[var(--color-accent)]"
              />
              <h3 className="title-3 text-[var(--color-ink)]">Proyeksi Modal &amp; Laba (Opsional)</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="stok-hpp" label="Modal / HPP per unit (Rp)">
                {(props) => (
                  <input
                    {...props}
                    type="number"
                    min={0}
                    step={500}
                    value={hppPerUnit}
                    onChange={(e) => setHppPerUnit(Math.max(0, Number(e.target.value) || 0))}
                    className="input-field"
                  />
                )}
              </Field>
                <Field id="stok-jual" label="Harga jual per unit (Rp)">
                  {(props) => (
                    <input
                      {...props}
                      type="number"
                      min={0}
                      step={500}
                      value={hargaJual}
                      onChange={(e) => setHargaJual(Math.max(0, Number(e.target.value) || 0))}
                      className="input-field"
                    />
                  )}
                </Field>
            </div>
            {cheapestSupplier && (
              <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 flex flex-wrap items-center justify-between gap-2 caption-4">
                <span>
                  Ref. bahan aktif termurah:{" "}
                  <strong className="text-[var(--color-ink)]">{cheapestSupplier.nama}</strong> (
                  {cheapestSupplier.bahanUtama}) senilai{" "}
                  <strong className="font-mono num text-[var(--color-ink)]">
                    {formatRupiah(cheapestSupplier.hargaPerUnit)}/unit
                  </strong>
                </span>
                <Link
                  href="/umkm/supplier/rekomendasi"
                  className="text-[var(--color-accent)] font-semibold hover:underline shrink-0"
                >
                  Bandingkan Pemasok
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Right: Plain Conclusion + Visual Bar Chart + 3 Stock Options */}
        <section className="lg:col-span-7 space-y-5">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] p-5 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="caption-4 text-[var(--color-accent)]">Kesimpulan Cepat untuk Besok</p>
              <h2 className="title-1 text-[var(--color-ink)]">
                {activeFinancial && activeFinancial.units > 0
                  ? `Siapkan tambahan +${activeFinancial.units} unit ${namaProduk}`
                  : `Stok tersisa (${stokSaatIni} unit) sudah cukup untuk besok`}
              </h2>
              <p className="caption-2 text-[var(--color-ink-2)]">
                Perkiraan laku besok sekitar{" "}
                <strong className="font-mono num text-[var(--color-ink)]">
                  {estimation.estimatedDemand} unit
                </strong>{" "}
                dan Anda masih memiliki sisa{" "}
                <strong className="font-mono num text-[var(--color-ink)]">{stokSaatIni} unit</strong>.
              </p>
            </div>
            <Package size={24} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-1" />
          </div>

          {/* Interactive SVG Visual Comparison Chart */}
          <div className="surface-elevated p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 caption-4">
              <span className="font-medium text-[var(--color-ink)]">
                Visual Stok Tersedia vs Proyeksi Permintaan ({estimation.estimatedDemand} unit)
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[var(--color-ink-2)]" />
                  Sisa
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[var(--color-accent)]" />
                  Disiapkan
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-0.5 bg-[var(--color-amber)]" />
                  Permintaan
                </span>
              </div>
            </div>

            <div className="space-y-3 relative">
              {estimation.options.map((opt) => {
                const sisaPct = (stokSaatIni / chartMax) * 100;
                const prepPct = (opt.units / chartMax) * 100;
                const totalUnits = stokSaatIni + opt.units;
                return (
                  <div key={`viz-${opt.id}`} className="space-y-1">
                    <div className="flex items-center justify-between caption-4">
                      <span className="text-[var(--color-ink)]">{opt.label}</span>
                      <span className="font-mono num text-[var(--color-ink-2)]">
                        Total {totalUnits} unit ({opt.projectedLeftover >= 0 ? `+${opt.projectedLeftover}` : opt.projectedLeftover})
                      </span>
                    </div>
                    <div className="relative h-4 w-full rounded-[5px] bg-[var(--color-paper-2)] border border-[var(--color-rule)] overflow-hidden flex">
                      <div
                        style={{ width: `${Math.min(100, sisaPct)}%` }}
                        className="h-full bg-[var(--color-ink-2)] transition-opacity duration-300"
                        title={`Stok tersisa: ${stokSaatIni} unit`}
                      />
                      <div
                        style={{ width: `${Math.min(100 - sisaPct, prepPct)}%` }}
                        className="h-full bg-[var(--color-accent)] transition-opacity duration-300"
                        title={`Unit disiapkan: ${opt.units} unit`}
                      />
                      {/* Demand threshold marker */}
                      <span
                        aria-hidden="true"
                        style={{ left: `${demandLinePct}%` }}
                        className="absolute top-0 bottom-0 w-[2px] bg-[var(--color-amber)]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Margin & Downside Risk Summary for Selected Option */}
          {hasFinancialInputs && activeFinancial && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="surface-elevated p-3.5 space-y-0.5">
                <p className="caption-4">Modal Belanja Besok</p>
                <p className="title-2 font-mono num text-[var(--color-ink)]">
                  {formatRupiah(activeFinancial.modalBelanja)}
                </p>
                <p className="caption-4">Untuk +{activeFinancial.units} unit disiapkan</p>
              </div>
              <div className="surface-elevated p-3.5 space-y-0.5">
                <p className="caption-4">Potensi Laba Kotor</p>
                <p className="title-2 font-mono num text-[var(--color-accent)]">
                  {formatRupiah(activeFinancial.estimasiLabaKotor)}
                </p>
                <p className="caption-4">
                  Omzet {formatRupiah(activeFinancial.estimasiOmzet)}
                </p>
              </div>
              <div className="surface-elevated p-3.5 space-y-0.5">
                <p className="caption-4">Risiko Sisa (Jika Sepi -15%)</p>
                <p className="title-2 font-mono num text-[var(--color-amber)]">
                  {formatRupiah(activeFinancial.risikoSisaRupiah)}
                </p>
                <p className="caption-4">Estimasi nilai bahan tak terjual</p>
              </div>
            </div>
          )}

          {saveErr && (
            <div role="alert" className="p-3.5 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2">
              <WarningCircle size={18} weight="regular" aria-hidden="true" />
              <span>{saveErr}</span>
            </div>
          )}

          {savedMsg && (
            <div role="status" className="p-3.5 rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] body-6 text-[var(--color-ink)] flex items-center gap-2">
              <CheckCircle size={18} weight="fill" aria-hidden="true" className="text-[var(--color-accent)]" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div className="space-y-3">
            {financialOptions.map((opt) => {
              const selected = selectedOptionLabel === opt.label;
              return (
                <label
                  key={opt.id}
                  className={cn(
                    "block p-4 rounded-[10px] border cursor-pointer transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                    selected
                      ? "border-[var(--color-accent)] bg-[var(--surface-elevated)] shadow-[var(--shadow-card)]"
                      : "border-[var(--color-rule)] bg-[var(--surface-elevated)] hover:border-[var(--color-rule-2)]"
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
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 pt-2 border-t border-[var(--color-rule)] caption-4 num">
                    <span>
                      Perkiraan sisa/kurang:{" "}
                      <strong className="text-[var(--color-ink)]">
                        {opt.projectedLeftover >= 0
                          ? `Sisa +${opt.projectedLeftover} unit`
                          : `Kurang ${Math.abs(opt.projectedLeftover)} unit`}
                      </strong>
                    </span>
                    <span>Risiko kehabisan: {opt.stockoutRisk}</span>
                    {hasFinancialInputs && (
                      <span>
                        Modal:{" "}
                        <strong className="font-mono text-[var(--color-ink)]">
                          {formatRupiah(opt.modalBelanja)}
                        </strong>
                      </span>
                    )}
                    {hasFinancialInputs && (
                      <span>
                        Laba:{" "}
                        <strong className="font-mono text-[var(--color-accent)]">
                          {formatRupiah(opt.estimasiLabaKotor)}
                        </strong>
                      </span>
                    )}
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
      <section className="surface-card p-6 space-y-4">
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
