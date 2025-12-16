/**
 * Format number with thousand separators and decimal places
 */
export function formatNumber(value: number | string, decimals: number = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(num)) return '';
  
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format currency with symbol and thousand separators
 */
export function formatCurrency(value: number | string, currency: string = 'USD'): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(num)) return '';
  
  // List of non-standard currency codes (cryptocurrencies, etc.)
  const nonStandardCurrencies = ['USDT', 'BTC', 'ETH', 'USDC'];
  
  // Check if currency is non-standard
  if (nonStandardCurrencies.includes(currency)) {
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${currency} ${formatted}`;
  }
  
  // Try to format with standard currency code
  try {
    return num.toLocaleString('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } catch (error) {
    // Fallback for unrecognized currency codes
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${currency} ${formatted}`;
  }
}

/**
 * Format weight in grams with 3 decimal places
 */
export function formatWeight(value: number | string): string {
  return formatNumber(value, 3);
}

/**
 * Parse formatted number string back to number
 */
export function parseFormattedNumber(value: string): number {
  return parseFloat(value.replace(/,/g, ''));
}