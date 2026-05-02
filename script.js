document.addEventListener('DOMContentLoaded', async () => {
  // Exclude the upload-preview from initial auto-classification
  const thumbWraps = Array.from(document.querySelectorAll('.thumb-wrap:not(.upload-preview)'));

  if (window.Chart && window.ChartDataLabels) {
    try { Chart.register(ChartDataLabels); } catch (e) { /* ignore if already registered */ }
  }

  let classifier;
  try {
    classifier = await ml5.imageClassifier('MobileNet');
  } catch (err) {
    console.error('Modell konnte nicht geladen werden', err);
    thumbWraps.forEach(w => {
      const title = w.querySelector('.resultTitle');
      if (title) title.textContent = 'Modell konnte nicht geladen werden';
    });
    return;
  }

  // Start classification for each thumbnail
  thumbWraps.forEach(initThumb);

  async function initThumb(thumbWrap) {
    const img = thumbWrap.querySelector('.thumb');
    const titleEl = thumbWrap.querySelector('.resultTitle');
    const statusEl = thumbWrap.querySelector('.resultStatus');
    const expectedEl = thumbWrap.querySelector('.expectedText');
    const canvas = thumbWrap.querySelector('.thumb-chart');

    titleEl.textContent = 'Warte auf Ergebnis...';
    expectedEl.textContent = 'Erwartet: ' + (img.dataset.expected || '—');

    let results;
    try {
      results = await classifier.classify(img);
    } catch (err) {
      titleEl.textContent = 'Fehler bei Klassifikation';
      console.error(err);
      return;
    }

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

    const bg = labels.map((lbl, i) => {
      if (i === 0) return match ? 'rgba(10,138,58,0.85)' : 'rgba(214,69,69,0.85)';
      return 'rgba(54,120,200,0.75)';
    });

    try {
      new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: { labels: labels, datasets: [{ label: 'Confidence %', data: data, backgroundColor: bg }] },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            datalabels: { color: '#fff', anchor: 'end', align: 'end', formatter: v => `${v}%` }
          },
          scales: { x: { ticks: { autoSkip: false } }, y: { beginAtZero: true, max: 100 } }
        }
      });
    } catch (e) {
      console.error('Chart konnte nicht erstellt werden', e);
    }
  }

  async function classifyImageElement(img, titleEl, statusEl, expectedEl, canvas) {
    if (!img || !titleEl || !statusEl || !canvas) return;
    if (!img.src) return;
    if (!img.complete || img.naturalWidth === 0) {
      await new Promise(resolve => { img.onload = () => resolve(); img.onerror = () => resolve(); });
    }
    titleEl.textContent = 'Warte auf Ergebnis...';
    try {
      const results = await classifier.classify(img);
      const top = results[0] || { label: 'Unbekannt', confidence: 0 };
      const labelText = `${top.label} — ${(top.confidence * 100).toFixed(1)}%`;
      // If expectedEl contains text, behave as before (compare expected vs top)
      const expectedText = (expectedEl && expectedEl.textContent || '').trim();
      // default
      let match = false;
      if (expectedText) {
        const expected = expectedText.toLowerCase();
        const topLabel = (top.label || '').toLowerCase();
        match = expected && (topLabel.includes(expected) || expected.includes(topLabel));
        statusEl.textContent = match ? 'Richtig' : 'Falsch';
        statusEl.classList.toggle('correct', !!match);
        statusEl.classList.toggle('incorrect', !match);
        titleEl.textContent = labelText;
      } else {
        // For uploaded images we don't know the expected label -> show label + confidence in title, clear status
        titleEl.textContent = labelText;
        statusEl.textContent = '';
        statusEl.classList.remove('correct', 'incorrect');
      }

      const topResults = results.slice(0, 5);
      const labels = topResults.map(r => r.label);
      const data = topResults.map(r => +(r.confidence * 100).toFixed(2));

      const bg = labels.map((lbl, i) => {
        if (i === 0) return match ? 'rgba(10,138,58,0.85)' : 'rgba(214,69,69,0.85)';
        return 'rgba(54,120,200,0.75)';
      });

      try {
        if (canvas._chart instanceof Chart) {
          try { canvas._chart.destroy(); } catch (e) {}
        }
        
        canvas.style.display = 'block';
        
        const chart = new Chart(canvas.getContext('2d'), {
          type: 'bar',
          data: { labels: labels, datasets: [{ label: 'Confidence %', data: data, backgroundColor: bg }] },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, datalabels: { color: '#fff', anchor: 'end', align: 'end', formatter: v => `${v}%` } },
            scales: { x: { ticks: { autoSkip: false } }, y: { beginAtZero: true, max: 100 } }
          }
        });
        canvas._chart = chart;
        if (previewWrap) previewWrap.classList.add('has-chart');
      } catch (e) {
        console.error('Chart konnte nicht erstellt werden', e);
      }
    } catch (err) {
      titleEl.textContent = 'Fehler bei Klassifikation';
      console.error(err);
    }
  }

  // Upload / Drag & Drop handlers
  const dropArea = document.getElementById('dropArea');
  const fileInput = document.getElementById('fileInput');
  const autoClassify = document.getElementById('autoClassify');
  const classifyBtn = document.getElementById('classifyBtn');
  const previewImg = document.getElementById('previewImg');
  const previewTitle = document.getElementById('previewTitle');
  const previewStatus = document.getElementById('previewStatus');
  const previewExpected = document.getElementById('previewExpected');
  const previewChart = document.getElementById('previewChart');
  const previewWrap = document.querySelector('.upload-preview');

  function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }
  ['dragenter','dragover','dragleave','drop'].forEach(evt => {
    dropArea.addEventListener(evt, preventDefaults, false);
  });

  ['dragenter','dragover'].forEach(evt => {
    dropArea.addEventListener(evt, () => dropArea.classList.add('dragover'), false);
  });
  ['dragleave','drop'].forEach(evt => {
    dropArea.addEventListener(evt, () => dropArea.classList.remove('dragover'), false);
  });

  dropArea.addEventListener('drop', handleDrop, false);
  fileInput.addEventListener('change', handleFiles, false);
  classifyBtn.addEventListener('click', () => {
    if (previewImg.src) classifyImageElement(previewImg, previewTitle, previewStatus, previewExpected, previewChart);
  });

  function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFile(files[0]);
  }

  function handleFiles(e) {
    const f = (e.target.files && e.target.files[0]);
    if (f) handleFile(f);
  }

  function handleFile(file) {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      previewImg.src = reader.result;
      if (previewWrap) previewWrap.classList.add('has-preview');
      if (previewChart) previewChart.style.display = 'none';
      previewTitle.textContent = 'Benutzerbild';
      previewExpected.textContent = '';
      previewStatus.textContent = '';
      const instr = dropArea.querySelector('.drop-instructions');
      if (instr) instr.textContent = file.name;
      if (autoClassify && autoClassify.checked) {
        setTimeout(() => classifyImageElement(previewImg, previewTitle, previewStatus, previewExpected, previewChart), 200);
      }
    };
    reader.readAsDataURL(file);
  }
});
