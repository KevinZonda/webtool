import { createMD5, createSHA1, createSHA256, createSHA512 } from 'hash-wasm'

const algorithms = {
  'MD5': createMD5,
  'SHA-1': createSHA1,
  'SHA-256': createSHA256,
  'SHA-512': createSHA512,
}

export type Digest = { name: string, value: string }

export async function hashData(data: string | Blob, signal?: AbortSignal, progress?: (percent: number) => void): Promise<Digest[]> {
  const blob = typeof data === 'string' ? new Blob([data]) : data
  const hashers = await Promise.all(Object.entries(algorithms).map(async ([name, create]) => ({
    name, hasher: await create(),
  })))

  // Bound peak memory even when a large file is selected.
  const chunkSize = 1024 * 1024
  for (let start = 0; start < blob.size; start += chunkSize) {
    signal?.throwIfAborted()
    const chunk = new Uint8Array(await blob.slice(start, start + chunkSize).arrayBuffer())
    signal?.throwIfAborted()
    for (const { hasher } of hashers) hasher.update(chunk)
    progress?.(Math.floor(100 * (start + chunk.length) / blob.size))
  }
  signal?.throwIfAborted()
  return hashers.map(({ name, hasher }) => ({ name, value: hasher.digest('hex') }))
}
