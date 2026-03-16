export interface MacroRow {
  section: "inflation" | "rates" | "fx" | "gdp";
  sectionHeader?: string;
  label: string;
  sublabel?: string;
  format: "percent" | "decimal";
  historical: Record<number, number>;
  projections: Record<number, number>;
}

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

export interface PTAXEntry {
  cotacaoCompra: number;
  cotacaoVenda: number;
  dataHoraCotacao: string;
}

export interface PTAXResponse {
  value: PTAXEntry[];
}

export interface SelicDiariaEntry {
  data: string;
  valor: string;
}

export interface MacroData {
  focusData: Record<string, FocusEntry[]>;
  ptaxData: PTAXEntry[];
  selicData: SelicDiariaEntry[];
  latestFocusDate: string;
}

export interface ProjectionData {
  ipca: Record<number, number>;
  igpm: Record<number, number>;
  selicEop: Record<number, number>;
  selicAvg: Record<number, number>;
  brlEop: Record<number, number>;
  brlAvg: Record<number, number>;
  gdp: Record<number, number>;
}
