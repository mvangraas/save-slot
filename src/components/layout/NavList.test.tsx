import { describe, expect, it } from 'vitest'
import { isActive } from './NavList'

describe('isActive', () => {
  it('matches home only exactly', () => {
    expect(isActive('/', '/')).toBe(true)
    expect(isActive('/', '/games')).toBe(false)
  })

  it('matches shop categories by query string', () => {
    expect(isActive('/shop?category=gaming', '/shop', 'gaming')).toBe(true)
    expect(isActive('/shop?category=gaming', '/shop', 'apple')).toBe(false)
    expect(isActive('/shop', '/shop', 'gaming')).toBe(false)
    expect(isActive('/shop', '/shop', 'apple')).toBe(true)
    expect(isActive('/shop', '/shop', null)).toBe(true)
    expect(isActive('/shop', '/shop/cart', null)).toBe(true)
  })

  it('matches nested routes', () => {
    expect(isActive('/games', '/games/tetris')).toBe(true)
    expect(isActive('/games', '/gamesx')).toBe(false)
    expect(isActive('/games', null)).toBe(false)
  })
})
