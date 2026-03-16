import type { FocusEntry, FocusData, PtaxData, SelicDiariaData } from '@/types/macro';

// ─── Historical Data (hardcoded) ─────────────────────────────────────────────

export const HISTORICAL_YEARS = [
  2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022,
  2023, 2024,
];

export const HISTORICAL_IPCA: Record<number, number> = {
  2010: 0.0591, 2011: 0.065, 2012: 0.0584, 2013: 0.0591, 2014: 0.0641,
  2015: 0.1067, 2016: 0.0629, 2017: 0.0295, 2018: 0.0375, 2019: 0.0431,
  2020: 0.0452, 2021: 0.1006, 2022: 0.0579, 2023: 0.0462, 2024: 0.0471,
  2025: 0.0426, // 2025e hardcoded
};

export const HISTORICAL_IGPM: Record<number, number> = {
  2010: 0.1132, 2011: 0.051, 2012: 0.0782, 2013: 0.0551, 2014: 0.0369,
  2015: 0.1054, 2016: 0.0717, 2017: -0.0052, 2018: 0.0754, 2019: 0.073,
  2020: 0.2314, 2021: 0.1778, 2022: 0.0545, 2023: -0.0318, 2024: 0.0654,
  2025: -0.0105, // 2025e hardcoded
};

export const HISTORICAL_SELIC_EOP: Record<number, number> = {
  2010: 0.1075, 2011: 0.11, 2012: 0.0725, 2013: 0.1, 2014: 0.1175,
  2015: 0.1425, 2016: 0.1375, 2017: 0.07, 2018: 0.065, 2019: 0.045,
  2020: 0.02, 2021: 0.0925, 2022: 0.1375, 2023: 0.1175, 2024: 0.1225,
  2025: 0.15, // 2025e hardcoded
};

export const HISTORICAL_SELIC_AVG: Record<number, number> = {
  2010: 0.0978, 2011: 0.1162, 2012: 0.0849, 2013: 0.0822, 2014: 0.109,
  2015: 0.1327, 2016: 0.1402, 2017: 0.0994, 2018: 0.0643, 2019: 0.0596,
  2020: 0.0276, 2021: 0.0442, 2022: 0.1239, 2023: 0.1314, 2024: 0.1098,
  2025: 0.1443, // 2025e hardcoded
};

export const HISTORICAL_BRL_EOP: Record<number, number> = {
  2010: 1.67, 2011: 1.88, 2012: 2.04, 2013: 2.34, 2014: 2.66,
  2015: 3.9, 2016: 3.26, 2017: 3.31, 2018: 3.87, 2019: 4.03,
  2020: 5.2, 2021: 5.58, 2022: 5.22, 2023: 4.84, 2024: 6.19,
  2025: 5.5, // 2025e hardcoded
};

export const HISTORICAL_BRL_AVG: Record<number, number> = {
  2010: 1.76, 2011: 1.68, 2012: 1.95, 2013: 2.16, 2014: 2.35,
  2015: 3.33, 2016: 3.49, 2017: 3.19, 2018: 3.65, 2019: 3.94,
  2020: 5.15, 2021: 5.4, 2022: 5.17, 2023: 5.0, 2024: 5.39,
  2025: 5.39, // 2025e hardcoded
};

export const HISTORICAL_PIB: Record<number, number> = {
  2010: 0.075, 2011: 0.04, 2012: 0.019, 2013: 0.03, 2014: 0.005,
  2015: -0.035, 2016: -0.033, 2017: 0.013, 2018: 0.018, 2019: 0.012,
  2020: -0.033, 2021: 0.05, 2022: 0.03, 2023: 0.033, 2024: 0.034,
  2025: 0.023, // 2025e hardcoded
};

// ─── Focus helpers ────────────────────────────────────────────────────────────

/**
 * Get the latest date for a given indicator in Focus data.
 */
export function getLatestFocusDate(entries: FocusEntry[]): string {
  if (entries.length === 0) return '';
  return entries.map(e => e.Data).sort().reverse()[0];
}

/**
 * Get the median value from Focus for a given year, filtered by the latest date.
 */
export function focusMedian(
  entries: FocusEntry[],
  latestDate: string,
  year: number
): number {
  const refYear = String(year);
  const filtered = entries.filter(
    e => e.Data === latestDate && e.DataReferencia === refYear
  );
  if (filtered.length === 0) return 0;
  return filtered[0].Mediana;
}

// ─── Projection calculations ──────────────────────────────────────────────────

export interface ProjectionInputs {
  focusData: FocusData;
  ptaxData: PtaxData;
  selicData: SelicDiariaData;
  currentYear: number;
  projectionYears: number[];
}

function calcIpca(inputs: ProjectionInputs): Record<number, number> {
  const { focusData, currentYear, projectionYears } = inputs;
  const latestDate = focusData.latestDate;
  const result: Record<number, number> = {};

  let prevValue = HISTORICAL_IPCA[currentYear - 1] ?? 0;

  for (const year of projectionYears) {
    const focusVal = focusMedian(focusData.ipca, latestDate, year) / 100;
    const value = focusVal === 0 ? prevValue : focusVal;
    result[year] = value;
    prevValue = value;
  }
  return result;
}

function calcIgpm(inputs: ProjectionInputs): Record<number, number> {
  const { focusData, currentYear, projectionYears } = inputs;
  const latestDate = focusData.latestDate;
  const result: Record<number, number> = {};

  let prevValue = HISTORICAL_IGPM[currentYear - 1] ?? 0;

  for (const year of projectionYears) {
    const focusVal = focusMedian(focusData.igpm, latestDate, year) / 100;
    const value = focusVal === 0 ? prevValue : focusVal;
    result[year] = value;
    prevValue = value;
  }
  return result;
}

function calcSelicEop(inputs: ProjectionInputs): Record<number, number> {
  const { focusData, projectionYears } = inputs;
  const latestDate = focusData.latestDate;
  const result: Record<number, number> = {};

  for (const year of projectionYears) {
    // No fallback for Selic EOP
    result[year] = focusMedian(focusData.selic, latestDate, year) / 100;
  }
  return result;
}

function calcSelicAvg(
  inputs: ProjectionInputs,
  selicEop: Record<number, number>
): Record<number, number> {
  const { selicData, currentYear, projectionYears } = inputs;
  const result: Record<number, number> = {};

  for (const year of projectionYears) {
    if (year === currentYear) {
      // Complex formula for current year
      const { fatorAcum, fatorFimAnoAnterior, diasUteis, latestValor } = selicData;
      const selicAnualizada = Math.pow(1 + latestValor / 100, 252) - 1;
      const selicEOP = selicEop[year] ?? 0;

      if (fatorFimAnoAnterior === 0 || fatorFimAnoAnterior === 1) {
        // Fallback if no prior year data
        result[year] = (HISTORICAL_SELIC_EOP[year - 1] + selicEOP) / 2;
      } else {
        const ratio = fatorAcum / fatorFimAnoAnterior;
        const remainingFactor = Math.pow(
          1 + (selicEOP + selicAnualizada) / 2,
          (252 - diasUteis) / 252
        );
        result[year] = ratio * remainingFactor - 1;
      }
    } else {
      // Future years: average of prev EOP and this EOP
      const prevEop =
        year === currentYear + 1
          ? selicEop[currentYear] ?? HISTORICAL_SELIC_EOP[year - 1] ?? 0
          : selicEop[year - 1] ?? 0;
      const thisEop = selicEop[year] ?? 0;
      result[year] = (prevEop + thisEop) / 2;
    }
  }
  return result;
}

function calcBrlEop(inputs: ProjectionInputs): Record<number, number> {
  const { focusData, currentYear, projectionYears } = inputs;
  const latestDate = focusData.latestDate;
  const result: Record<number, number> = {};

  let prevValue = HISTORICAL_BRL_EOP[currentYear - 1] ?? 0;

  for (const year of projectionYears) {
    // Câmbio is NOT divided by 100 — already in BRL
    const focusVal = focusMedian(focusData.cambio, latestDate, year);
    const value = focusVal === 0 ? prevValue : focusVal;
    result[year] = value;
    prevValue = value;
  }
  return result;
}

function calcBrlAvg(
  inputs: ProjectionInputs,
  brlEop: Record<number, number>
): Record<number, number> {
  const { ptaxData, currentYear, projectionYears } = inputs;
  const result: Record<number, number> = {};

  for (const year of projectionYears) {
    if (year === currentYear) {
      // Complex formula for current year
      const { entries, latestValor } = ptaxData;
      const yearEntries = entries.filter(e => e.year === year);
      const nDias = yearEntries.length;

      if (nDias === 0) {
        result[year] = latestValor;
      } else {
        const avgPtax = yearEntries.reduce((sum, e) => sum + e.valor, 0) / nDias;
        const cambioEOP = brlEop[year] ?? latestValor;
        result[year] =
          avgPtax * (nDias / 252) + ((latestValor + cambioEOP) / 2) * (1 - nDias / 252);
      }
    } else {
      // Future years: average of prev EOP and this EOP
      const prevEop =
        year === currentYear + 1
          ? brlEop[currentYear] ?? HISTORICAL_BRL_EOP[year - 1] ?? 0
          : brlEop[year - 1] ?? 0;
      const thisEop = brlEop[year] ?? 0;
      result[year] = (prevEop + thisEop) / 2;
    }
  }
  return result;
}

function calcPib(inputs: ProjectionInputs): Record<number, number> {
  const { focusData, currentYear, projectionYears } = inputs;
  const latestDate = focusData.latestDate;
  const result: Record<number, number> = {};

  let prevValue = HISTORICAL_PIB[currentYear - 1] ?? 0;

  for (const year of projectionYears) {
    const focusVal = focusMedian(focusData.pib, latestDate, year) / 100;
    const value = focusVal === 0 ? prevValue : focusVal;
    result[year] = value;
    prevValue = value;
  }
  return result;
}

// ─── Main calculation entry point ─────────────────────────────────────────────

export function calculateProjections(inputs: ProjectionInputs) {
  const selicEop = calcSelicEop(inputs);
  const selicAvg = calcSelicAvg(inputs, selicEop);
  const brlEop = calcBrlEop(inputs);
  const brlAvg = calcBrlAvg(inputs, brlEop);

  return {
    ipca: calcIpca(inputs),
    igpm: calcIgpm(inputs),
    selicEop,
    selicAvg,
    brlEop,
    brlAvg,
    pib: calcPib(inputs),
  };
}
