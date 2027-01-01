import { createContext, useContext, type ComponentType } from 'react'
import type { SidebarLinkProps } from '../components/Sidebar/Sidebar'

/** A router's link, wrapped to take an `href`. The same type as the Sidebar's `renderLink`. */
export type LinkComponent = ComponentType<SidebarLinkProps>

const LinkContext = createContext<LinkComponent | undefined>(undefined)

/** `AppShell` provides its `renderLink` here, so the parts on its pages open pages the same way without being told. */
export const LinkProvider = LinkContext.Provider

/** The link to render: the component's own `renderLink`, else the shell's, else a plain `<a>`. */
export const useLinkComponent = (own: LinkComponent | undefined): LinkComponent | 'a' => {
  const shell = useContext(LinkContext)
  return own ?? shell ?? 'a'
}
