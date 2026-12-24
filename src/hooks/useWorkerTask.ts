import { useEffect, useRef, useState } from 'react'

interface WorkerTaskOptions {
  create: () => Worker
  delayMs: number
  timeoutMs: number
  timeoutMessage: string
  failureMessage: string
  reuse?: boolean
}

// Pass a memoized request (null to cancel) and a stable configuration.
// Only idle workers can be reused. Superseded work must stop even if it is CPU-bound.
export function useWorkerTask<Request, Response>(request: Request | null, options: WorkerTaskOptions) {
  const idle = useRef<Worker | null>(null)
  const [result, setResult] = useState<{ request: Request, data: Response | { error: string } }>()

  useEffect(() => () => {
    idle.current?.terminate()
    idle.current = null
  }, [options])

  useEffect(() => {
    setResult(undefined)
    if (request === null) return

    let worker: Worker | null = null
    let timeout: number
    function release(reuse = false) {
      clearTimeout(timeout)
      if (!worker) return
      worker.onmessage = worker.onerror = worker.onmessageerror = null
      if (reuse) idle.current = worker
      else worker.terminate()
      worker = null
    }

    const timer = window.setTimeout(() => {
      const fail = (error: string) => {
        release()
        setResult({ request, data: { error } })
      }
      try {
        worker = idle.current ?? options.create()
        idle.current = null
        worker.onmessage = (event: MessageEvent<Response>) => {
          release(options.reuse)
          setResult({ request, data: event.data })
        }
        worker.onerror = worker.onmessageerror = () => fail(options.failureMessage)
        timeout = window.setTimeout(() => fail(options.timeoutMessage), options.timeoutMs)
        worker.postMessage(request)
      } catch {
        fail(options.failureMessage)
      }
    }, options.delayMs)
    return () => {
      clearTimeout(timer)
      release()
    }
  }, [request, options])

  return result && result.request === request ? result.data : undefined
}
