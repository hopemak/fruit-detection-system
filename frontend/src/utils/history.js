const KEY = "recognition_history";

export function getHistory() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}

async function makeThumb(file) {
  const bmp = await createImageBitmap(file);
  const size = 96;
  const scale = size / Math.min(bmp.width, bmp.height);
  const w = bmp.width * scale;
  const h = bmp.height * scale;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d").drawImage(bmp, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL("image/jpeg", 0.7);
}

// Only call this with a REAL prediction returned by the backend.
export async function saveRecord(file, result) {
  const thumb = await makeThumb(file);
  const list = getHistory();
  list.unshift({
    id: Date.now(),
    thumb,
    prediction: result.prediction,
    confidence: result.confidence,
    date: new Date().toISOString(),
  });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  return list.slice(0, 30);
}
