# Prom Invitation i Flask

## Kør lokalt

1. Opret og aktiver et virtuelt miljø.
2. Installer afhængigheder:
   ```bash
   pip install -r requirements.txt
   ```
3. Start appen:
   ```bash
   flask --app app run --debug
   ```

## Valgfri konfiguration

- `FLASK_SECRET_KEY`: Hemmelig nøgle til sessioner.
- `PROM_LOCATION_URL`: Linket som QR-koden peger på.
- `PROM_INTRO_COMMENTS`: Intro-beskeder før quizzen. Skriv flere beskeder adskilt med `||`.

Eksempel:

```bash
export PROM_INTRO_COMMENTS="Hej skat||Læs lige den næste besked||Nu må du gerne gå videre til spørgsmålene"
```

## Valgfrit billede ved spørgsmål

Du kan tilføje et billede til hvert spørgsmål i [static/app.js](static/app.js) med felterne `image` og `imageAlt`.

Eksempel i et spørgsmål:

```javascript
{
   text: "1. Var den gule Porsche, som vi så, flot?",
   image: "/static/question-images/porsche.jpg",
   imageAlt: "Den gule Porsche",
   ...
}
```

Hvis `image` er `null`, vises der intet billede.
