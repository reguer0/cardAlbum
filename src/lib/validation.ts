export const isString = (v: unknown): v is string => typeof v === 'string'
export const isNonEmptyString = (v: unknown): v is string => isString(v) && v.trim().length > 0
export const isEmail = (v: unknown): v is string => isString(v) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
