import { calculateProjections } from "@/lib/macro-data";
import MacroProjectionsTable from "./MacroProjectionsTable";
import type { FocusEntry, PTAXEntry, SelicDiariaEntry } from "@/types/macro";

// Revalidate every hour
export const revalidate = 3600;

const BCB_BASE =
  "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata";
const BCB_PTAX_BASE =
  "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata";
const BCB_SGS_BASE = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados";

const FOCUS_INDICATORS = ["IPCA", "IGP-M", "Selic", "Câmbio", "PIB Total"];

async function fetchFocusIndicator(
  indicator: string
): Promise<FocusEntry[]> {
  const enc = encodeURIComponent(indicator);
  const url = `${BCB_BASE}/ExpectativasMercadoAnuais?$filter=Indicador%20eq%20'${enc}'&$orderby=Data%20desc&$top=200&$format=json`;
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.value ?? [];
  } catch {
    return [];
  }
}

async function fetchPtax(): Promise<PTAXEntry[]> {
  const year = new Date().getFullYear();
  const url =
    `${BCB_PTAX_BASE}/CotacaoDolarPeriodo` +
    `(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)` +
    `?@dataInicial='01-01-${year}'` +
    `&@dataFinalCotacao='12-31-${year}'` +
    `&$format=json`;
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.value ?? [];
  } catch {
    return [];
  }
}

async function fetchSelicDiaria(year: number): Promise<SelicDiariaEntry[]> {
  const url = `${BCB_SGS_BASE}?formato=json&dataInicial=01/01/${year}&dataFinal=31/12/${year}`;
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function ProjecoesMacroPage() {
  const currentYear = new Date().getFullYear();
  const prevYear = currentYear - 1;

  // Fetch all data in parallel
  const [focusResults, ptaxData, selicCurrentYear, selicPrevYear] =
    await Promise.all([
      Promise.all(FOCUS_INDICATORS.map(fetchFocusIndicator)),
      fetchPtax(),
      fetchSelicDiaria(currentYear),
      fetchSelicDiaria(prevYear),
    ]);

  // Build focusData map
  const focusData: Record<string, FocusEntry[]> = {};
  FOCUS_INDICATORS.forEach((ind, i) => {
    focusData[ind] = focusResults[i];
  });

  const { projections, latestFocusDate } = calculateProjections(
    focusData,
    ptaxData,
    selicCurrentYear,
    selicPrevYear
  );

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        <MacroProjectionsTable
          projections={projections}
          latestFocusDate={latestFocusDate}
        />
      </div>
    </main>
  );
}
