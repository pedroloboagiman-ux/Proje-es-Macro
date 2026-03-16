import { NextResponse } from "next/server";

export async function GET() {
  const year = new Date().getFullYear();
  // Fetch current year AND previous year to get the year-end factor for prev year
  const prevYear = year - 1;

  const fetchYear = async (y: number) => {
    const url =
      `https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados` +
      `?formato=json&dataInicial=01/01/${y}&dataFinal=31/12/${y}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`SELIC fetch failed for ${y}: ${res.status}`);
    return res.json();
  };

  try {
    const [currentYearData, prevYearData] = await Promise.all([
      fetchYear(year),
      fetchYear(prevYear),
    ]);

    return NextResponse.json(
      { currentYear: currentYearData, prevYear: prevYearData },
      {
        headers: {
          "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    console.error("SELIC diária API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch SELIC data" },
      { status: 500 }
    );
  }
}
