import { Suspense } from 'react';
import MacroProjectionsServer from './MacroProjectionsServer';

function LoadingSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 h-8 w-64 rounded bg-gray-200" />
      <div className="space-y-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex gap-2">
            <div className="h-7 w-44 rounded bg-gray-200" />
            {Array.from({ length: 22 }).map((_, j) => (
              <div key={j} className="h-7 w-16 rounded bg-gray-100" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MacroProjectionsPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-screen-2xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 rounded-full" style={{ backgroundColor: '#002060' }} />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Projeções Macroeconômicas
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                Real Investor Asset Management · Brasil
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <Suspense fallback={<LoadingSkeleton />}>
          <MacroProjectionsServer />
        </Suspense>
      </div>
    </main>
  );
}
