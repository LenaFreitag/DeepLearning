import { createChart } from './charts.js';
import { classifyImage } from './model.js';

export function initGallery(classifier) {
  const thumbWraps = Array.from(document.querySelectorAll('.thumb-wrap:not(.upload-preview)'));
  thumbWraps.forEach(t => initThumb(t, classifier));
}

async function initThumb(thumbWrap, classifier) {
  const img = thumbWrap.querySelector('.thumb');
  const titleEl = thumbWrap.querySelector('.resultTitle');
  const statusEl = thumbWrap.querySelector('.resultStatus');
  const expectedEl = thumbWrap.querySelector('.expectedText');
  const canvas = thumbWrap.querySelector('.thumb-chart');

  if (!img || !titleEl || !statusEl || !canvas) return;
  titleEl.textContent = 'Warte auf Ergebnis...';
  expectedEl.textContent = 'Erwartet: ' + (img.dataset.expected || '—');

  try {
    const results = await classifyImage(classifier, img);
    const top = results[0] || { label: 'Unbekannt', confidence: 0 };
    titleEl.textContent = `${top.label} — ${(top.confidence * 100).toFixed(1)}%`;

    const expected = (img.dataset.expected || '').toLowerCase();
    const topLabel = (top.label || '').toLowerCase();
    const match = expected && (topLabel.includes(expected) || expected.includes(topLabel));

    statusEl.textContent = match ? 'Richtig' : 'Falsch';
    statusEl.classList.toggle('correct', !!match);
    statusEl.classList.toggle('incorrect', !match);

    const topResults = results.slice(0, 5);
    const labels = topResults.map(r => r.label);
    const data = topResults.map(r => +(r.confidence * 100).toFixed(2));
    const bg = labels.map((lbl, i) => (i === 0) ? (match ? 'rgba(10,138,58,0.85)' : 'rgba(214,69,69,0.85)') : 'rgba(54,120,200,0.75)');

    createChart(canvas, labels, data, bg);
  } catch (e) {
    titleEl.textContent = 'Fehler bei Klassifikation';
    console.error(e);
  }
}
