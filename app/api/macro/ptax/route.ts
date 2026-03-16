import { NextResponse } from 'next/server';

const BCB_PTAX_BASE = 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata';

interface PtaxRawEntry {
  cotacaoCompra: number;
  cotacaoVenda: number;
  dataHoraCotacao: string;
}

export async function GET() {
  try {
    const currentYear = new Date().getFullYear();
    const url =
      `${BCB_PTAX_BASE}/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)` +
      `?@dataInicial='01-01-${currentYear}'&@dataFinalCotacao='12-31-${currentYear}'&$format=json&$top=300`;

    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      throw new Error(`PTAX fetch failed: ${res.status}`);
    }
    const data = await res.json();
    const rawEntries: PtaxRawEntry[] = data.value || [];

    // Parse and sort by date ascending
    const entries = rawEntries
      .map(e => {
        const dateStr = e.dataHoraCotacao.split(' ')[0]; // "2026-01-02"
        const year = parseInt(dateStr.substring(0, 4));
        return {
          date: dateStr,
          year,
          valor: e.cotacaoVenda,
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));

    const latestValor = entries.length > 0 ? entries[entries.length - 1].valor : 0;

    return NextResponse.json({ entries, latestValor });
  } catch (error) {
    console.error('Error fetching PTAX data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch PTAX data', entries: [], latestValor: 0 },
      { status: 500 }
    );
  }
}
