const units = { KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 }

export type FileSize = `${number}${keyof typeof units}`

/** "10MB" becomes a number of bytes. */
export function toBytes(size: FileSize) {
  const unit = size.slice(-2) as keyof typeof units
  return Number(size.slice(0, -2)) * units[unit]
}

/** A number of bytes becomes "60 KB" or "1.4 MB". */
export function formatFileSize(bytes: number) {
  if (bytes < units.MB) return `${Math.max(Math.round(bytes / units.KB), 1)} KB`
  const [unit, size] = bytes < units.GB ? ['MB', units.MB] : ['GB', units.GB]
  return `${Number((bytes / Number(size)).toFixed(1))} ${unit}`
}
