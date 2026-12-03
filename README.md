# Wattlab Sanity Studio

De redactieomgeving (CMS) voor de Wattlab-website. De website zelf staat in een aparte repo (`my-next`).

## Starten

```bash
npm install
npm run dev      # http://localhost:3333
```

| Commando | Wat het doet |
|---|---|
| `npm run dev` | Studio lokaal starten |
| `npm run build` | Studio bouwen |
| `npm run deploy` | Studio publiceren naar Sanity |

## Waar staat wat

```
schemaTypes/
  page.ts              Pagina's: titel, slug, SEO en de lijst met secties
  siteSettings.ts      Site-instellingen (deelafbeelding, teksten contactformulier)
  navigation.ts        Menu
  jobPost.ts           Vacatures
  objects/             Eén bestand per sectie die op een pagina gezet kan worden
  old-website/         Inhoud van de oude site (nieuws, persberichten, gedeelde afbeeldingen)
  lib/                 Hulpfuncties voor schema's
  index.ts             Registratie van alle types
structure.ts           Indeling van het menu in de Studio
components/ lib/       SEO-scorepaneel
```

## Een nieuwe sectie toevoegen

1. Maak `schemaTypes/objects/<naam>Section.ts` (kopieer een bestaande, bijv. `specsTableSection.ts`).
2. Importeer en registreer hem in `schemaTypes/index.ts`.
3. Voeg `{ type: "<naam>Section" }` toe aan het `sections`-veld in `schemaTypes/page.ts`.
4. Voeg hem toe aan de website (zie `README.md` in de website-repo, "Een nieuwe sectie toevoegen").

## Afspraken

- Titels ondersteunen `~woord~` voor een gekleurd woord en `\n` voor een nieuwe regel.
- Elke pagina heeft een Nederlandse versie en vertalingen (en, de). De Nederlandse versie bepaalt afbeeldingen en volgorde; vertalingen bevatten alleen tekst.
