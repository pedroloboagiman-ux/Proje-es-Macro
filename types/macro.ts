export interface FocusEntry {
  Indicador: string;
  Data: string;
  DataReferencia: string;
  Media: number;
  Mediana: number;
  DesvioPadrao: number;
  Minimo: number;
  Maximo: number;
  numeroRespondentes: number;
  baseCalculo: number;
}

export interface FocusResponse {
  value: FocusEntry[];
}

export interface PtaxEntry {
  cotacaoCompra: number;
  cotacaoVenda: number;
  dataHoraCotacao: string;
}

export interface PtaxResponse {
  value: PtaxEntry[];
}

export interface SelicDiariaEntry {
  data: string;
  valor: string;
}

export interface FocusData {
  latestDate: string;
  ipca: FocusEntry[];
  igpm: FocusEntry[];
  selic: FocusEntry[];
  cambio: FocusEntry[];
  pib: FocusEntry[];
}

export interface PtaxData {
  entries: Array<{ date: string; year: number; valor: number }>;
  latestValor: number;
}

export interface SelicDiariaData {
  entries: Array<{ data: string; year: number; valor: number }>;
  latestValor: number;
  fatorAcum: number;
  fatorFimAnoAnterior: number;
  diasUteis: number;
}

export interface MacroRow {
  section: 'inflation' | 'rates' | 'fx' | 'gdp';
  sectionHeader?: string;
  label: string;
  sublabel?: string;
  format: 'percent' | 'decimal';
  historical: Record<number, number>;
  projections: Record<number, number>;
}

export interface MacroProjectionsData {
  rows: MacroRow[];
  latestFocusDate: string;
  currentYear: number;
}
