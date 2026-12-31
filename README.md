# Tages-Challenge

Jeden Tag eine Challenge, ein Puzzleteil und ein Streak. Web-App für den privaten Gebrauch, ohne Konto und ohne Werbung.

## Aufs iPhone holen

1. Einmalig auf GitHub: **Settings → Pages → Source: „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save**. Nach ein bis zwei Minuten läuft die App unter `https://acer9898.github.io/tages-challenge/`.
2. Den Link auf dem iPhone in **Safari** öffnen.
3. **Teilen → Zum Home-Bildschirm** und die App ab dann immer über das Icon starten.

Einträge und Fotos liegen nur auf dem iPhone. Wird die App vom Home-Bildschirm gelöscht, sind sie weg. Darum ab und zu im Kalender auf **Einstellungen → Daten sichern** tippen.

## Regeln

- Pro Tag eine zufällige Challenge. Sie bleibt nach dem Ziehen gespeichert.
- Beim Ziehen zählt die Uhrzeit: von 5 bis 17 Uhr kommt alles, bis 21 Uhr nichts, das Tageslicht oder den ganzen Tag braucht, danach nur, was jederzeit geht und höchstens 10 Minuten dauert.
- Der Tag endet erst um 3 Uhr nachts.
- Skip bringt eine neue, möglichst kürzere. Der Tag zählt erst, wenn eine erledigt ist.
- Erledigte und geskippte kommen nicht wieder. Ist der Topf leer, kommen zuerst geskippte zurück, ganz zuletzt die am längsten erledigten.
- 3 Rettungen je Monat, nur für Tage dieses Monats, einsetzbar bis zum Ende des Folgemonats.
- Ab 90 % erledigter oder geretteter Tage ist das Monatsbild frei.

## Widget

Das Widget läuft in der Claude-App. Im Kalender auf **Einstellungen → Widget** tippen: Die App legt mit einem GitHub-Schlüssel, der nur Gists bearbeiten darf, einen nicht gelisteten Gist an und schreibt dort Datum, Text und Status der heutigen Challenge hinein. Der Schlüssel bleibt auf dem Gerät, steht nicht im Code und nicht in der Sicherung.

## Inhalte austauschen

Änderungen auf GitHub sind beim übernächsten Öffnen der App da (beim ersten lädt sie im Hintergrund).

**Challenges:** `challenges.json`. `id` und `text` sind Pflicht, der Rest ist freiwillig. Jede `id` nur einmal verwenden und für neue Challenges neue IDs nehmen.

```json
{ "id": "c401", "text": "Neue Challenge", "dauer": 10, "kategorie": "Denken", "hinweis": "Foto möglich", "zeit": "tag" }
```

`zeit` weglassen = geht jederzeit, `"abend"` = nur bis 21 Uhr, `"tag"` = nur, wenn vor 17 Uhr gezogen wird. `npm test` erwartet 400 Challenges und höchstens 60 je Kategorie.

**Monatsbilder:** Bilder zum Beispiel in einen Ordner `bilder/` legen und in `bilder.json` eintragen, Januar zuerst. `null` zeigt das gezeichnete Bild. Am besten im Format 6:5, etwa 1200 × 1000 Pixel.

```json
["bilder/januar.jpg", null, null, null, null, null, null, null, null, null, null, null]
```

## Entwicklung

`npm test` prüft die Spielregeln, `python3 -m http.server` startet die App lokal. Es gibt keinen Build-Schritt.
Schriften: Fredoka und Figtree (SIL Open Font License, siehe `fonts/`).
