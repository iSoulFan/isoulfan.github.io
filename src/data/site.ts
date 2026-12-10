import editorial from './editorial.json'

export const {
  hero, metrics, career, works, capabilities, dialogue, lab, manifesto, card, navigation, ui, opticalCoordinates,
} = editorial

const cameraLab = lab.items.find(({ id }) => id === 'purrcam')
const modelLab = lab.items.find(({ id }) => id === 'ai_craft')
if (!cameraLab?.captures || !modelLab?.lenses) {
  throw new Error('Lab editorial data is incomplete')
}
export const purrcam = { ...cameraLab, captures: cameraLab.captures }
export const aiCraft = { ...modelLab, lenses: modelLab.lenses }

export const identity = { ...editorial.identity, email: 'fanlinjia@outlook.com' }

export interface ImageAsset {
  file: string
  alt: string
  width: number
  height: number
}

function photograph(file: string, alt: string, width = 1600, height = 900): ImageAsset {
  return { file, alt, width, height }
}

const alt = editorial.imageDescriptions

export const heroImage = photograph('hero-sculpture-optics', editorial.metadata.imageAlt)

export const workImages: Readonly<Record<string, ImageAsset>> = {
  one: photograph('work-memomind-one', alt.one, 1344, 756),
  g1: photograph('work-memomind-g1', alt.g1, 1344, 756),
  screen: photograph('work-floating-screen', alt.screen),
  audio: photograph('work-dolby-audio', alt.audio),
  movin: photograph('work-movin-lamp', alt.movin),
  keynote: photograph('work-keynote-stage', alt.keynote),
}

export const purrcamImages = {
  camera: photograph('lab-purrcam-camera', alt.camera, 1152, 864),
  cats: photograph('lab-purrcam-cats', alt.cats, 1152, 864),
}

export type Work = (typeof works)[number]
export type BlueprintPoint = Work['blueprint'][number]
