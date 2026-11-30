import type { Customer, Order } from './types'

/** Customers grouped by e-mail address, most recent first . */
export function groupCustomers(orders: Order[]): Customer[] {
  const map = new Map<string, Customer>()
  for (const o of [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = o.email.toLowerCase()
    const paid = o.paidAt !== null
    const c = map.get(key)
    if (!c) {
      map.set(key, {
        email: key,
        name: o.name,
        hasAccount: o.userId !== null,
        orders: 1,
        paidOrders: paid ? 1 : 0,
        spentCents: paid ? o.totalCents : 0,
        lastOrderAt: o.createdAt,
      })
    } else {
      c.orders += 1
      c.hasAccount ||= o.userId !== null
      if (paid) {
        c.paidOrders += 1
        c.spentCents += o.totalCents
      }
    }
  }
  return [...map.values()]
}
