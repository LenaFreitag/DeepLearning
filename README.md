# DeepLearning

> **Aufgabe (Kurs):** Diese Web‑App wurde im Rahmen des Kurses „Deep Learning" (Master Medieninformatik, BHT) erstellt. Aufgabe: Erweiterung des ml5 Image Classification Tutorials — Anzeige von Beispielbildern (richtig/falsch), Upload eigener Bilder und Visualisierung der Confidence‑Werte als Diagramm.

Starten
- Aus dem Projektordner einen lokalen HTTP‑Server starten und `http://localhost:8000` im Browser öffnen.
	- Mit Python: `python -m http.server 8000`
	- Oder mit Node: `npx http-server . -p 8000`

Kurz zur Nutzung
- Bild hochladen oder per Drag‑&‑Drop ablegen.
- `Classify` ist erst aktiv, wenn das Bild erfolgreich geladen wurde.
- Ergebnisse werden als Balkendiagramm mit Prozentwerten angezeigt.

Diskussion
- Das vortrainierte MobileNet/ML5‑Modell funktioniert gut bei klaren, realen Fotos, hat aber Schwächen bei Zeichnungen, stark veränderten Bildern oder Mehrfachobjekten.
- Hohe Confidence korreliert meist mit gut erkennbaren Objekten; bei geringen Werten hilft häufig eine andere Bildauswahl oder Vorverarbeitung.

Technisch / Abgabehinweise
- Frameworks: `ml5.js` (Model API), `Chart.js` (Visualisierung).
- Validierung: Es wird grob der MIME‑Typ geprüft und das Laden des Bildes validiert; sehr kleine Bilder werden abgewiesen.
- Layout: Zweispaltige Darstellung (Bild links, Diagramm rechts) mit Beispielgalerie und Upload‑Bereich.
