const STORAGE_KEY = 'agrivision-scan-history';

function getAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(scans) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scans));
}

/** Add a new scan record. Returns the saved record with generated id. */
export function addScan({ crop, disease, severity, confidence, part, imageData, prediction, kbMatch }) {
  const scans = getAll();
  const record = {
    id: Date.now(),
    crop: crop || 'Unknown',
    disease: disease || 'Unknown',
    severity: severity || 'Unknown',
    confidence: confidence || 0,
    part: part || 'Leaf',
    date: new Date().toISOString().slice(0, 10),
    imageData: imageData || null,       // base64 thumbnail (optional, can be large)
    prediction: prediction || null,     // full AI prediction object
    kbMatch: kbMatch || null,           // KB match data
  };
  scans.unshift(record); // newest first
  // Keep max 100 entries to avoid localStorage overflow
  if (scans.length > 100) scans.length = 100;
  save(scans);
  return record;
}

/** Get all scan records, newest first */
export function getScanHistory() {
  return getAll();
}

/** Get a single scan by id */
export function getScanById(id) {
  return getAll().find(s => s.id === Number(id));
}

/** Delete a scan record by id */
export function deleteScan(id) {
  const scans = getAll().filter(s => s.id !== Number(id));
  save(scans);
  return scans;
}

/** Clear all scan history */
export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Get summary stats computed from real history */
export function getStats() {
  const scans = getAll();
  const total = scans.length;
  const diseased = scans.filter(s => s.severity !== 'Healthy' && s.disease !== 'Healthy').length;
  const healthy = total > 0 ? Math.round(((total - diseased) / total) * 100) : 0;
  const avgConfidence = total > 0 ? Math.round(scans.reduce((sum, s) => sum + (s.confidence || 0), 0) / total * 10) / 10 : 0;
  return { total, diseased, healthy, avgConfidence };
}
