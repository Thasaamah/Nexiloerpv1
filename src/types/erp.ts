export type ModuleRoute =
  | 'home'
  | 'cashflow'
  | 'quotation'
  | 'inventory'
  | 'purchase'
  | 'masters'
  | 'projects'
  | 'reports'
  | 'administration';

export type CompanyId = 'everprint' | 'thasaamah';

export type CurrencyCode = 'QAR' | 'USD' | 'AED' | 'EUR' | 'SAR' | 'OMR' | 'INR';

export type CountryCode = 'ALL' | 'QA' | 'AE' | 'SA' | 'OM' | 'IN';

export type LanguageCode = 'en' | 'ar';

export type ThemeMode = 'light' | 'dark';

export interface CompanyInfo {
  id: CompanyId;
  name: string;
  shortCode: string;
  branches: string[];
  email: string;
  defaultOpeningCash: number;
}

export interface QuotationRow {
  id: string;
  department: string;
  docNo: string;
  docDate: string; // ISO or display date string
  docDateDisplay: string;
  project: string;
  enqNo: string;
  salesman: string;
  partyName: string;
  description: string;
  contactPerson: string;
  validity: string;
  createdBy: string;
  status: 'QUOTED' | 'CONFIRMED' | 'CANCELLED';
  cost: number;
  grandTotal: number;
  localGrandTotal: number;
  progressStatus: 'PENDING' | 'IN PROGRESS' | 'COMPLETED';
  remarks: string;
  companyId: CompanyId;
  branch: string;
}

export interface CalendarEvent {
  id: string;
  docNo: string;
  partyName: string;
  date: string; // YYYY-MM-DD
  label: string;
  category: 'overdue' | 'confirmed' | 'pending';
  amount: number;
  companyId: CompanyId;
  notes?: string;
}

export interface AgeingSlice {
  bucket: string;
  shortCode: string;
  percent: number;
  amount: number;
  color: string;
}

export interface DailyMetricPoint {
  date: string;
  value: number;
  branch: string;
}

export interface RankedBarItem {
  name: string;
  value: number;
  color: string;
}

export interface SalesmanPerformance {
  name: string;
  target: number;
  actual: number;
  quoted: number;
  orders: number;
  color: string;
}

export interface ProfitLossPoint {
  month: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
}

export type CashflowBucket = 'M1' | 'M2' | 'M3';
export type CashflowType = 'Inflow' | 'Outflow';
export type CashflowCategory = 'Payment Expected' | 'PDC Received' | 'PDC Issued' | 'EXPENSE';
export type RiskLevel = 'NORMAL' | 'HIGH' | 'CRITICAL';

export interface CashflowLineItem {
  id: string;
  code: string;
  item: string;
  category: CashflowCategory;
  type: CashflowType;
  expDate: string; // YYYY-MM-DD
  bucket: CashflowBucket;
  invAge: number;
  amount: number;
  risk: RiskLevel;
  included: boolean;
  companyId: CompanyId;
}

export interface ProductItem {
  sku: string;
  name: string;
  category: 'RAW MATERIALS' | 'Branding' | 'Fabrication' | 'Signage';
  unit: string;
  stockQty: number;
  reorderLevel: number;
  unitCost: number;
  sellingPrice: number;
  status: 'Low Stock' | 'Normal' | 'High Stock';
  warehouse: string;
}

export interface PurchaseOrderRow {
  poNo: string;
  date: string;
  supplier: string;
  category: string;
  itemsCount: number;
  totalAmount: number;
  status: 'APPROVED' | 'PENDING' | 'RECEIVED';
  expectedDate: string;
}

export interface ProjectRow {
  code: string;
  name: string;
  client: string;
  manager: string;
  budget: number;
  spent: number;
  completion: number;
  dueDate: string;
  status: 'On Track' | 'At Risk' | 'Completed';
}

export interface ActionItem {
  id: string;
  title: string;
  module: ModuleRoute;
  dueLabel: string;
  priority: 'High' | 'Medium' | 'Low';
  resolved: boolean;
}
