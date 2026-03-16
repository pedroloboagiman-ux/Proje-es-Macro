import { NextResponse } from "next/server";
import type { FocusResponse } from "@/types/macro";

const BCB_BASE =
  "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata";

const INDICATORS = ["IPCA", "IGP-M", "Selic", "Câmbio", "PIB Total"];

async function fetchIndicator(indicator: string): Promise<FocusResponse> {
  const encodedIndicator = encodeURIComponent(indicator);
  const url = `${BCB_BASE}/ExpectativasMercadoAnuais?$filter=Indicador%20eq%20'${encodedIndicator}'&$orderby=Data%20desc&$top=200&$format=json`;

  const res = await fetch(url, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch Focus data for ${indicator}: ${res.status}`
    );
  }

  return res.json();
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      INDICATORS.map((ind) => fetchIndicator(ind))
    );

    const focusData: Record<string, { value: unknown[] }> = {};

    results.forEach((result, idx) => {
      const indicator = INDICATORS[idx];
      if (result.status === "fulfilled") {
        focusData[indicator] = result.value;
      } else {
        console.error(`Error fetching ${indicator}:`, result.reason);
        focusData[indicator] = { value: [] };
      }
    });

    return NextResponse.json(focusData, {
      headers: {
        "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("Focus API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch Focus data" },
      { status: 500 }
    );
  }
}
