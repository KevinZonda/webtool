export function validateText(text: string) {
  // In Unicode mode the range only matches unpaired UTF-16 surrogates.
  if (/[\uD800-\uDFFF]/u.test(text)) throw new Error('存在未配对的 UTF-16 代理项，请检查转义序列。')
  return text
}
