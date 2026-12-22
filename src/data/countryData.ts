import { CountryCode, CurrencyCode, LanguageCode } from '../types/erp';

export interface CountryProfile {
  code: CountryCode;
  name: string;
  flag: string;
  currency: CurrencyCode;
  taxLabel: string;
  taxRate: number; // decimal e.g. 0.05 = 5%
  shareFactor: number; // portion relative to consolidated entity
  branches: string[];
  regionLabel: string;
}

export const COUNTRIES: CountryProfile[] = [
  {
    code: 'ALL',
    name: 'All Countries',
    flag: '🌍',
    currency: 'QAR',
    taxLabel: 'Multi-Tax',
    taxRate: 0.05,
    shareFactor: 1,
    branches: ['D-RING', 'Dubai HQ', 'Riyadh', 'Muscat', 'Kochi'],
    regionLabel: 'Consolidated GCC & India',
  },
  {
    code: 'QA',
    name: 'Qatar',
    flag: '🇶🇦',
    currency: 'QAR',
    taxLabel: 'No VAT (0%)',
    taxRate: 0,
    shareFactor: 0.48,
    branches: ['D-RING', 'SALWA ROAD', 'INDUSTRIAL AREA'],
    regionLabel: 'Doha Operations',
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    taxLabel: 'VAT (5%)',
    taxRate: 0.05,
    shareFactor: 0.22,
    branches: ['Dubai HQ', 'Abu Dhabi'],
    regionLabel: 'UAE Operations',
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    currency: 'SAR',
    taxLabel: 'VAT (15%)',
    taxRate: 0.15,
    shareFactor: 0.14,
    branches: ['Riyadh', 'Jeddah'],
    regionLabel: 'KSA Operations',
  },
  {
    code: 'OM',
    name: 'Oman',
    flag: '🇴🇲',
    currency: 'OMR',
    taxLabel: 'VAT (5%)',
    taxRate: 0.05,
    shareFactor: 0.07,
    branches: ['Muscat'],
    regionLabel: 'Oman Operations',
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    taxLabel: 'GST (18%)',
    taxRate: 0.18,
    shareFactor: 0.09,
    branches: ['Kochi', 'Bengaluru'],
    regionLabel: 'India Operations',
  },
];

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; short: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
];

export const I18N: Record<
  LanguageCode,
  {
    home: string;
    masters: string;
    accounting: string;
    sales: string;
    purchase: string;
    inventory: string;
    projects: string;
    reports: string;
    administration: string;
    dashboardTitle: string;
    countryReportBtn: string;
    searchMenu: string;
    themeLabel: string;
    languageLabel: string;
    light: string;
    dark: string;
    cashflowCta: string;
    filters: string;
    hideFilters: string;
    refresh: string;
  }
> = {
  en: {
    home: 'Home',
    masters: 'Masters',
    accounting: 'Accounting & Finance',
    sales: 'Sales',
    purchase: 'Purchase',
    inventory: 'Inventory',
    projects: 'Project Management',
    reports: 'Reports',
    administration: 'Administration',
    dashboardTitle: 'Executive Operations Dashboard',
    countryReportBtn: 'Country Report',
    searchMenu: 'Search menu...',
    themeLabel: 'Theme',
    languageLabel: 'Language',
    light: 'Light',
    dark: 'Dark',
    cashflowCta: 'Cashflow 3M',
    filters: 'Filters',
    hideFilters: 'Hide Filters',
    refresh: 'Refresh',
  },
  ar: {
    home: 'الرئيسية',
    masters: 'البيانات الأساسية',
    accounting: 'المحاسبة والمالية',
    sales: 'المبيعات',
    purchase: 'المشتريات',
    inventory: 'المخزون',
    projects: 'إدارة المشاريع',
    reports: 'التقارير',
    administration: 'الإدارة',
    dashboardTitle: 'لوحة العمليات التنفيذية',
    countryReportBtn: 'تقرير الدولة',
    searchMenu: 'ابحث في القائمة...',
    themeLabel: 'المظهر',
    languageLabel: 'اللغة',
    light: 'فاتح',
    dark: 'داكن',
    cashflowCta: 'التدفق النقدي',
    filters: 'الفلاتر',
    hideFilters: 'إخفاء الفلاتر',
    refresh: 'تحديث',
  },
};
