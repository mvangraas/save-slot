import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Browser, type Page } from '@playwright/test'

// One server (in-memory store) is shared by desktop + mobile projects, so each run uses
// unique names and the flow runs serially.
test.describe.configure({ mode: 'serial', timeout: 120_000 })

const PASSWORD = 'press-start-123'
const run = Math.random().toString(36).slice(2, 7)

async function signUp(page: Page, email: string) {
  await page.goto('/login?mode=signup')
  await page.getByRole('tab', { name: 'Account aanmaken' }).click()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Wachtwoord').fill(PASSWORD)
  await page.getByRole('button', { name: 'Account aanmaken' }).click()
  await expect(page).toHaveURL(/\/collection$/)
}

async function adminPage(browser: Browser) {
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  // admin@example.test is the only admin (ADMIN_EMAILS): create it once, sign in afterwards.
  await page.goto('/login?mode=signup')
  await page.getByRole('tab', { name: 'Account aanmaken' }).click()
  await page.getByLabel('E-mail').fill('admin@example.test')
  await page.getByLabel('Wachtwoord').fill(PASSWORD)
  await page.getByRole('button', { name: 'Account aanmaken' }).click()
  const exists = page.getByText('Er bestaat al een account met dit e-mailadres.')
  await expect(exists.or(page.getByRole('heading', { name: 'MY COLLECTION' }))).toBeVisible()
  if (await exists.isVisible()) {
    await page.getByRole('tab', { name: 'Inloggen' }).click()
    await page.getByLabel('E-mail').fill('admin@example.test')
    await page.getByLabel('Wachtwoord').fill(PASSWORD)
    await page.getByRole('button', { name: 'Inloggen' }).click()
    await expect(page).not.toHaveURL(/\/login/)
  }
  return page
}

test('shop + repairs: full customer and admin flow', async ({ page, browser }, info) => {
  const name = `Test Controller ${run}-${info.project.name}`
  const slug = `test-controller-${run}-${info.project.name}`
  const code = `TEST${run}${info.project.name}`.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const admin = await adminPage(browser)

  // --- Admin creates a category, a discount code and a product (starts hidden), then publishes it
  await admin.goto('/admin/products')
  await admin.getByLabel('Naam categorie').fill(`Gaming ${run}`)
  await admin.getByLabel('Slug').fill(`gaming-${run}-${info.project.name}`)
  await admin.getByRole('button', { name: 'Categorie toevoegen' }).click()
  await expect(admin.getByText('Categorie opgeslagen')).toBeVisible()

  await admin.goto('/admin/discounts')
  await admin.getByRole('textbox', { name: 'Code', exact: true }).first().fill(code)
  await admin.getByRole('textbox', { name: 'Waarde', exact: true }).first().fill('10')
  await admin.getByRole('button', { name: 'Kortingscode aanmaken' }).click()
  await expect(admin.getByText('Kortingscode opgeslagen')).toBeVisible()

  await admin.goto('/admin/products/new')
  await admin.getByLabel('Naam', { exact: true }).fill(name)
  await admin.getByLabel('URL-slug').fill(slug)
  await admin.getByLabel('Merk').fill('Testmerk')
  await admin.getByLabel(/^Prijs/).fill('24,50')
  await admin.getByLabel(/^Oude prijs/).fill('29,95')
  await admin.getByLabel('Voorraad').fill('2')
  await admin.getByLabel('Categorie').selectOption({ label: `Gaming ${run}` })
  await admin.getByLabel('Label').selectOption('sale')
  await admin.getByLabel('Omschrijving').fill('Geteste controller, als nieuw.')
  await admin.getByLabel('Specificaties').fill('Aansluiting: USB-C\nKleur: zwart')
  await admin.getByRole('button', { name: 'Product aanmaken' }).click()
  await expect(admin).toHaveURL(/\/admin\/products\/[\w-]+\?created=1/)
  await admin.getByLabel('Foto toevoegen').setInputFiles('e2e/fixtures/cartridge-photo.jpg')
  await admin.getByRole('button', { name: 'Uploaden' }).click()
  await expect(admin.getByText('Foto toegevoegd')).toBeVisible()
  await admin.getByRole('checkbox', { name: 'Zichtbaar in de shop' }).check()
  await admin.getByRole('button', { name: 'Product opslaan' }).click()
  await expect(admin.getByText('Product opgeslagen')).toBeVisible()

  // --- 1. Customer finds the product (search + brand filter) and views it
  await page.goto(`/shop?q=${encodeURIComponent(run)}&brand=Testmerk`)
  await page.getByRole('link', { name }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  await expect(page.getByText(/24,50/).first()).toBeVisible()
  await expect(page.getByText(/29,95/).first()).toBeVisible()
  await expect(page.getByText('Nog 2 op voorraad').first()).toBeVisible()
  await expect(page.getByText('Aansluiting', { exact: true })).toBeVisible()

  // --- 2. Adds it to the cart (2 pieces)
  await page.getByLabel('Aantal').selectOption('2')
  await page.getByRole('button', { name: 'In winkelwagen' }).click()
  await expect(page.getByRole('link', { name: /Winkelwagen, 2 artikelen/ })).toBeVisible()
  await page.goto('/shop/cart')
  await expect(page.getByRole('list', { name: 'Artikelen in je winkelwagen' })).toContainText(name)
  await expect(page.getByText(/49,00/).first()).toBeVisible()

  // Discount code: 10% of 49,00 = 4,90
  await page.getByLabel('Kortingscode').fill(code.toLowerCase())
  await page.getByRole('button', { name: 'Toepassen' }).click()
  await expect(page.getByText(`Korting (${code})`).first()).toBeVisible()
  await expect(page.getByText(/4,90/).first()).toBeVisible()

  // --- 3. Checkout → (mock) Mollie → confirmation
  await page.getByRole('link', { name: 'Afrekenen' }).click()
  await page.getByLabel('Volledige naam').fill('Test Klant')
  await page.getByLabel('E-mailadres').fill(`koper-${run}@example.test`)
  await page.getByLabel('Straat').fill('Teststraat')
  await page.getByLabel('Huisnummer').fill('1')
  await page.getByLabel('Postcode').fill('1234 AB')
  await page.getByLabel('Woonplaats').fill('Testdorp')
  await expect(page.getByText(`Korting (${code})`).first()).toBeVisible()
  await page.getByRole('button', { name: 'Bestellen en betalen' }).click()
  await expect(page.getByText('Ga akkoord met de algemene voorwaarden.')).toBeVisible()
  await page.getByRole('checkbox', { name: /Ik ga akkoord met de/ }).check()
  await page.getByRole('button', { name: 'Bestellen en betalen' }).click()
  // 49,00 − 4,90 + 4,95 shipping
  await expect(page.getByRole('heading', { name: /Mock payment 49\.05 EUR/ })).toBeVisible()
  await page.getByRole('button', { name: 'Pay', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'BESTELLING BEVESTIGD' })).toBeVisible()
  const orderNumber = (await page.locator('strong.font-mono').first().textContent())!.trim()
  expect(orderNumber).toMatch(/^SS-/)
  await expect(page.getByRole('link', { name: 'Winkelwagen, leeg' })).toBeVisible()

  // Stock was taken: product is sold out now
  await page.goto(`/shop/${slug}`)
  await expect(page.getByText('Uitverkocht').first()).toBeVisible()

  // Admin sees the paid order, the customer and the used code, and ships the order
  await admin.goto('/admin/orders?status=paid')
  await admin.getByRole('link', { name: orderNumber }).click()
  await expect(admin.getByText('Status: Betaald')).toBeVisible()
  await admin.getByLabel('Status wijzigen').selectOption('shipped')
  await admin.getByRole('button', { name: 'Bijwerken' }).click()
  await expect(admin.getByText('Status: Verzonden')).toBeVisible()
  await admin.goto('/admin/customers')
  await expect(admin.getByRole('link', { name: `koper-${run}@example.test` })).toBeVisible()
  await admin.goto('/admin/discounts')
  await expect(admin.locator('summary', { hasText: code })).toContainText('1× gebruikt')

  // --- 4. Customer requests a repair
  await page.goto('/repairs')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Kapot?')
  const form = page.locator('#request')
  await form.locator('label', { hasText: 'iPhone' }).click()
  await expect(form.getByRole('radio', { name: 'iPhone' })).toBeChecked()
  await expect(form.getByRole('radio', { name: /HDMI-poort repareren/ })).toHaveCount(0)
  await form.locator('label', { hasText: 'Scherm vervangen' }).click()
  await expect(form.locator('[aria-live="polite"]')).toContainText('Prijsindicatie: op aanvraag')
  await form.getByLabel('Wat is het probleem?').fill('Het scherm is gebarsten en reageert slecht.')
  await form.getByText('Foto’s en toestelgegevens (optioneel)').click()
  await form.getByLabel(/Foto’s van het defect/).setInputFiles('e2e/fixtures/cartridge-photo.jpg')
  await form.getByLabel('Hoe komt het apparaat bij ons?').selectOption('mail_in')
  await form.getByLabel('Naam', { exact: true }).fill('Reparatie Klant')
  await form.getByLabel('E-mail', { exact: true }).fill(`reparatie-${run}@example.test`)
  await form.getByLabel('Telefoonnummer').fill('0612345678')
  await form.getByRole('button', { name: 'Afspraak aanvragen' }).click()
  await expect(form.getByText('Ga akkoord met de privacyverklaring.')).toBeVisible()
  await form.getByRole('checkbox', { name: /Ik ga ermee akkoord/ }).check()
  await form.getByRole('button', { name: 'Afspraak aanvragen' }).click()
  await expect(page.getByRole('heading', { name: 'AANVRAAG ONTVANGEN' })).toBeVisible()
  const repairNumber = (await page.locator('p.font-heading').first().textContent())!.trim()
  expect(repairNumber).toMatch(/^RS-/)
  await expect(page.locator('[aria-current="step"]')).toContainText('Aanvraag ontvangen')

  // --- 5. Admin processes it: status + public note + final price + internal note
  await admin.goto('/admin/repairs?open=1')
  await admin.getByRole('link', { name: repairNumber }).click()
  await expect(admin.getByRole('img', { name: 'Foto klant 1' })).toBeVisible()
  await admin.getByLabel('Nieuwe status').selectOption('waiting_parts')
  await admin.getByLabel(/Bericht voor de klant/).fill('Nieuw scherm besteld, vrijdag binnen.')
  await admin.getByRole('button', { name: 'Status bijwerken' }).click()
  await expect(admin.getByText('Status bijgewerkt')).toBeVisible()
  await admin.getByLabel('Definitieve prijs (€)').fill('89,95')
  await admin.getByRole('button', { name: 'Prijs opslaan' }).click()
  await expect(admin.getByText('Prijs opgeslagen')).toBeVisible()
  await admin
    .getByRole('textbox', { name: /Interne notitie/ })
    .fill('Klant wil liever gebeld worden.')
  await admin.getByRole('button', { name: 'Notitie toevoegen' }).click()
  await expect(admin.getByText('Notitie toegevoegd')).toBeVisible()

  // --- 6. Customer looks up the status with number + e-mail
  await page.goto('/repairs/status')
  await page.getByLabel('Reparatienummer').fill(repairNumber)
  await page.getByLabel('E-mailadres van de aanvraag').fill(`fout-${run}@example.test`)
  await page.getByRole('button', { name: 'Status tonen' }).click()
  await expect(
    page.getByText('Geen reparatie gevonden met dit nummer en e-mailadres.'),
  ).toBeVisible()
  await page.getByLabel('E-mailadres van de aanvraag').fill(`reparatie-${run}@example.test`)
  await page.getByRole('button', { name: 'Status tonen' }).click()
  await expect(page.locator('[aria-current="step"]')).toContainText('Wacht op onderdelen')
  await expect(page.getByText('Nieuw scherm besteld, vrijdag binnen.')).toBeVisible()
  await expect(page.getByText(/89,95/)).toBeVisible()
  await expect(page.getByText('Klant wil liever gebeld worden.')).toHaveCount(0)

  await admin.context().close()
})

test('7. non-admins cannot reach admin pages or files', async ({ page, request }) => {
  // Signed out → login
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin/)
  // Signed in, not an admin → 404
  await signUp(page, `visitor-${run}-${Math.random().toString(36).slice(2, 6)}@example.test`)
  for (const url of [
    '/admin',
    '/admin/orders',
    '/admin/repairs',
    '/admin/products/new',
    '/admin/discounts',
    '/admin/customers',
  ]) {
    await page.goto(url)
    await expect(page.getByText('ERROR 404'), url).toBeVisible()
    await expect(
      page.getByRole('heading', { name: /Dashboard|Bestellingen|Reparaties|Nieuw product/ }),
    ).toHaveCount(0)
  }
  expect((await page.request.get('/admin/repairs/photo?path=a/b.webp')).status()).toBe(404)
  expect((await request.get('/admin/repairs/photo?path=a/b.webp')).status()).toBe(404)
})

test('shop pages are accessible and empty states work', async ({ page }) => {
  await page.goto(`/shop?q=nothing-matches-${run}`)
  await expect(page.getByText('GEEN RESULTATEN')).toBeVisible()
  await page.goto('/shop/cart')
  await page.evaluate(() => localStorage.removeItem('saveslot:cart'))
  await page.reload()
  await expect(page.getByText('JE WINKELWAGEN IS LEEG')).toBeVisible()
  for (const url of [
    '/',
    '/shop',
    '/shop?category=consoles',
    '/shop/cart',
    '/repairs',
    '/repairs/status',
    '/contact',
    '/legal/terms',
  ]) {
    await page.goto(url)
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(axe.violations.map((v) => `${url}: ${v.id}`)).toEqual([])
  }
})

test('mollie webhook ignores unknown or forged ids', async ({ request }) => {
  const forged = await request.post('/api/mollie/webhook', { form: { id: 'tr_doesnotexist' } })
  expect(forged.status()).toBe(200)
  const junk = await request.post('/api/mollie/webhook', { form: { id: '<script>' } })
  expect(junk.status()).toBe(200)
})
