import { renderFormula, type FormulaRequest } from './latex'

self.onmessage = ({ data }: MessageEvent<FormulaRequest>) => {
  try {
    self.postMessage(renderFormula(data))
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message.slice(0, 240) : '请检查公式语法。' })
  }
}
