import type {
  FocusEntry,
  PTAXEntry,
  SelicDiariaEntry,
  ProjectionData,
} from "@/types/macro";

// ---------------------------------------------------------------------------
// Historical data (hardcoded from spreadsheet)
// ---------------------------------------------------------------------------

export const HISTORICAL_YEARS = [
  2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021,
  2022, 2023, 2024,
] as const;

export const ESTIMATE_YEAR = 2025; // fixed estimate, not from Focus
export const CURRENT_YEAR = 2026;
export const PROJECTION_YEARS = [2026, 2027, 2028, 2029, 2030, 2031] as const;

// All years displayed in the table
export const ALL_YEARS = [...HISTORICAL_YEARS, ESTIMATE_YEAR];

// IPCA Y/Y (end-of-period)
export const IPCA_HISTORICAL: Record<number, number> = {
  2010: 0.0591, 2011: 0.065, 2012: 0.0584, 2013: 0.0591, 2014: 0.0641,
  2015: 0.1067, 2016: 0.0629, 2017: 0.0295, 2018: 0.0375, 2019: 0.0431,
  2020: 0.0452, 2021: 0.1006, 2022: 0.0579, 2023: 0.0462, 2024: 0.0471,
  2025: 0.0426,
};

// IGPM Y/Y (end-of-period)
export const IGPM_HISTORICAL: Record<number, number> = {
  2010: 0.1132, 2011: 0.051, 2012: 0.0782, 2013: 0.0551, 2014: 0.0369,
  2015: 0.1054, 2016: 0.0717, 2017: -0.0052, 2018: 0.0754, 2019: 0.073,
  2020: 0.2314, 2021: 0.1778, 2022: 0.0545, 2023: -0.0318, 2024: 0.0654,
  2025: -0.0105,
};

// Selic EOP
export const SELIC_EOP_HISTORICAL: Record<number, number> = {
  2010: 0.1075, 2011: 0.11, 2012: 0.0725, 2013: 0.1, 2014: 0.1175,
  2015: 0.1425, 2016: 0.1375, 2017: 0.07, 2018: 0.065, 2019: 0.045,
  2020: 0.02, 2021: 0.0925, 2022: 0.1375, 2023: 0.1175, 2024: 0.1225,
  2025: 0.15,
};

// Selic Average
export const SELIC_AVG_HISTORICAL: Record<number, number> = {
  2010: 0.0978, 2011: 0.1162, 2012: 0.0849, 2013: 0.0822, 2014: 0.109,
  2015: 0.1327, 2016: 0.1402, 2017: 0.0994, 2018: 0.0643, 2019: 0.0596,
  2020: 0.0276, 2021: 0.0442, 2022: 0.1239, 2023: 0.1314, 2024: 0.1098,
  2025: 0.1443,
};

// BRL/USD EOP
export const BRL_EOP_HISTORICAL: Record<number, number> = {
  2010: 1.67, 2011: 1.88, 2012: 2.04, 2013: 2.34, 2014: 2.66, 2015: 3.9,
  2016: 3.26, 2017: 3.31, 2018: 3.87, 2019: 4.03, 2020: 5.2, 2021: 5.58,
  2022: 5.22, 2023: 4.84, 2024: 6.19, 2025: 5.5,
};

// BRL/USD Average
export const BRL_AVG_HISTORICAL: Record<number, number> = {
  2010: 1.76, 2011: 1.68, 2012: 1.95, 2013: 2.16, 2014: 2.35, 2015: 3.33,
  2016: 3.49, 2017: 3.19, 2018: 3.65, 2019: 3.94, 2020: 5.15, 2021: 5.4,
  2022: 5.17, 2023: 5.0, 2024: 5.39, 2025: 5.39,
};

// PIB Y/Y
export const PIB_HISTORICAL: Record<number, number> = {
  2010: 0.075, 2011: 0.04, 2012: 0.019, 2013: 0.03, 2014: 0.005,
  2015: -0.035, 2016: -0.033, 2017: 0.013, 2018: 0.018, 2019: 0.012,
  2020: -0.033, 2021: 0.05, 2022: 0.03, 2023: 0.033, 2024: 0.034, 2025: 0.023,
};

// ---------------------------------------------------------------------------
// Focus helpers
// ---------------------------------------------------------------------------

/** Get the latest date from Focus entries */
export function getLatestFocusDate(entries: FocusEntry[]): string {
  if (!entries.length) return "";
  return entries.reduce((latest, e) =>
    e.Data > latest.Data ? e : latest
  ).Data;
}

/** Get the median from Focus for a given indicator and year, filtered by latest date */
export function focusMedian(
  entries: FocusEntry[],
  year: number,
  latestDate: string
): number {
  const match = entries.find(
    (e) => e.Data === latestDate && e.DataReferencia === String(year)
  );
  return match?.Mediana ?? 0;
}

// ---------------------------------------------------------------------------
// Projection calculations
// ---------------------------------------------------------------------------

export function calculateProjections(
  focusData: Record<string, FocusEntry[]>,
  ptaxData: PTAXEntry[],
  selicCurrentYear: SelicDiariaEntry[],
  selicPrevYear: SelicDiariaEntry[]
): { projections: ProjectionData; latestFocusDate: string } {
  // Get latest date across all Focus indicators
  const allFocusEntries = Object.values(focusData).flat();
  const latestFocusDate = getLatestFocusDate(allFocusEntries);

  const ipcaEntries = focusData["IPCA"] ?? [];
  const igpmEntries = focusData["IGP-M"] ?? [];
  const selicEntries = focusData["Selic"] ?? [];
  const cambioEntries = focusData["Câmbio"] ?? [];
  const pibEntries = focusData["PIB Total"] ?? [];

  // --- SELIC daily calculations ---
  // Accumulate factors
  const fatorAcumPrevYear = selicPrevYear.reduce(
    (acc, d) => acc * (1 + parseFloat(d.valor) / 100),
    1
  );
  const fatorAcumCurrentYear = selicCurrentYear.reduce(
    (acc, d) => acc * (1 + parseFloat(d.valor) / 100),
    1
  );
  // Combined factor from base: prevYear end factor * currentYear factor
  const fatorAcumHoje = fatorAcumPrevYear * fatorAcumCurrentYear;
  const nDiasUteisCurrentYear = selicCurrentYear.length;

  // Latest daily SELIC rate
  const latestSelicDiaria =
    selicCurrentYear.length > 0
      ? parseFloat(selicCurrentYear[selicCurrentYear.length - 1].valor)
      : 0;
  const selicAnualizada = Math.pow(1 + latestSelicDiaria / 100, 252) - 1;

  // --- PTAX calculations ---
  const ptaxValues = ptaxData.map((d) => d.cotacaoVenda);
  const ptaxAvgYTD =
    ptaxValues.length > 0
      ? ptaxValues.reduce((a, b) => a + b, 0) / ptaxValues.length
      : 0;
  const ptaxLatest =
    ptaxValues.length > 0 ? ptaxValues[ptaxValues.length - 1] : 0;
  const nDiasPtax = ptaxValues.length;

  // ---------------------------------------------------------------------------
  // Build projections for each projection year
  // ---------------------------------------------------------------------------
  const projYears = PROJECTION_YEARS as unknown as number[];

  const ipca: Record<number, number> = {};
  const igpm: Record<number, number> = {};
  const selicEop: Record<number, number> = {};
  const selicAvg: Record<number, number> = {};
  const brlEop: Record<number, number> = {};
  const brlAvg: Record<number, number> = {};
  const gdp: Record<number, number> = {};

  // Helper: previous year value with fallback chain
  const prevIpca = (yr: number) =>
    yr - 1 === ESTIMATE_YEAR
      ? IPCA_HISTORICAL[ESTIMATE_YEAR]
      : ipca[yr - 1] ?? IPCA_HISTORICAL[yr - 1] ?? 0;
  const prevIgpm = (yr: number) =>
    yr - 1 === ESTIMATE_YEAR
      ? IGPM_HISTORICAL[ESTIMATE_YEAR]
      : igpm[yr - 1] ?? IGPM_HISTORICAL[yr - 1] ?? 0;
  const prevSelicEop = (yr: number) =>
    yr - 1 === ESTIMATE_YEAR
      ? SELIC_EOP_HISTORICAL[ESTIMATE_YEAR]
      : selicEop[yr - 1] ?? SELIC_EOP_HISTORICAL[yr - 1] ?? 0;
  const prevBrlEop = (yr: number) =>
    yr - 1 === ESTIMATE_YEAR
      ? BRL_EOP_HISTORICAL[ESTIMATE_YEAR]
      : brlEop[yr - 1] ?? BRL_EOP_HISTORICAL[yr - 1] ?? 0;
  const prevGdp = (yr: number) =>
    yr - 1 === ESTIMATE_YEAR
      ? PIB_HISTORICAL[ESTIMATE_YEAR]
      : gdp[yr - 1] ?? PIB_HISTORICAL[yr - 1] ?? 0;

  for (const yr of projYears) {
    // --- IPCA ---
    const ipcaFocus = focusMedian(ipcaEntries, yr, latestFocusDate) / 100;
    ipca[yr] = ipcaFocus === 0 ? prevIpca(yr) : ipcaFocus;

    // --- IGPM ---
    const igpmFocus = focusMedian(igpmEntries, yr, latestFocusDate) / 100;
    igpm[yr] = igpmFocus === 0 ? prevIgpm(yr) : igpmFocus;

    // --- Selic EOP (no fallback) ---
    selicEop[yr] = focusMedian(selicEntries, yr, latestFocusDate) / 100;

    // --- Selic Average ---
    if (yr === CURRENT_YEAR) {
      // Complex formula for current year
      const selicEOP2026 = selicEop[yr];
      const selicAvgFormula =
        (fatorAcumHoje / fatorAcumPrevYear) *
          Math.pow(
            1 + (selicEOP2026 + selicAnualizada) / 2,
            (252 - nDiasUteisCurrentYear) / 252
          ) -
        1;
      selicAvg[yr] = selicAvgFormula;
    } else {
      // (EOP prev year + EOP this year) / 2
      selicAvg[yr] = (prevSelicEop(yr) + selicEop[yr]) / 2;
    }

    // --- BRL/USD EOP ---
    const cambioFocus = focusMedian(cambioEntries, yr, latestFocusDate);
    brlEop[yr] = cambioFocus === 0 ? prevBrlEop(yr) : cambioFocus;

    // --- BRL/USD Average ---
    if (yr === CURRENT_YEAR) {
      const cambioEOP = brlEop[yr];
      brlAvg[yr] =
        ptaxAvgYTD * (nDiasPtax / 252) +
        ((ptaxLatest + cambioEOP) / 2) * (1 - nDiasPtax / 252);
    } else {
      brlAvg[yr] = (prevBrlEop(yr) + brlEop[yr]) / 2;
    }

    // --- PIB ---
    const pibFocus = focusMedian(pibEntries, yr, latestFocusDate) / 100;
    gdp[yr] = pibFocus === 0 ? prevGdp(yr) : pibFocus;
  }

  return {
    projections: { ipca, igpm, selicEop, selicAvg, brlEop, brlAvg, gdp },
    latestFocusDate,
  };
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

export function formatValue(
  value: number | undefined,
  format: "percent" | "decimal"
): string {
  if (value === undefined || value === null || isNaN(value)) return "—";

  if (format === "percent") {
    const pct = value * 100;
    const abs = Math.abs(pct);
    const formatted = abs.toFixed(2) + "%";
    return pct < 0 ? `(${formatted})` : formatted;
  } else {
    // decimal (FX)
    if (value < 0) {
      return `(${Math.abs(value).toFixed(2)})`;
    }
    return value.toFixed(2);
  }
}
