# DeepLearning — Lokale Startanleitung

Kurz: Dieses Verzeichnis enthält eine kleine statische Webseite. Die Einstiegspunkte sind `index.html`, `script.js` und `styles.css`.

Dateistruktur (Auszug):

- [index.html](index.html)
- [script.js](script.js)
- [styles.css](styles.css)
- images/
  - correct/
  - false/

Voraussetzungen
- Ein moderner Webbrowser genügt zum schnellen Testen.
- Optional: Python 3, Node.js (für `http-server`) oder die VS Code-Erweiterung **Live Server** für lokale HTTP-Server.

Wie starte ich die Seite?

1) Schnell (ohne Server)

- Einfach `index.html` im Dateimanager doppelklicken oder per Browser öffnen. Manche Features (z. B. fetch/AJAX) funktionieren dann wegen CORS/Dateiprotokoll nicht zuverlässig.

2) Empfohlen: Ein einfacher lokaler HTTP-Server

- Mit Python 3 (Windows PowerShell):

```powershell
# Aus dem Projektordner ausführen
py -3 -m http.server 8000
# oder falls `py` nicht verfügbar ist:
python -m http.server 8000
# Seite dann öffnen: http://localhost:8000
```

- Mit Node (kein globales Paket nötig):

```powershell
npx http-server . -p 8000
# Seite dann öffnen: http://localhost:8000
```

3) Mit VS Code: Live Server

- Installiere die Erweiterung **Live Server**, öffne `index.html`, Rechtsklick → *Open with Live Server*.

Troubleshooting
- Seite lädt nicht oder Bilder fehlen: Prüfe, ob Pfade in `index.html` korrekt sind und ob sich Dateien im gezeigten Ordner befinden.
- Konsole im Browser (F12) öffnen, dort auftretende Fehler lesen.

Brauche ich noch etwas anderes?
- Wenn du möchtest, kann ich die README erweitern (z. B. Entwicklungs-Workflow, häufige Fehler, oder `package.json` für Hilfs-Skripte). Sag kurz, welche Ergänzungen du willst.
