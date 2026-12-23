# Omadence designsysteem

De website van Omadence moet aanvoelen als een serieus Nederlands sporttechnologiebedrijf: rustig, precies en herkenbaar uit het amateurvoetbal. Het product (echte appschermen) staat centraal; de vormgeving eromheen doet een stap terug.

**Richting.** Warm kalkwit als ondergrond, donker veldgroen voor contrastsecties, één felle actiekleur (oranje) die alleen voor acties wordt gebruikt. Het herkenningsmotief zijn **krijtlijnen**: dunne witte veldbelijning (middenlijn, middencirkel, strafschopgebied) als achtergrond van donkere secties, nooit als losse decoratie op lichte secties.

Gebaseerd op de bestaande huisstijl (donkergroen, frisgroen, oranje, Archivo + Inter) en op stijlreferenties van echte sites via AnimatedWebs (Stripe: één actiekleur, neutrale vlakken laten het werk doen; Linear: strakke koppen, kleine afrondingen). Geen elementen van die sites overgenomen.

Alle waarden staan als CSS-variabelen in `css/site.css`. Gebruik in pagina's altijd de variabelen, nooit losse waarden.

## Kleur

| Token | Waarde | Rol |
|---|---|---|
| `--kalk` | `#fbfaf6` | Paginaachtergrond (warm wit) |
| `--kalk-2` | `#f2f3ec` | Afwisselende sectieachtergrond, invoervelden |
| `--wit` | `#ffffff` | Kaarten en formulieren op kalk |
| `--lijn` | `#e1e4da` | Randen en scheidingslijnen op licht |
| `--inkt` | `#0d2216` | Koppen en broodtekst (16:1 op kalk) |
| `--inkt-2` | `#4b5a50` | Ondersteunende tekst (7:1 op kalk) |
| `--veld` | `#0f4d27` | Donkere secties, navigatie, links op licht (10:1 met wit) |
| `--veld-2` | `#0a3a1d` | Diepste groen: footer, hover op veld |
| `--gras` | `#18a748` | Accent: iconen, vinkjes, grote cijfers. **Niet** voor kleine tekst op licht (3:1) |
| `--munt` | `#9fd8b0` | Accenttekst op donkergroen (6:1 op `--veld`) |
| `--oranje` | `#ff7a2e` | Alleen primaire acties (knop). Tekst erop is `--knop-inkt` (7,4:1) |
| `--oranje-hover` | `#ff8a3d` | Hover van primaire knop |
| `--knop-inkt` | `#1a0a02` | Tekst op oranje |
| `--fout` | `#b42d06` | Foutmeldingen (5,6:1 op wit) |
| `--goed` | `#14612f` | Bevestigingen (7:1 op kalk) |

Regels:
- Oranje komt alleen voor op knoppen die een actie starten (demo aanvragen). Nooit als tekstkleur op licht en nooit decoratief.
- Witte tekst staat alleen op `--veld` of `--veld-2`.
- Geen verlopen in tekst, geen paarse of blauwe tinten, hooguit één zachte radiale gloed per donkere sectie.

## Typografie

Twee families, zelf gehost in `fonts/` (OFL-licentie): **Archivo** (700–800) voor koppen, **Inter** (400–600) voor tekst.

| Rol | Font | Grootte (mobiel → desktop) | Gewicht | Regelhoogte | Spatiëring |
|---|---|---|---|---|---|
| Display (h1) | Archivo | 40 → 68px | 800 | 1.02 | -0.025em |
| Kop 2 | Archivo | 30 → 46px | 800 | 1.08 | -0.02em |
| Kop 3 | Archivo | 21 → 24px | 700 | 1.2 | -0.01em |
| Intro | Inter | 18 → 20px | 400 | 1.55 | 0 |
| Tekst | Inter | 16 → 17px | 400 | 1.6 | 0 |
| Klein | Inter | 14px | 500 | 1.5 | 0 |
| Label | Inter | 13px | 600 | 1.2 | 0.08em, hoofdletters |

Regels: tekstregels maximaal ~65 tekens (`max-width: 62ch`), koppen met `text-wrap: balance`, cijfers met `font-variant-numeric: tabular-nums`.

## Ruimte

Schaal op basis van 4: `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64 · `--s9` 96.
- Sectie-padding: `clamp(64px, 9vw, 120px)` verticaal.
- Contentbreedte: `--breed` 1200px; leesbreedte `--smal` 720px.
- Zijmarge: `max(20px, 5vw)`.

## Vorm en diepte

- Afronding: `--r1` 6px (velden, kleine elementen) · `--r2` 10px (knoppen, kaarten) · `--r3` 16px (grote media-vlakken). Telefoons houden hun echte vorm (36px).
- Schaduw: één zachte (`--schaduw`) voor kaarten die boven de pagina liggen, één diepe (`--schaduw-diep`) alleen voor telefoons.

## Componenten

- **Knop primair**: oranje, `--knop-inkt`, 48px hoog, 600, radius `--r2`. Hover lichter + 1px omhoog; active terug; focus 3px ring in `--inkt` met 3px afstand (op donker: wit).
- **Knop secundair**: transparant met 1.5px rand in huidige tekstkleur; hover vult licht.
- **Tekstlink**: `--veld`, onderstreept met 2px offset; op donker `--munt`.
- **Invoerveld**: 48px, `--kalk-2`, 1.5px rand `--lijn`, focus rand `--veld` + 3px ring; fout rand `--fout` en melding direct onder het veld.
- **Tabs** (productpresentatie): ARIA-tabs, pijltjestoetsen, actieve tab gevuld `--veld`.
- **Accordeon** (FAQ): native `<details>/<summary>`, plus/min-icoon.
- **Navigatie**: sticky, donkergroen; onder 900px een menuknop die een paneel opent (`aria-expanded`, Escape sluit).

## Beeld en iconen

- Alleen echte appschermen met fictieve gegevens (`img/*.webp`, met `-360` varianten voor `srcset`). Schermen met echte clublogo's of clubnamen worden niet gebruikt.
- Iconen: één lijnset, 24px viewBox, 2px lijn, ronde uiteinden, `currentColor`. Geen emoji.
- Geen stockfoto's. Teamfoto's pas zodra er echte, goedgekeurde foto's zijn; tot die tijd initialen.

## Beweging

- Duur 150–250ms voor interactie, 500–700ms voor binnenkomen bij scrollen. Easing `cubic-bezier(.2,.7,.2,1)`.
- Alleen `transform` en `opacity` animeren.
- Inhoud is zichtbaar zonder JavaScript; verbergen voor een reveal gebeurt alleen als `html.js` gezet is, en nooit in de hero.
- `prefers-reduced-motion: reduce` schakelt verplaatsing uit; alleen directe wissels blijven.

## Breakpoints

`560px` (telefoon → grote telefoon), `900px` (tablet → desktop-layout), `1200px` (contentbreedte). Mobiel-first geschreven.
