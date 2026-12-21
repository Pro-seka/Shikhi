// What people type becomes plain digits: Bangla digits (০-৯) to 0-9, spaces and dashes dropped, +88 / 0088 removed.
export const digits = (s) => String(s ?? '').replace(/[০-৯]/g, (c) => c.charCodeAt(0) - 0x09e6).replace(/\D/g, '')
export const cleanPhone = (s) => digits(s).replace(/^(?:00)?88(?=01)/, '')
export const okPhone = (s) => /^01[3-9]\d{8}$/.test(cleanPhone(s))
