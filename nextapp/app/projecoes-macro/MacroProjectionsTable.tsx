"use client";

import React from "react";
import type { ProjectionData } from "@/types/macro";
import {
  HISTORICAL_YEARS,
  ESTIMATE_YEAR,
  CURRENT_YEAR,
  PROJECTION_YEARS,
  IPCA_HISTORICAL,
  IGPM_HISTORICAL,
  SELIC_EOP_HISTORICAL,
  SELIC_AVG_HISTORICAL,
  BRL_EOP_HISTORICAL,
  BRL_AVG_HISTORICAL,
  PIB_HISTORICAL,
  formatValue,
} from "@/lib/macro-data";

interface Props {
  projections: ProjectionData;
  latestFocusDate: string;
}

const DISPLAY_YEARS: number[] = [
  ...HISTORICAL_YEARS,
  ESTIMATE_YEAR,
  ...PROJECTION_YEARS,
];

type Section = {
  sectionLabel: string;
  rows: RowDef[];
};

type RowDef = {
  label: string;
  sublabel?: string;
  format: "percent" | "decimal";
  getHistorical: (yr: number) => number | undefined;
  getProjection: (proj: ProjectionData, yr: number) => number | undefined;
  isEstimate?: boolean; // 2025 row
};

const SECTIONS: Section[] = [
  {
    sectionLabel: "Inflação",
    rows: [
      {
        label: "IPCA - EoP",
        sublabel: "Y/Y",
        format: "percent",
        getHistorical: (yr) => IPCA_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.ipca[yr],
      },
      {
        label: "IGPM - EoP",
        sublabel: "Y/Y",
        format: "percent",
        getHistorical: (yr) => IGPM_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.igpm[yr],
      },
    ],
  },
  {
    sectionLabel: "Taxa de Juros",
    rows: [
      {
        label: "Taxa Selic - EOP",
        format: "percent",
        getHistorical: (yr) => SELIC_EOP_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.selicEop[yr],
      },
      {
        label: "Taxa Selic - Average",
        format: "percent",
        getHistorical: (yr) => SELIC_AVG_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.selicAvg[yr],
      },
    ],
  },
  {
    sectionLabel: "Câmbio",
    rows: [
      {
        label: "BRL/USD - EOP",
        format: "decimal",
        getHistorical: (yr) => BRL_EOP_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.brlEop[yr],
      },
      {
        label: "BRL/USD - Average",
        format: "decimal",
        getHistorical: (yr) => BRL_AVG_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.brlAvg[yr],
      },
    ],
  },
  {
    sectionLabel: "PIB",
    rows: [
      {
        label: "PIB Y/Y",
        format: "percent",
        getHistorical: (yr) => PIB_HISTORICAL[yr],
        getProjection: (proj, yr) => proj.gdp[yr],
      },
    ],
  },
];

const PROJ_YEARS_SET = new Set(PROJECTION_YEARS as unknown as number[]);

function YearHeader({ yr }: { yr: number }) {
  const isCurrentYear = yr === CURRENT_YEAR;
  const isEstimate = yr === ESTIMATE_YEAR;
  const isProjection = PROJ_YEARS_SET.has(yr);

  const label =
    isEstimate || isProjection ? `${yr}e` : String(yr);

  return (
    <th
      className={`
        min-w-[72px] px-2 py-2 text-center text-xs font-bold border-r border-white/20 whitespace-nowrap
        ${isCurrentYear ? "bg-[#003399] ring-2 ring-yellow-400 ring-inset" : ""}
        ${isEstimate ? "bg-[#002060]" : ""}
        ${isProjection && !isCurrentYear ? "bg-[#001540]" : ""}
        ${!isProjection && !isEstimate ? "bg-[#003073]" : ""}
      `}
    >
      <span className="text-white">{label}</span>
    </th>
  );
}

function DataCell({
  value,
  format,
  isProjection,
  isCurrentYear,
}: {
  value: number | undefined;
  format: "percent" | "decimal";
  isProjection: boolean;
  isCurrentYear: boolean;
}) {
  const formatted = formatValue(value, format);
  const isNeg = formatted.startsWith("(");

  return (
    <td
      className={`
        px-2 py-1.5 text-right text-xs border-r border-gray-200 tabular-nums whitespace-nowrap
        ${isProjection ? "bg-[#fffde7]" : "bg-white"}
        ${isCurrentYear ? "ring-1 ring-inset ring-yellow-400" : ""}
        ${isNeg ? (isProjection ? "text-red-600" : "text-red-700") : ""}
        ${!isNeg && isProjection ? "text-[#0000cc]" : ""}
        ${!isNeg && !isProjection ? "text-gray-900" : ""}
      `}
    >
      {formatted}
    </td>
  );
}

export default function MacroProjectionsTable({
  projections,
  latestFocusDate,
}: Props) {
  const formattedDate = latestFocusDate
    ? new Date(latestFocusDate + "T12:00:00").toLocaleDateString("pt-BR")
    : "—";

  return (
    <div className="w-full font-sans">
      {/* Title */}
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-900">
          Projeções Macroeconômicas — Brasil
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Real Investor Asset Management
        </p>
      </div>

      {/* Table wrapper with horizontal scroll */}
      <div className="overflow-x-auto rounded-lg border border-gray-300 shadow-sm">
        <table className="border-collapse text-xs" style={{ minWidth: "100%" }}>
          <thead>
            <tr>
              {/* Sticky label column header */}
              <th
                className="sticky left-0 z-20 min-w-[170px] px-3 py-2 text-left text-xs font-bold text-white bg-[#002060] border-r border-white/30"
                rowSpan={1}
              >
                Macro
              </th>
              {DISPLAY_YEARS.map((yr) => (
                <YearHeader key={yr} yr={yr} />
              ))}
            </tr>
          </thead>

          <tbody>
            {SECTIONS.map((section, si) => (
              <React.Fragment key={section.sectionLabel}>
                {/* Section header row */}
                <tr>
                  <td
                    colSpan={DISPLAY_YEARS.length + 1}
                    className="sticky left-0 px-3 py-1.5 text-xs font-bold text-gray-700 bg-[#e8eaf0] border-t-2 border-b border-gray-400"
                  >
                    {section.sectionLabel}
                  </td>
                </tr>

                {/* Data rows */}
                {section.rows.map((row, ri) => (
                  <tr
                    key={`${si}-${ri}`}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    {/* Sticky label cell */}
                    <td className="sticky left-0 z-10 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 border-r border-gray-300 whitespace-nowrap shadow-sm">
                      <div>{row.label}</div>
                      {row.sublabel && (
                        <div className="text-[10px] text-gray-400 font-normal">
                          {row.sublabel}
                        </div>
                      )}
                    </td>

                    {/* Year data cells */}
                    {DISPLAY_YEARS.map((yr) => {
                      const isProj = PROJ_YEARS_SET.has(yr);
                      const isCurr = yr === CURRENT_YEAR;
                      const isEstimateYr = yr === ESTIMATE_YEAR;
                      const value = isProj
                        ? row.getProjection(projections, yr)
                        : row.getHistorical(yr);

                      return (
                        <DataCell
                          key={yr}
                          value={value}
                          format={row.format}
                          isProjection={isProj || isEstimateYr}
                          isCurrentYear={isCurr}
                        />
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-4 flex flex-col gap-1 text-xs text-gray-500">
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <span>
            <span className="font-semibold text-gray-600">Fonte:</span> Focus —
            BCB
          </span>
          <span>
            <span className="font-semibold text-gray-600">
              Última atualização:
            </span>{" "}
            {formattedDate}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-0.5">
          <a
            href="https://www.bcb.gov.br/publicacoes/focus"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Focus — Relatório de Mercado
          </a>
          <a
            href="https://www3.bcb.gov.br/expectativas/publico/consulta/serieestatisticas"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Séries Estatísticas — BCB
          </a>
        </div>
        <div className="mt-2 flex gap-4 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-3 bg-[#fffde7] border border-[#0000cc] rounded-sm" />
            Projeção (Focus BCB)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-3 bg-white border border-gray-300 rounded-sm" />
            Dado histórico
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-3 bg-[#fffde7] border-2 border-yellow-400 rounded-sm" />
            Ano corrente ({CURRENT_YEAR})
          </span>
        </div>
      </div>
    </div>
  );
}
