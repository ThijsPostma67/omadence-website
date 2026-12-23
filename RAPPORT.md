# Opleverrapport: herontwerp omadence.nl

Branch: `claude/compassionate-franklin-x5adf4`. `main` en de live site zijn **niet** gewijzigd. Er is niets gemerged of gedeployed en er zijn geen DNS-instellingen aangepast.

## 1. Oorspronkelijke problemen

- **Hero:** de vorige homepage draaide een WebGL-achtergrond. Dat kostte op mobiel 8,6 s werk op de main thread en gaf een LCP van 3,3 s (Lighthouse, live).
- **Lettertypes:** Google Fonts blokkeerde het renderen (ongeveer 1,5 s).
- **Contrast:** witte tekst op oranje knoppen haalde 2,87:1. Dat is onder WCAG AA.
- **Paginalengte:** op 390 px was de homepage 14.768 px lang. Er stonden lange featurelijsten en twee e-mailformulieren op (hero en onderaan).
- **Echte clubgegevens:** `img/aanmelden.webp` (logo en teams van v.v. KCVO) stond live op de site. `img/club.webp` toont het logo van VIOS Vaassen.
- **SEO-basis ontbrak:** geen robots.txt, sitemap.xml, 404-pagina, canonical, social image of structured data.
- **Privacy:** er was geen privacypagina, terwijl het formulier gegevens via een externe dienst verstuurt.

## 2. Verbeteringen

- **Homepage opnieuw opgebouwd** met deze secties:
  - hero zonder WebGL;
  - herkenbare situaties met daarbij wat Omadence doet;
  - de app per rol (Bestuur, Trainers, Spelers, Ouders) met toegankelijke tabs en een schermwissel per rol;
  - een interactief voorbeeld met clubkleuren dat alleen lokaal werkt;
  - een eerlijke vergelijking met Sportlink, Voetbal.nl en WhatsApp;
  - vier startstappen;
  - Over ons met een eerlijke status van waar we staan;
  - 11 veelgestelde vragen;
  - één demoformulier.
- **Demoformulier:**
  - alleen het e-mailadres is verplicht;
  - foutmeldingen staan bij het veld en de focus springt naar het eerste foute veld;
  - tijdens het versturen is er een laadstatus;
  - een bevestiging verschijnt **alleen** na `success: "true"` van FormSubmit;
  - na 15 s zonder antwoord, of bij een fout, verschijnt een mail-link waarin de aanvraag al is ingevuld.
- **Contrast:** de knoppen hebben nu donkere tekst op oranje (7,42:1).
- **Lettertypes** staan op de eigen site (woff2, 83 kB samen). Er is geen Google Fonts meer.
- **Beelden:** er zijn versies van 360 px wide met `srcset`, en met `width` en `height` tegen verschuiven van de layout.
- **Nieuwe pagina's en bestanden:**
  - privacy.html, 404.html en bedankt.html (bedankt.html is voor verzending zonder JavaScript);
  - robots.txt, sitemap.xml en llms.txt;
  - favicon (svg en png), apple-touch-icon en een OG-afbeelding van 1200×630;
  - JSON-LD (Organization, WebSite en SoftwareApplication), zonder reviews of ratings.
- **Zonder JavaScript** blijft alle inhoud zichtbaar, inclusief alle vier de rolpanelen. Bij `prefers-reduced-motion` is er geen beweging.
- **Paginalengte:**

  | Breedte | Voor | Na | Verschil |
  |---|---|---|---|
  | 390 px | 14.768 px | 11.815 px | −20% |
  | 1440 px | 10.958 px | 8.500 px | −22% |

## 3. Designkeuzes

Alles staat in `DESIGN.md`. In het kort:

- **Huisstijl behouden:** donkergroen, frisgroen, oranje actieknoppen, warm wit, het bestaande logo, Archivo en Inter.
- **Één eigen motief:** krijtlijnen van een voetbalveld op donkere vlakken, in plaats van gradients of glassmorphism.
- **Echte appschermen** zijn het beeldmateriaal. Er zijn geen stockfoto's en geen emoji-iconen.
- **Animatie** blijft beperkt tot rustig infaden bij scrollen. De hero animeert niet, zodat de LCP niet vertraagt.

AnimatedWebs heb ik alleen als stijlreferentie gebruikt (Stripe en Linear). Gegenereerde componenten heb ik bewust niet opgenomen: ze hangen van de Tailwind-CDN af, en dat strookt niet met de prestatie-eisen en met het verbod op zware libraries. UXKIN vraagt nog om autorisatie en kon daarom niet gebruikt worden.

## 4. Gewijzigde bestanden

- **Nieuw:**
  - `DESIGN.md`, `css/site.css`, `css/home.css`, `js/site.js`;
  - `fonts/*.woff2`, `img/*-360.webp`, `img/og.png`;
  - `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`;
  - `privacy.html`, `404.html`, `bedankt.html`;
  - `robots.txt`, `sitemap.xml`, `llms.txt`;
  - `tests/site.test.js`, `rapport/*.jpg`, dit rapport.
- **Gewijzigd:** `index.html`.
- **Ongewijzigd:** `CNAME`, `README.md` en de originele beelden.

## 5. Screenshots

De screenshots staan in de map `rapport/`:

- voor: `voor-desktop.jpg` en `voor-mobiel.jpg`;
- na: `na-desktop.jpg`, `na-mobiel.jpg`, `na-rollen-desktop.jpg`, `na-clubkleuren-mobiel.jpg`, `na-demo-desktop.jpg` en `na-privacy-mobiel.jpg`.

## 6. Tests en resultaten

Draaien gaat zo: start `python3 -m http.server 8080` in de repo-root en run daarna `node tests/site.test.js`.

Resultaat: **26 van de 26 tests geslaagd.** Ze testen het volgende:

- **Elke breedte** (320, 375, 390, 430, 768, 1024, 1440 en 1920 px): geen horizontale overflow, geen consolefouten, geen kapotte beelden en geen te kleine aanraakdoelen.
- **Links en ankers** op alle pagina's werken, de iconen hebben een symbool, en de SEO-bestanden bestaan.
- **SEO-basis:** titel, beschrijving, canonical, één h1, alt-teksten en geldige JSON-LD.
- **Mobiel menu:** het opent, Escape sluit het en geeft de focus terug, en een link sluit het menu.
- **Interacties:**
  - de CTA's gaan naar het demoformulier en naar de app;
  - de rollen-tabs werken met muis en toetsenbord (pijltjes, Home en End);
  - de schermwissel wisselt beeld en alt-tekst;
  - de clubpreview (contrastberekening, eigen kleur, reset) verstuurt niets;
  - de FAQ opent met het toetsenbord.
- **Demoformulier**, steeds met gemockte verzending:
  - validatie;
  - laadstatus en bevestiging;
  - een foutantwoord leidt tot de mail-link;
  - een time-out leidt tot de mail-link.
- **Overig:**
  - 404-pagina;
  - terug-navigatie;
  - skiplink en zichtbare focusrand;
  - zonder JavaScript;
  - reduced motion;
  - CLS < 0,1.

Tijdens de tests is geen enkele echte demo-aanvraag verstuurd: alle verzoeken naar formsubmit.co worden onderschept.

## 7. Gemeten prestaties en toegankelijkheid

Dit zijn labmetingen met Lighthouse 12, gemeten op een lokale server. Het zijn geen veldgegevens: echte gebruikersdata (CrUX) is er voor deze site niet.

| Versie | Mobiel Perf/A11y/BP/SEO | LCP mobiel | TBT mobiel | Desktop Perf/A11y/BP/SEO |
|---|---|---|---|---|
| Oud, live gemeten | 84 / 96 / 100 / 100 | 3,3 s | 150 ms | 93 / 96 / 100 / 100 |
| Oud, lokaal | 85 / 96 / 100 / 100 | 3,1 s | 220 ms | 99 / 96 / 100 / 100 |
| **Nieuw, lokaal** (2 runs gelijk) | **98 / 100 / 100 / 100** | **2,4 s** | 0–30 ms | **100 / 100 / 100 / 100** |

- **CLS** is 0. **INP** is in het lab niet te meten. TBT is 0–30 ms, wat erop wijst dat de interactie snel is, maar dat is niet bewezen.
- **De lokale server** comprimeert en cachet niet. GitHub Pages doet dat wel, dus live is de score waarschijnlijk gelijk of beter. Meet dit na de deploy opnieuw.
- **Toegankelijkheid:** Lighthouse geeft 100. Contrast heb ik berekend, en toetsenbordgebruik en reduced motion zijn getest. **Volledige WCAG 2.2 AA-conformiteit is niet aangetoond.** Ik heb niet getest met een echte screenreader of op 200% zoom op een echt toestel.

## 8. Open commerciële vragen

- Prijzen en prijsmodel. De FAQ zegt nu eerlijk "nog geen prijzen".
- Komt er een Sportlink-koppeling, en zo ja wanneer? De site zegt nu dat die er nog niet is en dat dit wordt onderzocht.
- Wat houdt een pilot precies in: duur, kosten en wat een club krijgt?
- Is er een zakelijk e-mailadres op @omadence.nl? Zie punt 10.

## 9. Ongeverifieerde claims

Deze claims van het team staan niet in de appschermen, maar zijn **door de eigenaar bevestigd** (23 december 2026):

- aan- en afmelden voor trainingen, en dat de trainer ziet wie er komt;
- inloggen met een e-mailcode zonder wachtwoord.

Nog niet apart bevestigd, maar volgen uit hetzelfde verhaal:

- dat het team de opstelling direct ziet;
- hulp bij het inrichten van de app.

Niet gebruikt, omdat ze niet zijn aangetoond:

- sponsorweergave;
- de inhoud van de Teams-tab;
- berichten en chat;
- pushmeldingen, polls en vrijwilligersroosters;
- "spelerskaarten met statistieken", dat op de oude site stond.

## 10. Ontbrekende beelden en bedrijfsgegevens

- **Contactadres:** er is nog geen @omadence.nl-adres. Op aanwijzing van de eigenaar staat overal `team.omadence@gmail.com`: in mail-links, het formulier, JSON-LD, privacy en llms.txt. Vervang het zodra er een zakelijk adres is.
- **FormSubmit-activatie:** het formulier stuurt nu naar `team.omadence@gmail.com`. FormSubmit vraagt bij een nieuw adres eerst om activatie. Na de livegang verstuurt de eigenaar daarom één testaanvraag en klikt op de activatielink in die mailbox. Tot dan krijgen bezoekers de mail-link in plaats van een bevestiging, dus er gaat geen aanvraag verloren.
- **Echte clubgegevens in beelden:** `img/aanmelden.webp` (KCVO) en `img/club.webp` (VIOS Vaassen) bevatten echte clublogo's. Ze worden niet meer gebruikt en blijven op aanwijzing van de eigenaar in de repo staan.
- **Namen in schermen:** de namen in `img/home.webp` en `img/opstelling.webp` zijn volgens de eigenaar fictief.
- **Team:**
  - er zijn geen teamfoto's, daarom gebruikt de site initialen;
  - de rollen komen uit eerdere input;
  - er zijn geen bio's verzonnen.
- **Juridische gegevens:** KvK-nummer en vestigingsadres zijn onbekend en staan niet op de site.
- **Onderzoekspagina:** die is bewust nog niet opgenomen (akkoord eigenaar). Hij is niet gecontroleerd en niet gekoppeld; er staat geen dode link naar. Zodra hij in de repo staat, kan hij in navigatie, footer en sitemap.

## 11. Risico's

- **FormSubmit is traag** (eerder gemeten: 19–90 s) en is een externe Amerikaanse dienst. Twee maatregelen vangen dit op: de time-out van 15 s en de mail-link. Een Web3Forms-key of een eigen endpoint ligt voor de hand, maar vraagt eerst toestemming.
- **De privacypagina** beschrijft feitelijk wat de website doet en is door de eigenaar akkoord bevonden. Ze is geen juridisch getoetste verklaring.
- **Teamclaims** zoals aan- en afmelden en de e-mailcode staan op de site zonder dat ze in de schermen zijn gezien (zie punt 9).

## 12. Branch en commits

Branch `claude/compassionate-franklin-x5adf4`, bovenop `f044ffb`, de huidige `main`:

1. Designsysteem: tokens, eigen lettertypes, kleinere beelden en iconen.
2. Nieuwe homepage.
3. Privacypagina, 404, bedankpagina, robots.txt, sitemap en llms.txt.
4. QA-fixes, Playwright-tests en het opleverrapport.

## 13. Instructies voor een onafhankelijke review (Codex)

1. `git fetch origin claude/compassionate-franklin-x5adf4 && git diff f044ffb..FETCH_HEAD --stat`
2. Start `python3 -m http.server 8080` en run `node tests/site.test.js`. Verwacht resultaat: 26 van 26.
3. Controleer elke productclaim in `index.html` tegen de schermen in `img/` en tegen punt 9 van dit rapport.
4. Controleer dat het formulier geen bevestiging toont zonder `success: "true"`. Zie `js/site.js`, het blok demoformulier.
5. Controleer dat er geen externe scripts, trackers of cookies zijn: `grep -rn "http" index.html js/`.
6. Draai Lighthouse mobiel en desktop, en lees de privacytekst kritisch.

## 14. Rollbackplan

- **Er is niets live gezet,** dus er hoeft niets teruggedraaid te worden. `main` staat nog op `f044ffb`.
- **Na een eventuele merge:** `git revert` de mergecommit, of zet `main` terug op `f044ffb`. Met de bestaande Pages-workflow wordt dat automatisch opnieuw gedeployed.
- **CNAME** is niet aangeraakt.
