import type { DetailedHTMLProps, HTMLAttributes } from 'react'
type El = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'ai-menu': El & { chat?: string; research?: string }
      'app-cover': El & { src?: string }
    }
  }
}
