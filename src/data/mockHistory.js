/**
 * History data and localStorage helpers.
 * All analyses are stored under the key 'imgscanner-history'.
 * Uses safe storage utilities to guard against quota and corruption issues.
 */

import { safeGetJSON, safeSetJSON, safeRemoveItem } from '../utils/storageUtils';

const STORAGE_KEY = 'imgscanner-history';
const MAX_HISTORY_ITEMS = 100; // prevent unbounded growth

// Seed data shown on first visit
export const SEED_HISTORY = [
  {
    id: 'demo-1',
    type: 'student',
    fileName: 'biology_notes_ch5.jpg',
    date: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    status: 'completed',
    preview: 'Photosynthesis overview — light reactions, Calvin cycle, chloroplast structure.',
  },
  {
    id: 'demo-2',
    type: 'medical',
    fileName: 'blood_test_results.png',
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    status: 'completed',
    preview: 'CBC panel — WBC slightly elevated at 12.3, CRP 8.5 mg/L flagged.',
  },
  {
    id: 'demo-3',
    type: 'student',
    fileName: 'chemistry_lecture_notes.jpg',
    date: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    status: 'completed',
    preview: 'Organic chemistry — functional groups, nomenclature rules, reaction types.',
  },
  {
    id: 'demo-4',
    type: 'medical',
    fileName: 'xray_report_chest.png',
    date: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    status: 'completed',
    preview: 'Chest X-ray — no acute findings, heart size normal, clear lung fields.',
  },
  {
    id: 'demo-5',
    type: 'student',
    fileName: 'physics_mechanics_p3.jpg',
    date: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    status: 'completed',
    preview: "Newton's laws of motion — free body diagrams, friction, inclined planes.",
  },
  {
    id: 'demo-6',
    type: 'medical',
    fileName: 'lipid_panel_q1.png',
    date: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
    status: 'completed',
    preview: 'Lipid panel — LDL 142 mg/dL (borderline high), HDL 52 mg/dL, triglycerides normal.',
  },
];

/**
 * Loads history from localStorage. Seeds with demo data on first run.
 * Safely handles corrupted or invalid JSON.
 */
export function loadHistory() {
  const parsed = safeGetJSON(STORAGE_KEY, null);

  if (Array.isArray(parsed) && parsed.length > 0) {
    // Validate each entry has at minimum an id
    return parsed.filter(item => item && typeof item.id !== 'undefined');
  }

  // First visit or corrupted — seed
  safeSetJSON(STORAGE_KEY, SEED_HISTORY);
  return [...SEED_HISTORY];
}

/**
 * Saves a new analysis entry to history (prepend).
 * Prevents duplicate IDs and caps total size.
 */
export function addToHistory(entry) {
  if (!entry || !entry.id) return loadHistory();

  const history = loadHistory();

  // Deduplicate by id
  const filtered = history.filter(item => item.id !== entry.id);
  filtered.unshift(entry);

  // Cap to max size
  const capped = filtered.slice(0, MAX_HISTORY_ITEMS);
  safeSetJSON(STORAGE_KEY, capped);
  return capped;
}

/**
 * Removes a single entry by id.
 */
export function removeFromHistory(id) {
  const history = loadHistory().filter((item) => item.id !== id);
  safeSetJSON(STORAGE_KEY, history);
  return history;
}

/**
 * Clears all history.
 */
export function clearAllHistory() {
  safeRemoveItem(STORAGE_KEY);
  return [];
}

/**
 * Format an ISO date string into a human-friendly relative time.
 */
export function formatRelativeDate(iso) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Unknown date';
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Unknown date';
  }
}

/**
 * Format an ISO date string into a full readable date.
 */
export function formatFullDate(iso) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Unknown date';
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Unknown date';
  }
}
