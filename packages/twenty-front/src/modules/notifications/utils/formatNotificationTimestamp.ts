const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export const isIsoNotificationTimestamp = (value: string): boolean => {
  if (!ISO_TIMESTAMP_PATTERN.test(value)) {
    return false;
  }

  return Number.isFinite(Date.parse(value));
};

export const formatNotificationTimestamp = (
  value: string,
  locale?: string,
): string => {
  if (!isIsoNotificationTimestamp(value)) {
    return value;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value));
  } catch {
    return value;
  }
};
