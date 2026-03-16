import { NextResponse } from "next/server";

const BCB_PTAX_BASE =
  "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata";

export async function GET() {
  const year = new Date().getFullYear();
  const url =
    `${BCB_PTAX_BASE}/CotacaoDolarPeriodo` +
    `(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)` +
    `?@dataInicial='01-01-${year}'` +
    `&@dataFinalCotacao='12-31-${year}'` +
    `&$format=json`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`PTAX fetch failed: ${res.status}`);
    }

    const data = await res.json();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("PTAX API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch PTAX data" },
      { status: 500 }
    );
  }
}
