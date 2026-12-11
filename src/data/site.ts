import data from './sparks.json'

export const { site, categories, issues, entries } = data

export const latestIssue = issues[0]

export const metadata = {
  title: `${site.brand} | ${site.chineseName} · ${site.name}`,
  description: site.intro,
  url: site.url,
  domain: site.domain,
  image: 'https://isoulfan.github.io/assets/og-cover.jpg',
}

export type Category = (typeof categories)[number]
export type Issue = (typeof issues)[number]
export type SparkEntry = (typeof entries)[number]
