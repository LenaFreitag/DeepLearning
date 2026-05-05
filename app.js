import { loadModel } from './model.js';
import { initGallery } from './gallery.js';
import { initUploader } from './uploader.js';

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const classifier = await loadModel();
    initGallery(classifier);
    initUploader(classifier);
  } catch (e) {
    console.error('Fehler beim Starten der App', e);
  }
});
