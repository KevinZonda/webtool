import { evaluateRegex, type RegexRequest } from './regex'

self.onmessage = ({ data }: MessageEvent<RegexRequest>) => {
  try {
    self.postMessage(evaluateRegex(data))
  } catch {
    self.postMessage({ error: '表达式执行失败，请简化表达式或缩短文本。' })
  }
}
