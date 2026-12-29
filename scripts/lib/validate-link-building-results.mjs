export const ALLOWED_STATUSES = ['success', 'pending', 'rejected', 'failed', 'skipped', 'candidate'];
export const ALLOWED_LINK_RELS = ['', 'dofollow', 'nofollow', 'ugc', 'sponsored'];
export const REQUIRED_FIELDS = ['timestamp', 'site_url', 'donor_type', 'action', 'target_url', 'status'];

const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

function isAbsoluteHttpUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function validateResults(data) {
  const errors = [];
  if (!Array.isArray(data)) {
    return ['Root value must be an array'];
  }

  data.forEach((record, index) => {
    const prefix = `Record #${index + 1}`;
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      errors.push(`${prefix}: must be an object`);
      return;
    }
    for (const field of REQUIRED_FIELDS) {
      if (record[field] === undefined || record[field] === null || String(record[field]).trim() === '') {
        errors.push(`${prefix}: missing required field "${field}"`);
      }
    }
    if (record.timestamp && !ISO_UTC.test(record.timestamp)) {
      errors.push(`${prefix}: timestamp must be ISO-8601 UTC (YYYY-MM-DDTHH:MM:SSZ)`);
    }
    if (record.site_url && !isAbsoluteHttpUrl(record.site_url)) {
      errors.push(`${prefix}: site_url must be an absolute http(s) URL`);
    }
    if (record.target_url && !isAbsoluteHttpUrl(record.target_url)) {
      errors.push(`${prefix}: target_url must be an absolute http(s) URL`);
    }
    if (record.posted_url !== undefined && record.posted_url !== '' && !isAbsoluteHttpUrl(record.posted_url)) {
      errors.push(`${prefix}: posted_url must be empty or an absolute http(s) URL`);
    }
    if (record.status !== undefined && !ALLOWED_STATUSES.includes(record.status)) {
      errors.push(`${prefix}: invalid status "${record.status}"`);
    }
    if (record.link_rel !== undefined && !ALLOWED_LINK_RELS.includes(record.link_rel)) {
      errors.push(`${prefix}: invalid link_rel "${record.link_rel}"`);
    }
    if (
      record.http_status !== undefined &&
      record.http_status !== null &&
      !(Number.isInteger(record.http_status) && record.http_status >= 100 && record.http_status <= 599)
    ) {
      errors.push(`${prefix}: http_status must be null or an HTTP status code`);
    }
    if (
      record.relevance_score !== undefined &&
      record.relevance_score !== null &&
      !(typeof record.relevance_score === 'number' && record.relevance_score >= 0 && record.relevance_score <= 10)
    ) {
      errors.push(`${prefix}: relevance_score must be null or a number from 0 to 10`);
    }
  });

  return errors;
}

export function summarizeResults(data) {
  const byStatus = {};
  const byRel = {};
  for (const record of Array.isArray(data) ? data : []) {
    byStatus[record.status] = (byStatus[record.status] || 0) + 1;
    const rel = record.link_rel || 'unset';
    byRel[rel] = (byRel[rel] || 0) + 1;
  }
  return { total: Array.isArray(data) ? data.length : 0, byStatus, byRel };
}
