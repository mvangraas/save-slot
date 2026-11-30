export function formatEuro(
  cents: number | null | undefined,
  locale: 'en' | 'nl' = 'en',
): string | null {
  return cents == null
    ? null
    : new Intl.NumberFormat(locale === 'nl' ? 'nl-NL' : 'en-IE', {
        style: 'currency',
        currency: 'EUR',
      }).format(cents / 100)
}

/** Shop prices, Dutch style: "€ 279,00". */
export const formatPrice = (cents: number | null | undefined) => formatEuro(cents, 'nl')

/** "1 dec. 2026" for the shop and admin. */
export function formatDateNl(iso: string): string {
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/Amsterdam',
  }).format(new Date(iso))
}

/** "10 Oct 2026" — UTC so server and client render the same string. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
}
