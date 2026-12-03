# Staatsspitze – Kanzler & Präsidenten lernen

Lern-App (PWA) zu den Regierungschefs und Staatsoberhäuptern Deutschlands seit 1919. Schwester-App zum „POTUS Study Guide“.

**Inhalt (58 Amtszeiten, 51 Personen, Stand Dezember 2026)**

| Abschnitt | Einträge |
|---|---|
| Weimar · Reichskanzler (Nr. 1–14, Scheidemann bis Schleicher) | 14 |
| Weimar · Reichspräsidenten (Ebert, Hindenburg) | 2 |
| NS-Zeit (Reichskanzler-Liste Nr. 15–17: Hitler, Goebbels, Schwerin von Krosigk; Reichspräsident Nr. 3: Dönitz) | 4 |
| DDR · Staatsoberhäupter (Pieck bis Bergmann-Pohl) | 7 |
| DDR · Regierungschefs (Grotewohl bis de Maizière, Stoph zweimal) | 6 |
| DDR · SED-Chefs (Ulbricht, Honecker, Krenz) | 3 |
| BRD · Bundeskanzler (Adenauer bis Merz) | 10 |
| BRD · Bundespräsidenten (Heuss bis Steinmeier) | 12 |

Nummeriert wird innerhalb jedes Amts. Kommissarische Vertreter (z. B. Geßler 1926, Dieckmann 1960, Ebert jr. 1973, Scheel 1974) zählen nicht mit, sie werden aber in den Fakten erwähnt.

---

## Dateien

Alle Dateien liegen flach im Hauptordner, ohne Unterordner:

```
index.html             Grundgerüst, Intro, Kopfzeile
style.css              Gestaltung (nur helles Design)
app.js                 Logik aller Lernmodi
data.js                Daten: Personen, Amtszeiten, Fakten, Ereignisse
sw.js                  Service Worker (offline, network-first)
manifest.webmanifest   PWA-Manifest
apple-touch-icon.png   Icon für den iPhone-Homescreen (180 × 180)
icon-192.png           App-Icon
icon-512.png           App-Icon
icon-maskable-512.png  App-Icon (Android, maskierbar)
README.md              diese Anleitung
```

---

## Anleitung: vom iPhone aus auf GitHub Pages bringen

### 1. ZIP entpacken
1. Die ZIP-Datei in der **Dateien**-App öffnen. Ein Tipp entpackt sie automatisch.
2. Es entsteht ein Ordner mit den elf Dateien oben.

### 2. Repository anlegen
1. In Safari **github.com** öffnen und anmelden. Am besten oben über **aA → Desktop-Website anfordern** die Desktop-Ansicht nutzen.
2. Oben rechts auf **+ → New repository** tippen.
3. Einen Namen eingeben, z. B. `staatsspitze`.
4. **Public** wählen (für GitHub Pages im kostenlosen Tarif nötig).
5. Auf **Create repository** tippen.

### 3. Dateien hochladen
1. Im neuen Repository auf **uploading an existing file** tippen (oder **Add file → Upload files**).
2. Auf **choose your files** tippen, dann **Durchsuchen** wählen und den entpackten Ordner öffnen.
3. Oben rechts **Auswählen** tippen, alle Dateien markieren und **Öffnen** tippen.
4. Unten auf **Commit changes** tippen.

> Tipp: Falls nicht alle Dateien auf einmal klappen, in mehreren Runden hochladen. Wichtig ist, dass am Ende alle Dateien **direkt im Hauptordner** liegen.

### 4. GitHub Pages aktivieren
1. Im Repository auf **Settings** tippen, dann links auf **Pages**.
2. Unter **Build and deployment** bei **Source** die Option **Deploy from a branch** wählen.
3. Bei **Branch** `main` und `/ (root)` wählen, dann **Save** tippen.
4. Nach ein bis zwei Minuten erscheint oben die Adresse, z. B. `https://DEINNAME.github.io/staatsspitze/`.

### 5. Auf den Home-Bildschirm legen
1. Die Adresse in **Safari** öffnen. Das muss Safari sein, nicht Chrome.
2. Auf das **Teilen**-Symbol tippen (Quadrat mit Pfeil nach oben).
3. **Zum Home-Bildschirm** wählen und **Hinzufügen** tippen.
4. Die App startet jetzt im Vollbild und funktioniert nach dem ersten Öffnen auch offline.

---

## Updates einspielen
1. Die geänderten Dateien wie in Schritt 3 hochladen. Gleichnamige Dateien werden dabei ersetzt.
2. **Wichtig:** In `sw.js` die Zeile `const CACHE_VERSION = 'staatsspitze-v2';` hochzählen (`v3`, `v4` …). Die mitgelieferten Update-ZIPs machen das bereits.
3. Die App auf dem iPhone einmal mit Netz öffnen. Wegen „network-first“ lädt sie sofort die neuen Dateien. Spätestens beim nächsten Start ist alles aktuell.

## Lernstand sichern
Der Fortschritt liegt nur im Speicher von Safari (localStorage). Auf der Startseite unter **Verwaltung → Backup** steht ein Backup-Code (`SSP1:…`). Den Code kopieren und z. B. in der Notizen-App ablegen. Zum Wiederherstellen fügst du ihn im selben Fenster ein. Vor dem Löschen der App oder einem Gerätewechsel unbedingt sichern.

---

## Funktionen im Überblick
- **Aufbau wie die US-App:** dunkle Kopfzeile mit Siegel, Tab-Leiste unten (Start, Karten, Quiz, Training, Lexikon), Einstellungen direkt über Karte bzw. Quiz.
- **Startseite:** Gesamtfortschritt (jede Amtszeit Level 0–5; alle auf Level 1 = 20 %), Gemeistert / Quiz-Quote / Tage-Serie, Kanzler des Tages, Fortschritts-Raster, 12 Orden mit Bronze/Silber/Gold, Backup und Zurücksetzen.
- **Karteikarten:** Nr. → Name oder Name → Nr., Steckbrief auf der Rückseite, Leitner-System („Gewusst“ +1, „Nochmal“ −2). Schwache Karten kommen öfter.
- **Quiz:** 10 Fragen mit 4 Antworten. Themen frei kombinierbar: Nummer → Name, Name → Nummer, Fakten (Name geschwärzt), Nachfolger, Jahreszahlen, Parteien, Amt & Staat. Falsche Antworten stammen bevorzugt aus deinen eigenen Verwechslungen und aus zeitlicher Nähe.
- **Training → Ordnen:** 4, 5 oder 7 Namen nach Amtsantritt sortieren.
- **Training → Marathon:** *Durchlauf* mit Stoppuhr, Fehlerzähler, Tipp, Auflösen, Aufgeben und Rekord; *Kette*: Bei einem Fehler siehst du die nächsten drei, dann geht es von vorne los. Die Namenserkennung ist tolerant: Der Nachname genügt, Umlaute dürfen fehlen, kleine Tippfehler werden verziehen. Namensvorschläge lassen sich abschalten.
- **Lexikon:** Liste nach Epochen mit Suche (Name, Nummer, Jahr, Stichwort) und den Knöpfen „Lernen“/„Quiz“ je Abschnitt. Dazu ein Zeitstrahl (Balkenlänge = Amtsdauer, Farbe = Partei) und eine Statistik.
- **Fehleranalyse:** Fehler je Person mit Fehlerart und „verwechselt mit …“, Verwechslungspaare, Fehlerquoten je Thema und Abschnitt, „Quiz nur mit meinen Fehlern“ und Einzeltraining mit „Nicht verwechseln“-Kasten.
- In allen Lernmodi lassen sich mehrere Abschnitte kombinieren, dazu kommt der Filter „Nur Schwächen“.

Technik: reines HTML/CSS/JavaScript, keine Frameworks, keine externen Ressourcen. Nur helles Design.
