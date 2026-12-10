import editorial from './editorial.json'

export const { identity, hero, essay, chapters, side_b: sideB, contact } = editorial

export const metadata = {
  title: `${identity.chineseName} · ${identity.name} | 十五年硬件现场`,
  description: hero.subhead,
  url: 'https://isoulfan.github.io/',
  domain: identity.domain,
  image: 'https://isoulfan.github.io/assets/og-cover.jpg',
}

export type Chapter = (typeof chapters)[number]
export type SideBObject = (typeof sideB.objects)[number]
