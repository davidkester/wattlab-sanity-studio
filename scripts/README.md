# Scripts

Eenmalige scripts waarmee de inhoud in Sanity is omgezet of opgeschoond bij de overgang naar de nieuwe website.
Ze hoeven niet opnieuw te draaien en blijven staan als verslag van wat er is aangepast.

Alle scripts draaien vanuit de hoofdmap van de Studio en schrijven eerst een back-up naar `../backups/`:

```bash
DATASET=production [APPLY=1] CONFIRM_PRODUCTION=ja npx sanity exec scripts/<naam>.js --with-user-token
```

- Zonder `APPLY=1` is het een proefrun: er wordt niets gewijzigd.
- Voor `production` is `CONFIRM_PRODUCTION=ja` verplicht.

Schrijf je een nieuw script, volg dan hetzelfde patroon: eerst tonen wat er verandert, dan een back-up, en pas daarna schrijven.
