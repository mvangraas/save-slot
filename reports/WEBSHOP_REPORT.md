# Rapport — Tech & gaming webshop (Save Slot omgebouwd)

## Keuzes (met jou afgestemd)

- Save Slot is omgebouwd tot Nederlandse tech- en gamingwebshop met reparaties; naam Save Slot blijft.
- Zelfde code, Supabase-project en Vercel-project. Het Game Boy-archief (catalogus, collectie,
  wishlist, stats, stickers, nieuws) blijft bestaan als extra.
- Geen officiële productfoto's of merklogo's: zolang er geen eigen foto's zijn, tonen producten een
  eigen, merkvrije illustratie.

## Toegevoegde functies

- **Design** volgens het kleurenschema: #050505, kaarten #111116, accent #7800FF, wit en #A1A1AA;
  pill-knoppen, paarse glow, Lucide-iconen.
- **Navigatie**: Home, Shop, Apple, Gaming, Consoles, Reparaties, Over ons, Contact + zoeken,
  account en winkelwagen met aantal. Mobiel: menu en tabbalk.
- **Homepage** naar jouw ontwerp: hero “Upgrade je wereld.”, vier categoriekaarten, top producten,
  voordelen, gaming-banner, Game Boy-archief en uitgebreide footer.
- **Shop**: categorieën, zoeken, filters op merk, prijs, staat en voorraad, sorteren op populariteit,
  prijs, nieuw en naam. Productpagina met fotogalerij, label, doorgestreepte oude prijs,
  specificaties en voorraadstatus.
- **Voorbeeldproducten**: zolang er geen echte producten zijn, duidelijk gemarkeerd en niet te koop.
- **Winkelwagen**: aantallen +/−, verwijderen, kortingscode, subtotaal, korting, verzendkosten, totaal.
- **Afrekenen**: Nederlands, kortingscode wordt server-side opnieuw gecontroleerd, betaling via
  Mollie. Blijft dicht tot bedrijfsgegevens, voorwaarden en Mollie-sleutel zijn ingesteld.
- **Reparaties**: iPhone, Samsung, iPad, MacBook, PlayStation, Xbox, Nintendo Switch (plus Game Boy).
  Scherm, batterij, oplaadpoort, waterschade, HDMI, controller, overige; het formulier toont alleen
  reparaties die bij het apparaat passen. Prijsindicaties per apparaat, aanpasbaar in beheer.
- **Beheer**: productvelden (merk, oude prijs, label, uitgelicht), kortingscodes, klantenoverzicht,
  alles in het Nederlands.
- **Account**: `/account` met snelkoppelingen en je Game Boy-overzicht.

## Databasewijzigingen (toegepast op Save Slot-Supabase)

Migratie `20261201090000_tech_shop.sql`, toegepast in twee delen (`tech_shop_schema`,
`tech_shop_data`), zonder iets te verwijderen:

- producten: `brand`, `compare_at_cents`, `badge`, `featured`, `sold_count`, `search_all`
- nieuwe tabel `discount_codes` (alleen server-side toegankelijk)
- bestellingen: `discount_code`, `discount_cents`
- `mark_order_paid` telt nu ook verkopen en het gebruik van kortingscodes
- categorieën Apple, Gaming, Spelcomputers, Retro & Game Boy
- reparaties: apparaatgroepen, nieuwe apparaten en problemen, Nederlandse namen

## Tests

- `pnpm check` groen (199 unit tests; nieuw: kortingscodes, filters, voorbeeldproducten,
  totalen met korting, actieve navigatie per categorie, contrast van het nieuwe palet).
- `pnpm test:e2e`: 102 geslaagd, desktop en mobiel, inclusief de volledige flow (product met
  merk/label/oude prijs → zoeken + merkfilter → winkelwagen → kortingscode → afrekenen → betalen →
  beheer ziet klant en gebruikte code → reparatie iPhone zonder HDMI-optie → status bijwerken →
  klant zoekt status op) en axe-toegankelijkheidsscans.

## Nog te doen

- Echte producten en foto's toevoegen in `/admin/products`.
- Bedrijfsgegevens, juridische teksten en Mollie-sleutel (zie `docs/SHOP_SETUP.md`).
- Optioneel: socialmedialinks via `SHOP_INSTAGRAM_URL` enz.
- De Game Boy-archiefpagina's zijn nog Engelstalig.
- Next.js upgraden naar de nieuwste 16.4.x (beveiligingsmelding bij het bouwen).
