import { formatPrice } from "@/lib/price";

export function Price({ cents, currency = "EUR" }: { cents: number; currency?: string }) {
  return <span className="text-lg font-semibold text-primary">{formatPrice(cents, "fr-FR", currency)}</span>;
}
