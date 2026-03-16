import { NextResponse } from 'next/server';
import type { FocusResponse, FocusEntry } from '@/types/macro';

const BCB_BASE = 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata';

async function fetchIndicator(indicador: string): Promise<FocusEntry[]> {
  const encodedIndicador = encodeURIComponent(indicador);
  const url = `${BCB_BASE}/ExpectativasMercadoAnuais?%24filter=Indicador%20eq%20'${encodedIndicador}'&%24orderby=Data%20desc&%24top=200&%24format=json`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${indicador}: ${res.status}`);
  }
  const data: FocusResponse = await res.json();
  return data.value || [];
}

export async function GET() {
  try {
    const [ipca, igpm, selic, cambio, pib] = await Promise.all([
      fetchIndicator('IPCA'),
      fetchIndicator('IGP-M'),
      fetchIndicator('Selic'),
      fetchIndicator('Câmbio'),
      fetchIndicator('PIB Total'),
    ]);

    // Get the latest date across all indicators
    const allDates = [...ipca, ...igpm, ...selic, ...cambio, ...pib].map(e => e.Data);
    const latestDate = allDates.length > 0 ? allDates.sort().reverse()[0] : '';

    return NextResponse.json({
      latestDate,
      ipca,
      igpm,
      selic,
      cambio,
      pib,
    });
  } catch (error) {
    console.error('Error fetching Focus data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Focus data' },
      { status: 500 }
    );
  }
}
