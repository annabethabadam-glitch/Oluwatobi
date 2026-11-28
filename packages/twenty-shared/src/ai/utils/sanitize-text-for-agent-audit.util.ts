const DEFAULT_MAX_AUDIT_TEXT_LENGTH = 240;

const INVISIBLE_UNICODE_CONTROLS_REGEX =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;

const SECRET_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9._~+/=-]+/gi,
  /Basic\s+[A-Za-z0-9+/=]{8,}/gi,
  /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{10,}\b/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{12,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{16,}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/gi,
  /\b(api[_-]?key|token|secret|password|authorization|client[_-]?secret)\s*[:=]\s*[^\s,;]+/gi,
];

export const sanitizeTextForAgentAudit = (
  input: string | null | undefined,
  maxLength = DEFAULT_MAX_AUDIT_TEXT_LENGTH,
): string => {
  if (!input) {
    return '';
  }

  let sanitized = input
    .replace(INVISIBLE_UNICODE_CONTROLS_REGEX, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const pattern of SECRET_PATTERNS) {
    sanitized = sanitized.replace(pattern, (match, keyName?: string) =>
      keyName ? `${keyName}=[REDACTED]` : '[REDACTED]',
    );
  }

  if (maxLength > 0 && sanitized.length > maxLength) {
    return `${sanitized.slice(0, Math.max(0, maxLength - 3))}...`;
  }

  return sanitized;
};
