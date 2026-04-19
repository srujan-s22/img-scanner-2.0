/**
 * Normalizes any backend response into a predictable shape.
 * The UI should always receive the same structure regardless of
 * what the backend actually responded with.
 */

export function normalizeStudentResponse(data) {
  if (!data) return getEmptyStudentResult();

  // Handle the LLM wrapping its output in a random top-level key
  const inner = data.data || data;

  return {
    success: !!inner.success,
    module: inner.module || 'student',
    fileName: inner.fileName || 'Unknown file',
    summary: inner.summary || '',
    keyPoints: safeArray(inner.keyPoints || inner.key_points),
    questions: safeArray(inner.questions || inner.study_questions),
    extractedText: inner.extractedText || inner.rawText || '',
    cleanedText: inner.cleanedText || '',
    rawModelOutput: inner.rawModelOutput || '',
    metadata: inner.metadata || {},
    recommendation: null,
    errorMessage: inner.message || '',
  };
}

export function normalizeMedicalResponse(data) {
  if (!data) return getEmptyMedicalResult();

  const inner = data.data || data;

  return {
    success: !!inner.success,
    module: inner.module || 'medical',
    fileName: inner.fileName || 'Unknown file',
    summary: inner.summary || '',
    findings: safeArray(inner.findings).map(normalizeFinding),
    warnings: safeArray(inner.warnings || inner.recommendations),
    extractedText: inner.extractedText || inner.rawText || '',
    cleanedText: inner.cleanedText || '',
    rawModelOutput: inner.rawModelOutput || '',
    metadata: inner.metadata || {},
    recommendation: inner.recommendation || null,
    errorMessage: inner.message || '',
  };
}

function normalizeFinding(f) {
  if (typeof f === 'string') {
    return { label: 'Finding', value: f, status: 'unknown', note: '' };
  }
  return {
    label: f.label || f.name || 'Finding',
    value: f.value || '',
    status: f.status || 'unknown',
    note: f.note || '',
  };
}

function safeArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) return [val];
  return [];
}

export function getEmptyStudentResult() {
  return {
    success: false,
    module: 'student',
    fileName: '',
    summary: '',
    keyPoints: [],
    questions: [],
    extractedText: '',
    cleanedText: '',
    rawModelOutput: '',
    metadata: {},
    recommendation: null,
    errorMessage: '',
  };
}

export function getEmptyMedicalResult() {
  return {
    success: false,
    module: 'medical',
    fileName: '',
    summary: '',
    findings: [],
    warnings: [],
    extractedText: '',
    cleanedText: '',
    rawModelOutput: '',
    metadata: {},
    recommendation: null,
    errorMessage: '',
  };
}
