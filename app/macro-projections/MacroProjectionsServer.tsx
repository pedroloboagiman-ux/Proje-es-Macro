import type { FocusData, PtaxData, SelicDiariaData } from '@/types/macro';
import {
  HISTORICAL_YEARS,
  HISTORICAL_IPCA,
  HISTORICAL_IGPM,
  HISTORICAL_SELIC_EOP,
  HISTORICAL_SELIC_AVG,
  HISTORICAL_BRL_EOP,
  HISTORICAL_BRL_AVG,
  HISTORICAL_PIB,
  calculateProjections,
} from '@/lib/macro-calculations';
import MacroProjectionsTable from './MacroProjectionsTable';

const BCB_BASE = 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata';
const BCB_PTAX_BASE = 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata';
const SGS_BASE = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados';

async function fetchFocusData(): Promise<FocusData> {
  async function fetchIndicator(indicador: string) {
    const encoded = encodeURIComponent(indicador);
    const url =
      `${BCB_BASE}/ExpectativasMercadoAnuais` +
      `?%24filter=Indicador%20eq%20'${encoded}'` +
      `&%24orderby=Data%20desc&%24top=200&%24format=json`;
    try {
      const res = await fetch(url, { next: { revalidate: 3600 } });
      if (!res.ok) return [];
      const data = await res.json();
      return data.value ?? [];
    } catch {
      return [];
    }
  }

  const [ipca, igpm, selic, cambio, pib] = await Promise.all([
    fetchIndicator('IPCA'),
    fetchIndicator('IGP-M'),
    fetchIndicator('Selic'),
    fetchIndicator('Câmbio'),
    fetchIndicator('PIB Total'),
  ]);

  const allDates = [...ipca, ...igpm, ...selic, ...cambio, ...pib].map(
    (e: { Data: string }) => e.Data
  );
  const latestDate = allDates.length > 0 ? allDates.sort().reverse()[0] : '';

  return { latestDate, ipca, igpm, selic, cambio, pib };
}

async function fetchPtaxData(currentYear: number): Promise<PtaxData> {
  try {
    const url =
      `${BCB_PTAX_BASE}/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)` +
      `?@dataInicial='01-01-${currentYear}'&@dataFinalCotacao='12-31-${currentYear}'` +
      `&$format=json&$top=300`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`PTAX ${res.status}`);
    const data = await res.json();
    const rawEntries = data.value ?? [];

    const entries = rawEntries
      .map((e: { cotacaoVenda: number; dataHoraCotacao: string }) => {
        const dateStr = e.dataHoraCotacao.split(' ')[0];
        const year = parseInt(dateStr.substring(0, 4));
        return { date: dateStr, year, valor: e.cotacaoVenda };
      })
      .sort((a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date));

    const latestValor = entries.length > 0 ? entries[entries.length - 1].valor : 0;
    return { entries, latestValor };
  } catch {
    return { entries: [], latestValor: 0 };
  }
}

async function fetchSelicDiariaData(currentYear: number): Promise<SelicDiariaData> {
  const prevYear = currentYear - 1;
  try {
    const url = `${SGS_BASE}?formato=json&dataInicial=01/01/${prevYear}&dataFinal=31/12/${currentYear}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`SELIC ${res.status}`);
    const rawData: Array<{ data: string; valor: string }> = await res.json();

    function parseBrDate(s: string) {
      const [d, m, y] = s.split('/').map(Number);
      return { year: y, month: m, day: d };
    }
    function toIso(s: string) {
      const { year, month, day } = parseBrDate(s);
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    const sorted = rawData.sort((a, b) => toIso(a.data).localeCompare(toIso(b.data)));
    const allEntries = sorted.map(e => ({
      data: toIso(e.data),
      year: parseBrDate(e.data).year,
      valor: parseFloat(e.valor),
    }));

    const prevYearEntries = allEntries.filter(e => e.year === prevYear);
    let fatorFimAnoAnterior = 1;
    for (const e of prevYearEntries) {
      fatorFimAnoAnterior *= 1 + e.valor / 100;
    }

    const currentYearEntries = allEntries.filter(e => e.year === currentYear);
    let fatorAcum = fatorFimAnoAnterior;
    for (const e of currentYearEntries) {
      fatorAcum *= 1 + e.valor / 100;
    }

    const latestValor =
      currentYearEntries.length > 0
        ? currentYearEntries[currentYearEntries.length - 1].valor
        : prevYearEntries.length > 0
        ? prevYearEntries[prevYearEntries.length - 1].valor
        : 0;

    return {
      entries: allEntries,
      latestValor,
      fatorAcum,
      fatorFimAnoAnterior,
      diasUteis: currentYearEntries.length,
    };
  } catch {
    return {
      entries: [],
      latestValor: 0,
      fatorAcum: 1,
      fatorFimAnoAnterior: 1,
      diasUteis: 0,
    };
  }
}

export default async function MacroProjectionsServer() {
  const currentYear = 2026; // Always 2026 as per spec

  // Years shown in the table header (historical + projections)
  const projectionYears = [2026, 2027, 2028, 2029, 2030, 2031];
  const allYears = [...HISTORICAL_YEARS, ...projectionYears];

  // Fetch all data in parallel
  const [focusData, ptaxData, selicData] = await Promise.all([
    fetchFocusData(),
    fetchPtaxData(currentYear),
    fetchSelicDiariaData(currentYear),
  ]);

  // Calculate all projections
  const projections = calculateProjections({
    focusData,
    ptaxData,
    selicData,
    currentYear,
    projectionYears,
  });

  // Build cell maps for each row
  function buildCells(
    historical: Record<number, number>,
    proj: Record<number, number>
  ): Record<number, { value: number | null; isProjection: boolean; isCurrentYear: boolean }> {
    const cells: Record<
      number,
      { value: number | null; isProjection: boolean; isCurrentYear: boolean }
    > = {};

    for (const year of HISTORICAL_YEARS) {
      cells[year] = {
        value: historical[year] ?? null,
        isProjection: false,
        isCurrentYear: false,
      };
    }
    // 2025e (hardcoded)
    cells[2025] = {
      value: historical[2025] ?? null,
      isProjection: false,
      isCurrentYear: false,
    };
    for (const year of projectionYears) {
      cells[year] = {
        value: proj[year] ?? null,
        isProjection: true,
        isCurrentYear: year === currentYear,
      };
    }
    return cells;
  }

  const sections = [
    {
      title: 'Inflação',
      rows: [
        {
          label: 'IPCA - EoP',
          sublabel: 'Y/Y',
          format: 'percent' as const,
          cells: buildCells(HISTORICAL_IPCA, projections.ipca),
        },
        {
          label: 'IGPM - EoP',
          sublabel: 'Y/Y',
          format: 'percent' as const,
          cells: buildCells(HISTORICAL_IGPM, projections.igpm),
        },
      ],
    },
    {
      title: 'Taxa de Juros',
      rows: [
        {
          label: 'Taxa Selic - EOP',
          format: 'percent' as const,
          cells: buildCells(HISTORICAL_SELIC_EOP, projections.selicEop),
          isSubRow: true,
        },
        {
          label: 'Taxa Selic - Average',
          format: 'percent' as const,
          cells: buildCells(HISTORICAL_SELIC_AVG, projections.selicAvg),
          isSubRow: true,
        },
      ],
    },
    {
      title: 'Câmbio',
      rows: [
        {
          label: 'BRL/USD - EOP',
          format: 'decimal' as const,
          cells: buildCells(HISTORICAL_BRL_EOP, projections.brlEop),
          isSubRow: true,
        },
        {
          label: 'BRL/USD - Average',
          format: 'decimal' as const,
          cells: buildCells(HISTORICAL_BRL_AVG, projections.brlAvg),
          isSubRow: true,
        },
      ],
    },
    {
      title: 'PIB',
      rows: [
        {
          label: 'PIB Y/Y',
          format: 'percent' as const,
          cells: buildCells(HISTORICAL_PIB, projections.pib),
          isSubRow: true,
        },
      ],
    },
  ];

  return (
    <MacroProjectionsTable
      sections={sections}
      years={allYears}
      currentYear={currentYear}
      latestFocusDate={focusData.latestDate}
      projectionStartYear={currentYear}
    />
  );
}
