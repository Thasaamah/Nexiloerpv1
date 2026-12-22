import { CurrencyCode } from '../types/erp';

export const FX_RATES: Record<CurrencyCode, number> = {
  QAR: 1,
  USD: 0.2747,
  AED: 1.0089,
  EUR: 0.2535,
  SAR: 1.0302,
  OMR: 0.1058,
  INR: 23.08,
};

export function formatMoney(
  amount: number,
  currency: CurrencyCode = 'QAR',
  decimals = 2
): string {
  const converted = amount * FX_RATES[currency];
  const isNeg = converted < 0;
  const abs = Math.abs(converted);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${isNeg ? '-' : ''}${currency} ${formatted}`;
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
