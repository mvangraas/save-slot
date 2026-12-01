import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('home shows the hero, both platforms and the disclaimer', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Upgrade je wereld.')
  await expect(page.getByText('Ontdek de beste Apple producten')).toBeVisible()
  for (const name of [/^Apple/, /^Gaming/, /^Spelcomputers/, /^Reparaties/]) {
    await expect(page.getByRole('main').getByRole('link', { name }).first()).toBeVisible()
  }
  await expect(page.getByRole('heading', { name: /top producten/i })).toBeVisible()
  await expect(page.getByText(/niet verbonden aan Apple, Sony, Microsoft/)).toBeVisible()
})

test('unknown routes show GAME OVER with a 404 status', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'GAME OVER' })).toBeVisible()
})

test('theme toggle switches and persists', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  const before = await html.getAttribute('data-theme')
  // The toggle lives in the footer.
  await page.getByRole('contentinfo').getByRole('button', { name: 'Lichte modus' }).click()
  const after = before === 'light' ? 'dark' : 'light'
  await expect(html).toHaveAttribute('data-theme', after)
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', after)
})

test('reduce effects toggle sets the html flag', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('switch', { name: 'Effecten beperken' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-effects', 'reduced')
})

test('navigation marks the current page', async ({ page }) => {
  const isDesktop = (page.viewportSize()?.width ?? 0) >= 1024
  const nav = async () => {
    if (isDesktop) return page.getByRole('navigation', { name: 'Hoofdmenu' })
    await page.getByRole('button', { name: 'Menu openen' }).click()
    return page.getByRole('navigation', { name: 'Menu' })
  }
  await page.goto('/repairs')
  await expect(
    (await nav()).getByRole('link', { name: 'Reparaties', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await page.goto('/shop?category=gaming')
  await expect((await nav()).getByRole('link', { name: 'Gaming', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('component preview renders in both themes', async ({ page }) => {
  for (const theme of ['dark', 'light']) {
    await page.addInitScript((t) => localStorage.setItem('saveslot:theme', t), theme)
    await page.goto('/dev/components')
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await expect(page.getByRole('heading', { name: 'COMPONENTS' })).toBeVisible()
  }
})

for (const path of ['/', '/dev/components', '/about']) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([])
  })
}
