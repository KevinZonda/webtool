export const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
export const zones = Array.from(new Set([
  localZone, 'UTC', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Tokyo', 'Asia/Singapore',
  'Europe/London', 'America/New_York', 'America/Los_Angeles',
  ...(Intl.supportedValuesOf?.('timeZone') ?? []),
]))
