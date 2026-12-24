export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename
  link.href = url
  try {
    link.click()
  } finally {
    // Give the browser time to start reading before releasing the URL.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
