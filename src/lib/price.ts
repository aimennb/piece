export function formatPrice(cents: number, locale = "fr-FR", currency = "EUR") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2
  }).format(cents / 100);
}

export function computeTaxInclusive(priceCents: number, vatRate = 0.2) {
  return Math.round(priceCents * (1 + vatRate));
}
