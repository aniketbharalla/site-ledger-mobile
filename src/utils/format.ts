/**
 * Compact INR format: ₹42.00 Cr, ₹1.50 L, ₹450k, ₹999
 */
export function fmtINR(n: number): string {
  if (n === undefined || n === null || isNaN(n)) return '₹0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';

  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${(abs / 1_000).toFixed(1)}k`;
  }
  return `${sign}₹${abs.toFixed(0)}`;
}

/**
 * Full Indian format: ₹1,23,45,678
 */
export function fmtINRFull(n: number): string {
  if (n === undefined || n === null || isNaN(n)) return '₹0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const str = Math.round(abs).toString();

  if (str.length <= 3) return `${sign}₹${str}`;

  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const formatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}₹${formatted},${lastThree}`;
}

export function fmtDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtPercent(n: number): string {
  if (isNaN(n)) return '0%';
  return `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
}
