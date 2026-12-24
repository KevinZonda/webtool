import type { ReactNode } from 'react'
import { ErrorMessage } from '@kevinzonda/design'

export function ToolError({ id, children }: { id?: string, children: ReactNode }) {
  return (
    <ErrorMessage id={id} className="warning" visuallyHiddenText="错误">
      <span role="alert">{children}</span>
    </ErrorMessage>
  )
}
