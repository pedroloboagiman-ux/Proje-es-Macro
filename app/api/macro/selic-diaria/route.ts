import { NextResponse } from 'next/server';

const SGS_BASE = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados';

interface SelicRawEntry {
  data: string; // "02/01/2025"
  valor: string;
}

function parseBrDate(dateStr: string): { year: number; month: number; day: number } {
  const [day, month, year] = dateStr.split('/').map(Number);
  return { year, month, day };
}

function isoDate(entry: SelicRawEntry): string {
  const { year, month, day } = parseBrDate(entry.data);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const currentYear = new Date().getFullYear();
    const prevYear = currentYear - 1;

    // Fetch two years of data: previous year end + current year
    const url = `${SGS_BASE}?formato=json&dataInicial=01/01/${prevYear}&dataFinal=31/12/${currentYear}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });

    if (!res.ok) {
      throw new Error(`SELIC diária fetch failed: ${res.status}`);
    }
    const rawData: SelicRawEntry[] = await res.json();

    // Sort ascending
    const sorted = rawData.sort((a, b) => isoDate(a).localeCompare(isoDate(b)));

    const allEntries = sorted.map(e => ({
      data: isoDate(e),
      year: parseBrDate(e.data).year,
      valor: parseFloat(e.valor),
    }));

    // Calculate accumulated factor to end of previous year (last entry of prevYear)
    const prevYearEntries = allEntries.filter(e => e.year === prevYear);
    let fatorFimAnoAnterior = 1;
    for (const e of prevYearEntries) {
      fatorFimAnoAnterior *= 1 + e.valor / 100;
    }

    // Calculate accumulated factor from start (base 1) including all historical data
    // fatorAcum2026 = total accumulated including current year entries
    const currentYearEntries = allEntries.filter(e => e.year === currentYear);
    let fatorAcumTotal = fatorFimAnoAnterior;
    for (const e of currentYearEntries) {
      fatorAcumTotal *= 1 + e.valor / 100;
    }

    const latestValor =
      currentYearEntries.length > 0
        ? currentYearEntries[currentYearEntries.length - 1].valor
        : prevYearEntries.length > 0
        ? prevYearEntries[prevYearEntries.length - 1].valor
        : 0;

    const diasUteis = currentYearEntries.length;

    return NextResponse.json({
      entries: allEntries,
      latestValor,
      fatorAcum: fatorAcumTotal,
      fatorFimAnoAnterior,
      diasUteis,
    });
  } catch (error) {
    console.error('Error fetching SELIC diária:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch SELIC diária',
        entries: [],
        latestValor: 0,
        fatorAcum: 1,
        fatorFimAnoAnterior: 1,
        diasUteis: 0,
      },
      { status: 500 }
    );
  }
}
