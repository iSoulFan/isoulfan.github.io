import editorial from './editorial.json'

export const { identity, hero, essay, chapters, side_b: collection, contact } = editorial

export const navigation = [
  { href: '#about', label: '人物' },
  { href: '#journey', label: '2011 → 2026' },
  { href: '#side-b', label: 'B 面私物' },
  { href: '#contact', label: '名片' },
] as const

export const metadata = {
  title: '范林佳 · iSoul Fan | 十五年硬件现场与随身器物志',
  description: hero.subhead,
  url: `https://${identity.domain}/`,
  domain: identity.domain,
  image: `https://${identity.domain}/assets/og-cover.jpg`,
}

export type Chapter = (typeof chapters)[number]
export type TapeSide = 'a' | 'b'
