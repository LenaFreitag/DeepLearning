import { createChart, destroyChart } from './charts.js';
import { classifyImage } from './model.js';

export function initUploader(classifier) {
  const dropArea = document.getElementById('dropArea');
  const fileInput = document.getElementById('fileInput');
  const classifyBtn = document.getElementById('classifyBtn');
  const resetBtn = document.getElementById('resetBtn');
  const previewImg = document.getElementById('previewImg');
  const previewTitle = document.getElementById('previewTitle');
  const previewStatus = document.getElementById('previewStatus');
  const previewChart = document.getElementById('previewChart');
  const previewWrap = document.querySelector('.upload-preview');

  if (classifyBtn) classifyBtn.disabled = true;

  function updateClassifyButtonState() {
    if (!classifyBtn) return;
    const hasValidImage = !!(previewImg && previewImg.src && previewImg.naturalWidth && previewImg.naturalWidth > 0);
    classifyBtn.disabled = !hasValidImage;
  }

  function validateFile(file, { minW = 20, minH = 20 } = {}) {
    return new Promise((resolve, reject) => {
      if (!file) return reject('Keine Datei ausgewählt');
      if (!file.type || !file.type.startsWith('image/')) return reject('Datei ist kein Bild');

      const img = new Image();
      const url = URL.createObjectURL(file);
      let cleaned = false;
      function cleanup() { if (!cleaned) { cleaned = true; URL.revokeObjectURL(url); } }

      img.onload = () => {
        cleanup();
        if (img.naturalWidth < minW || img.naturalHeight < minH) {
          return reject('Bildauflösung zu gering (mind. ' + minW + '×' + minH + ')');
        }
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = () => { cleanup(); reject('Bild konnte nicht geladen werden (korrupt oder nicht unterstützt)'); };
      img.src = url;
    });
  }

  function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }
  ['dragenter','dragover','dragleave','drop'].forEach(evt => dropArea.addEventListener(evt, preventDefaults, false));
  ['dragenter','dragover'].forEach(evt => dropArea.addEventListener(evt, () => dropArea.classList.add('dragover'), false));
  ['dragleave','drop'].forEach(evt => dropArea.addEventListener(evt, () => dropArea.classList.remove('dragover'), false));

  dropArea.addEventListener('drop', handleDrop, false);
  fileInput.addEventListener('change', handleFiles, false);

  classifyBtn.addEventListener('click', async () => {
    if (classifyBtn && classifyBtn.disabled) return;
    if (!previewImg.src) return;
    classifyBtn.disabled = true;
    try {
      const results = await classifyImage(classifier, previewImg);
      const top = results[0] || { label: 'Unbekannt', confidence: 0 };
      previewTitle.textContent = `${top.label} — ${(top.confidence*100).toFixed(1)}%`;

      const topResults = results.slice(0,5);
      const labels = topResults.map(r => r.label);
      const data = topResults.map(r => +(r.confidence*100).toFixed(2));
      const bg = labels.map((lbl,i) => (i===0) ? 'rgba(54,120,200,0.85)' : 'rgba(54,120,200,0.75)');

      createChart(previewChart, labels, data, bg);
      classifyBtn.style.display = 'none';
      resetBtn.style.display = 'inline-block';
    } catch (e) {
      previewTitle.textContent = 'Fehler bei Klassifikation';
      console.error(e);
    } finally {
      classifyBtn.disabled = false;
    }
  });

  resetBtn.addEventListener('click', resetPreview);

  // ensure button state is correct on init
  updateClassifyButtonState();

  function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (!files || files.length === 0) {
      previewTitle.textContent = 'Keine Datei';
      previewStatus.textContent = 'Bitte ziehe ein Bild (JPG/PNG) hierher';
      previewStatus.classList.add('incorrect');
      return;
    }
    handleFile(files[0]);
  }

  function handleFiles(e) {
    const f = (e.target.files && e.target.files[0]);
    if (!f) {
      previewTitle.textContent = 'Keine Datei';
      previewStatus.textContent = 'Bitte wähle ein Bild (JPG/PNG)';
      previewStatus.classList.add('incorrect');
      return;
    }
    handleFile(f);
  }

  function handleFile(file) {
    if (!file) {
      previewTitle.textContent = 'Keine Datei';
      previewStatus.textContent = 'Bitte wähle ein Bild (JPG/PNG)';
      previewStatus.classList.add('incorrect');
      classifyBtn.disabled = true;
      resetBtn.style.display = 'inline-block';
      return;
    }
    // validate first
    validateFile(file).then(() => {
      const reader = new FileReader();
      reader.onload = () => {
        previewImg.src = reader.result;
        previewImg.onload = () => { updateClassifyButtonState(); previewImg.onload = null; };
        if (previewWrap) previewWrap.classList.add('has-preview');
        if (previewChart) previewChart.style.display = 'none';
        previewTitle.textContent = 'Lasse dein Bild vom Modell klassifizieren';
        
        previewStatus.textContent = file.name || '';
        previewStatus.classList.remove('incorrect');
        const instr = dropArea.querySelector('.drop-instructions');
        if (instr) instr.style.display = 'none';
        classifyBtn.style.display = 'inline-block';
        
        updateClassifyButtonState();
        resetBtn.style.display = 'none';
      };
      reader.readAsDataURL(file);
    }).catch(errMsg => {
      previewTitle.textContent = 'Ungültige Datei';
      previewStatus.textContent = (file && file.name ? file.name + ' — ' : '') + errMsg;
      previewStatus.classList.add('incorrect');
      
      try { previewImg.src = ''; } catch (e) {}
      if (previewChart) {
        try { destroyChart(previewChart); } catch (e) {}
        previewChart.style.display = 'none';
      }
      classifyBtn.style.display = 'inline-block';
      classifyBtn.disabled = true;
      updateClassifyButtonState();
      resetBtn.style.display = 'inline-block';
      const instr = dropArea.querySelector('.drop-instructions');
      if (instr) instr.style.display = '';
    });
  }

  function resetPreview() {
    destroyChart(previewChart);
    previewImg.src = '';
    if (previewWrap) previewWrap.classList.remove('has-preview', 'has-chart');
    previewChart.style.display = 'none';
    previewTitle.textContent = 'Lasse dein Bild klassifizieren';
    previewStatus.textContent = '';
    const instr = dropArea.querySelector('.drop-instructions');
    if (instr) { instr.style.display = ''; instr.textContent = 'Ziehe ein Bild hierher oder klicke zum Auswählen'; }
    classifyBtn.style.display = 'inline-block';
    resetBtn.style.display = 'none';
    updateClassifyButtonState();
  }
}
