import editorial from './editorial.json'

export const { hero, origin, works, dialogue, lab, manifesto, card } = editorial

const cameraLab = lab.items.find(({ id }) => id === 'purrcam')
const modelLab = lab.items.find(({ id }) => id === 'ai_craft')
const materialLab = lab.items.find(({ id }) => id === 'objects')
if (!cameraLab?.captures || !modelLab?.lenses || !materialLab?.materials) {
  throw new Error('Lab editorial data is incomplete')
}
export const purrcam = { ...cameraLab, captures: cameraLab.captures }
export const aiCraft = { ...modelLab, lenses: modelLab.lenses }
export const objects = { ...materialLab, materials: materialLab.materials }

export const identity = {
  name: 'iSoul Fan',
  chineseName: '范林佳',
  domain: 'isoulfan.com',
  email: 'ifanlinjia@gmail.com',
  github: 'https://github.com/iSoulFan',
}

export interface ImageAsset {
  file: string
  alt: string
  width: number
  height: number
}

function photograph(file: string, alt: string, width = 1344, height = 756): ImageAsset {
  return { file, alt, width, height }
}

export const heroImage = photograph('hero-sculpture-optics', '绿光穿过玄武岩与钛金属雕塑中的玻璃棱镜')

export const workImages: Record<string, ImageAsset> = {
  one: photograph('work-memomind-one', '镜片透出单绿光波导微光的 MemoMind One 眼镜'),
  g1: photograph('work-memomind-g1', '哑光钛金属方框眼镜置于玄武岩台面'),
  l1: photograph('work-memomind-l1', '带绿色指示灯的织物钛金属手环'),
  optics: photograph('work-optics-projector', '深色钛金属投影机与穿过暗室的银色光束'),
}

export const purrcamImages = {
  camera: photograph('lab-purrcam-camera', '配有金属拨盘的深绿色复古美喵相机', 1152, 864),
  cats: photograph('lab-purrcam-cats', '两只银渐层英短辣条和皮皮坐在玄武岩台面上', 1152, 864),
}

export const materialImages: Record<string, ImageAsset> = {
  titanium: photograph('lab-material-titanium', 'CNC 切削钛金属与滚花铝制旋钮的微距细节', 1280, 720),
  fabric: photograph('lab-material-fabric', '深色声学织物与钛金属倒角的微距细节', 1280, 720),
  glass: photograph('lab-material-glass', '镀膜镜片与折射绿光的光波导玻璃', 1280, 720),
}

export type Work = (typeof works)[number]
export type BlueprintPoint = Work['blueprint'][number]
