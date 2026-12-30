/** Shared by the stories. */
import { photos } from '../Avatar/example-photo'
import { AvatarListing } from '../Avatar/AvatarListing'
import { IconButton } from '../IconButton/IconButton'
import { AccountButton } from './AccountButton'
import type { FloatingMenuLink } from './FloatingMenu'
import { LogoLink } from './LogoLink'
import { Sidebar, type SidebarProps } from './Sidebar'

export const mainLinks: FloatingMenuLink[] = [
  { label: 'Home', href: '#home', icon: 'home', current: true },
  { label: 'About', href: '#about', icon: 'info' },
  { label: 'Services', href: '#services', icon: 'apps' },
  { label: 'Contact', href: '#contact', icon: 'mail' },
]

export const sidebarItems: SidebarProps['items'] = [
  { label: 'Home', href: '#space', icon: 'home', current: true },
  { label: 'Analytics', href: '#analytics', icon: 'analytics' },
  {
    label: 'Recordings',
    icon: 'microphone',
    items: [
      { label: 'Business', href: '#business' },
      { label: 'School', href: '#school' },
      { label: 'Friends', href: '#friends' },
      { label: 'Family', href: '#family' },
    ],
  },
  { label: 'Favorites', href: '#favorites', icon: 'favorite' },
  { label: 'Files', href: '#files', icon: 'folder' },
  { label: 'Notifications', href: '#notifications', icon: 'notifications' },
  { label: 'Calendar', href: '#calendar', icon: 'calendar' },
]

export const footerLinks = [
  { label: 'Accessibility', href: '#accessibility' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
]

export const logo = <LogoLink aria-label="wA11y.io home" href="#home" />

export const tools = (
  <>
    <IconButton icon="notifications" type="ghost" tooltipPosition="bottom" aria-label="Notifications, 3 new" />
    <AccountButton
      name="Ada Holm"
      photo={photos.ada}
      items={[
        { label: 'Settings', onSelect: () => {} },
        { label: 'Sign out', onSelect: () => {} },
      ]}
    />
  </>
)

/** For pages with no Floating Menu: the main links come first, and no page is the current one. */
export const mobileMenuWithMainLinks = (
  <>
    <Sidebar
      items={[...mainLinks, ...sidebarItems.slice(1)].map((item) => ('href' in item ? { ...item, current: false } : item))}
      label="Main and your space"
      canResize={false}
    />
    <AvatarListing name="Ada Holm" photo={photos.ada} description="Your account" size={32} href="#account" />
  </>
)

export const mobileMenu = (
  <>
    <Sidebar items={sidebarItems} canResize={false} />
    <AvatarListing name="Ada Holm" photo={photos.ada} description="Your account" size={32} href="#account" />
  </>
)
