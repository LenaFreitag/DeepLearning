// Lädt das Modell und bietet eine kleine Wrapper-Funktion zur Klassifikation
export async function loadModel() {
  if (!window.ml5) throw new Error('ml5 ist nicht geladen');
  return await ml5.imageClassifier('MobileNet');
}

export async function classifyImage(classifier, img) {
  if (!classifier) throw new Error('Kein Classifier');
  return await classifier.classify(img);
}
