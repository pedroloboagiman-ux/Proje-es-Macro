'use client';

import React from 'react';

interface CellData {
  value: number | null;
  isProjection: boolean;
  isCurrentYear: boolean;
}

interface TableSection {
  title: string;
  rows: TableRow[];
}

interface TableRow {
  label: string;
  sublabel?: string;
  format: 'percent' | 'decimal';
  cells: Record<number, CellData>;
  isSubRow?: boolean;
}

interface MacroProjectionsTableProps {
  sections: TableSection[];
  years: number[];
  currentYear: number;
  latestFocusDate: string;
  projectionStartYear: number;
}

function formatValue(value: number | null, format: 'percent' | 'decimal'): string {
  if (value === null || value === undefined) return '—';

  if (format === 'percent') {
    const pct = value * 100;
    const abs = Math.abs(pct);
    const formatted = abs.toFixed(2) + '%';
    return pct < 0 ? `(${formatted})` : formatted;
  } else {
    if (value < 0) {
      return `(${Math.abs(value).toFixed(2)})`;
    }
    return value.toFixed(2);
  }
}

function isNegative(value: number | null): boolean {
  return value !== null && value < 0;
}

export default function MacroProjectionsTable({
  sections,
  years,
  currentYear,
  latestFocusDate,
  projectionStartYear,
}: MacroProjectionsTableProps) {
  const historicalYears = years.filter(y => y < projectionStartYear);
  const projectionYears = years.filter(y => y >= projectionStartYear);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    // dateStr format: "YYYY-MM-DD"
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Table wrapper with horizontal scroll */}
      <div className="overflow-x-auto rounded-lg border border-gray-300 shadow-sm">
        <table className="border-collapse text-sm" style={{ minWidth: '1400px' }}>
          <thead>
            <tr>
              {/* Sticky label column header */}
              <th
                className="sticky left-0 z-20 border border-gray-300 px-3 py-2 text-left font-bold text-white"
                style={{
                  backgroundColor: '#002060',
                  minWidth: '180px',
                  width: '180px',
                }}
              >
                Macro
              </th>

              {/* Historical year headers */}
              {historicalYears.map(year => (
                <th
                  key={year}
                  className="border border-gray-300 px-2 py-2 text-center font-bold text-white"
                  style={{
                    backgroundColor: '#1F3864',
                    minWidth: '72px',
                    width: '72px',
                  }}
                >
                  {year}
                </th>
              ))}

              {/* 2025e header */}
              <th
                className="border border-gray-300 px-2 py-2 text-center font-bold text-white"
                style={{
                  backgroundColor: '#1F3864',
                  minWidth: '72px',
                  width: '72px',
                }}
              >
                2025e
              </th>

              {/* Projection year headers */}
              {projectionYears.map(year => (
                <th
                  key={year}
                  className="border border-gray-300 px-2 py-2 text-center font-bold text-white"
                  style={{
                    backgroundColor: year === currentYear ? '#002060' : '#002060',
                    minWidth: '72px',
                    width: '72px',
                  }}
                >
                  {year}e
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sections.map((section, sIdx) => (
              <React.Fragment key={sIdx}>
                {/* Section header row */}
                <tr>
                  <td
                    colSpan={years.length + 1}
                    className="sticky left-0 border border-gray-300 px-3 py-1 font-bold"
                    style={{
                      backgroundColor: '#D9D9D9',
                      color: '#000',
                      fontSize: '0.8rem',
                    }}
                  >
                    {section.title}
                  </td>
                </tr>

                {section.rows.map((row, rIdx) => (
                  <React.Fragment key={rIdx}>
                    {/* Label row */}
                    {!row.isSubRow && (
                      <tr>
                        <td
                          colSpan={years.length + 1}
                          className="sticky left-0 border-l border-r border-gray-300 px-3 py-0.5 font-semibold"
                          style={{
                            backgroundColor: '#F2F2F2',
                            color: '#000',
                            fontSize: '0.78rem',
                          }}
                        >
                          {row.label}
                        </td>
                      </tr>
                    )}

                    {/* Data row with sublabel */}
                    <tr>
                      <td
                        className="sticky left-0 z-10 border border-gray-300 px-3 py-1 text-left text-xs font-medium"
                        style={{
                          backgroundColor: '#F9F9F9',
                          color: '#333',
                          minWidth: '180px',
                        }}
                      >
                        {row.sublabel ?? row.label}
                      </td>

                      {/* Historical cells */}
                      {historicalYears.map(year => {
                        const cell = row.cells[year];
                        const val = cell?.value ?? null;
                        const neg = isNegative(val);
                        return (
                          <td
                            key={year}
                            className="border border-gray-200 px-2 py-1 text-right text-xs"
                            style={{
                              color: neg ? '#C00000' : '#000',
                              backgroundColor: '#FFFFFF',
                            }}
                          >
                            {formatValue(val, row.format)}
                          </td>
                        );
                      })}

                      {/* 2025e cell (hardcoded) */}
                      {(() => {
                        const cell = row.cells[2025];
                        const val = cell?.value ?? null;
                        const neg = isNegative(val);
                        return (
                          <td
                            key={2025}
                            className="border border-gray-200 px-2 py-1 text-right text-xs"
                            style={{
                              color: neg ? '#C00000' : '#000',
                              backgroundColor: '#FFFFFF',
                            }}
                          >
                            {formatValue(val, row.format)}
                          </td>
                        );
                      })()}

                      {/* Projection cells */}
                      {projectionYears.map(year => {
                        const cell = row.cells[year];
                        const val = cell?.value ?? null;
                        const neg = isNegative(val);
                        const isCurrent = year === currentYear;
                        return (
                          <td
                            key={year}
                            className="border border-gray-200 px-2 py-1 text-right text-xs font-medium"
                            style={{
                              color: neg ? '#990000' : '#0000FF',
                              backgroundColor: isCurrent ? '#FFFDE7' : '#FFF8E1',
                            }}
                          >
                            {formatValue(val, row.format)}
                          </td>
                        );
                      })}
                    </tr>
                  </React.Fragment>
                ))}

                {/* Spacer between sections */}
                {sIdx < sections.length - 1 && (
                  <tr>
                    <td
                      colSpan={years.length + 1}
                      style={{ height: '4px', backgroundColor: '#E8E8E8' }}
                    />
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="font-semibold text-gray-700">Fonte: Focus - BCB</span>
          <span>
            Última atualização:{' '}
            <span className="font-medium text-gray-800">{formatDate(latestFocusDate)}</span>
          </span>
          <a
            href="https://www.bcb.gov.br/publicacoes/focus"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline hover:text-blue-800"
          >
            Focus BCB
          </a>
          <a
            href="https://www3.bcb.gov.br/expectativas/publico/consulta/serieestatisticas"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline hover:text-blue-800"
          >
            Séries Estatísticas
          </a>
        </div>

        {/* Legend */}
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-gray-500">
          <span className="flex items-center gap-1">
            <span
              className="inline-block h-3 w-3 rounded-sm border border-gray-300"
              style={{ backgroundColor: '#FFFFFF' }}
            />
            Dados históricos
          </span>
          <span className="flex items-center gap-1">
            <span
              className="inline-block h-3 w-3 rounded-sm border border-gray-300"
              style={{ backgroundColor: '#FFFDE7' }}
            />
            <span style={{ color: '#0000FF' }}>Projeção (Focus)</span>
          </span>
          <span className="flex items-center gap-1">
            <span
              className="inline-block h-3 w-3 rounded-sm border border-gray-300"
              style={{ backgroundColor: '#FFF8E1' }}
            />
            <span style={{ color: '#0000FF' }}>Projeção futura (Focus)</span>
          </span>
        </div>
      </div>
    </div>
  );
}
