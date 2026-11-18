# Rapport — Premium redesign (neon + Game Boy-tintje)

## Keuzes

- **Stijl:** donker als standaard (licht blijft via de knop), zwart/donkergrijs met paarse, blauwe en
  cyaan neonaccenten, glas, gradients, zachte gloed en een subtiel raster op de achtergrond.
- **Eigen identiteit:** het pixel-logo (SAVE groen, SLOT licht), groene GB-accenten, pixel-badges en
  "LCD"-schermen die nu als donkere fosfor-displays werken. GBC krijgt paars.
- **Typografie:** Space Grotesk (koppen en labels), Inter (tekst), JetBrains Mono (cijfers/code);
  Press Start 2P alleen nog voor merkaccenten.
- **Gamingtools (FPS/DPI/…):** bestonden niet en passen niet bij een Game Boy-site; op jouw keuze
  niet toegevoegd. De bestaande "tools" (catalogus, collectie, wishlist, stats, stickers, reparaties)
  staan nu uitgelicht op de homepage.

## Wat er veranderd is

- **Design system** (`src/app/globals.css`): nieuwe tokens, glas/card/hover/gradient-text/eyebrow/
  skeleton/reveal-utilities, danger/success-tokens, licht thema bijgewerkt, fade-in bij scrollen
  (alleen CSS, uit bij "Reduce effects" of reduced motion), smooth scroll.
- **Componenten:** knoppen (gradient/glas), LCD-paneel, voortgangsbalk, invoervelden, meldingen,
  stickers/badges, schakelaars, laadanimatie, nieuwe `Skeleton`, `Icon` (één iconenset) en
  `SectionHeader`.
- **Navigatie:** glazen navbar met actieve pill + neonlijn, uitschuifbaar mobiel menu (Escape sluit,
  sluit bij navigeren), zwevende tabbalk met iconen onderaan op mobiel, nieuwe footer met vier kolommen.
- **Homepage:** hero met headline, uitleg, CTA's, echte catalogusstatistieken en een visual met echte
  cartridges; platformkaarten, toolkit, shop (echte nieuwste producten of een shop/reparatie-teaser als
  er nog niets is), schap, nieuws en een afsluitende CTA. Geen nepdata.
- **Overige pagina's:** zoekbalk, filters, paginering, tabbladen, reparatietijdlijn, toasts,
  stickervel, kaarten en papieren secties consistent gemaakt.
- **Opgelost:** horizontale scroll op mobiel (tabellen/fieldsets), contrast van zwevende menu's.

## Tests

- `pnpm check` groen (contrasttest herschreven voor het nieuwe palet).
- `pnpm test:e2e`: 102 geslaagd, inclusief axe-scans in donker en licht, desktop en mobiel.
- Screenshots gecontroleerd op 1440 px en 390 px, geen horizontale overflow.

## Let op

- Next.js 16.4.0 heeft een bekende beveiligingskwetsbaarheid; upgrade naar de nieuwste 16.4.x wordt
  aangeraden.
