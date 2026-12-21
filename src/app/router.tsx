import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { navigate } from './navigation'

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
  children: ReactNode
}

export const Link = ({ to, children, onClick, ...props }: LinkProps) => (
  <a
    href={`#${to.startsWith('/') ? to : `/${to}`}`}
    onClick={event => {
      onClick?.(event)
      if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.currentTarget.target !== '_blank' && !event.currentTarget.hasAttribute('download')) {
        event.preventDefault()
        navigate(to)
      }
    }}
    {...props}
  >
    {children}
  </a>
)
