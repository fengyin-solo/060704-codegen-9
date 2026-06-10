export enum DiaryState {
  SCHEDULED = 'scheduled',
  FRESH = 'fresh',
  ROTTING = 'rotting',
  ROTTED = 'rotted',
  DYING = 'dying',
  DEAD = 'dead'
}

export const STATE_NAMES: Record<DiaryState, string> = {
  [DiaryState.SCHEDULED]: '待发布',
  [DiaryState.FRESH]: '新鲜',
  [DiaryState.ROTTING]: '烂中',
  [DiaryState.ROTTED]: '已烂',
  [DiaryState.DYING]: '快死',
  [DiaryState.DEAD]: '死了'
}

export const STATE_COLORS: Record<DiaryState, string> = {
  [DiaryState.SCHEDULED]: '#60a5fa',
  [DiaryState.FRESH]: '#39ff14',
  [DiaryState.ROTTING]: '#ff6b35',
  [DiaryState.ROTTED]: '#6b3fa0',
  [DiaryState.DYING]: '#ff0040',
  [DiaryState.DEAD]: '#000000'
}

export const STATE_ORDER: DiaryState[] = [
  DiaryState.SCHEDULED,
  DiaryState.FRESH,
  DiaryState.ROTTING,
  DiaryState.ROTTED,
  DiaryState.DYING,
  DiaryState.DEAD
]

export enum ItemRarity {
  COMMON = 'common',
  RARE = 'rare',
  EPIC = 'epic'
}

export const RARITY_NAMES: Record<ItemRarity, string> = {
  [ItemRarity.COMMON]: '低级',
  [ItemRarity.RARE]: '中级',
  [ItemRarity.EPIC]: '高级'
}

export const RARITY_COLORS: Record<ItemRarity, string> = {
  [ItemRarity.COMMON]: '#9ca3af',
  [ItemRarity.RARE]: '#3b82f6',
  [ItemRarity.EPIC]: '#ffd700'
}

export interface DiaryContent {
  text: string
  images?: string[]
}

export interface StateTransition {
  from: DiaryState
  to: DiaryState
  condition: (diary: Diary, elapsed: number) => boolean
  onTransition?: (diary: Diary) => void
}

export interface DecayMethod {
  id: string
  name: string
  description: string
  version: string
  render: (
    ctx: CanvasRenderingContext2D,
    content: DiaryContent,
    decayLevel: number,
    params: Record<string, number>
  ) => void
  params: Record<string, { min: number; max: number; default: number }>
}

export interface DiaryType {
  id: string
  name: string
  extends?: string
  decayRate: number
  transitions: StateTransition[]
  deathEffect?: (diary: Diary) => void
  itemEffectModifiers: Record<string, number>
}

export interface Item {
  id: string
  name: string
  rarity: ItemRarity
  description: string
  icon: string
  effect: (diary: Diary) => Diary
  targetTypes: string[]
  effectiveness: Record<string, number>
}

export interface TombstoneStyle {
  id: string
  name: string
  render: (ctx: CanvasRenderingContext2D, diary: Diary) => void
}

export interface PipelineStep {
  methodId: string
  enabled: boolean
  params: Record<string, number>
  order: number
}

export interface DiarySchedule {
  publishAt: number | null
  decayStartAt: number | null
  autoArchiveAt: number | null
}

export interface Diary {
  id: string
  ownerId: string
  type: string
  title: string
  content: DiaryContent
  state: DiaryState
  frozen: boolean
  createdAt: number
  stateTimestamps: Record<DiaryState, number>
  pipeline: PipelineStep[]
  tombstone?: string
  isPublic: boolean
  schedule: DiarySchedule
  decayStartTime: number | null
}

export interface User {
  id: string
  name: string
  avatar?: string
  bio?: string
  isPublic: boolean
  tombstoneStyle: string
}

export interface Recipe {
  inputs: { itemId: string; count: number }[]
  output: { itemId: string; count: number }
}

export interface InventoryItem {
  itemId: string
  count: number
}

export enum ArchiveReason {
  DEAD = 'dead',
  DELETED = 'deleted',
  SCHEDULED_ARCHIVE = 'scheduled_archive'
}

export const ARCHIVE_REASON_NAMES: Record<ArchiveReason, string> = {
  [ArchiveReason.DEAD]: '自然死亡',
  [ArchiveReason.DELETED]: '用户删除',
  [ArchiveReason.SCHEDULED_ARCHIVE]: '定时撤回'
}

export interface RepairRecord {
  timestamp: number
  itemId: string
  itemName: string
  fromState: DiaryState
  toState: DiaryState
}

export interface ArchivedDiary {
  id: string
  diary: Diary
  archiveReason: ArchiveReason
  archivedAt: number
  lastRepairAt: number | null
  repairCount: number
  repairRecords: RepairRecord[]
}

export enum GalleryCategory {
  THEME = 'theme',
  STYLE = 'style',
  TIME = 'time'
}

export const GALLERY_CATEGORY_NAMES: Record<GalleryCategory, string> = {
  [GalleryCategory.THEME]: '主题展厅',
  [GalleryCategory.STYLE]: '风格展厅',
  [GalleryCategory.TIME]: '时间展厅'
}

export interface GallerySection {
  id: string
  name: string
  description: string
  icon: string
  category: GalleryCategory
  filter: (diary: Diary) => boolean
}

export interface GalleryHall {
  id: string
  name: string
  description: string
  icon: string
  sections: GallerySection[]
}

export interface Exhibit {
  diary: Diary
  authorName: string
  authorId: string
}

export enum TimePeriod {
  TODAY = 'today',
  WEEK = 'week',
  MONTH = 'month',
  SEASON = 'season',
  YEAR = 'year',
  ALL = 'all'
}

export const TIME_PERIOD_NAMES: Record<TimePeriod, string> = {
  [TimePeriod.TODAY]: '今日展品',
  [TimePeriod.WEEK]: '本周新品',
  [TimePeriod.MONTH]: '本月精选',
  [TimePeriod.SEASON]: '季度典藏',
  [TimePeriod.YEAR]: '年度珍藏',
  [TimePeriod.ALL]: '全部时光'
}

export interface TourStep {
  hallId: string
  sectionId: string
  order: number
  title: string
  description: string
  exhibitCount: number
}

export interface TourReward {
  itemId: string
  count: number
  name: string
  icon: string
  rarity: ItemRarity
}

export interface GalleryTourState {
  userId: string
  tourStarted: boolean
  tourCompleted: boolean
  currentStepIndex: number
  visitedSections: string[]
  unlockedRewards: string[]
  startedAt: number | null
  completedAt: number | null
}

export const TOUR_ROUTE: TourStep[] = [
  {
    hallId: 'theme-hall',
    sectionId: 'love-letters',
    order: 0,
    title: '情书廊',
    description: '探索那些在数字世界中慢慢腐烂的爱意，感受每一个像素承载的深情。',
    exhibitCount: 0
  },
  {
    hallId: 'theme-hall',
    sectionId: 'nightmares',
    order: 1,
    title: '梦魇厅',
    description: '踏入令人不安的梦境记录，在像素破碎处窥视潜意识的深渊。',
    exhibitCount: 0
  },
  {
    hallId: 'theme-hall',
    sectionId: 'everyday',
    order: 2,
    title: '日常馆',
    description: '欣赏平凡日子里的点滴记录，时间让这些普通的瞬间变得珍贵而模糊。',
    exhibitCount: 0
  },
  {
    hallId: 'style-hall',
    sectionId: 'blur-gallery',
    order: 3,
    title: '朦胧之境',
    description: '在模糊中寻找记忆的轮廓，如同隔着毛玻璃看过去的时光。',
    exhibitCount: 0
  },
  {
    hallId: 'style-hall',
    sectionId: 'wave-gallery',
    order: 4,
    title: '涟漪水域',
    description: '看文字在时间的水面上荡漾，形成美丽而忧伤的波纹。',
    exhibitCount: 0
  },
  {
    hallId: 'time-hall',
    sectionId: 'time-today',
    order: 5,
    title: '今日展品',
    description: '感受新鲜出炉的日记温度，此刻的真实尚未被时间侵蚀。',
    exhibitCount: 0
  },
  {
    hallId: 'time-hall',
    sectionId: 'time-all',
    order: 6,
    title: '全部时光',
    description: '纵览所有时光的集合，见证数字存在从新鲜到腐朽的完整生命周期。',
    exhibitCount: 0
  }
]

export const TOUR_REWARDS: TourReward[] = [
  {
    itemId: 'repairPatch_common',
    count: 3,
    name: '修复补丁',
    icon: '🩹',
    rarity: ItemRarity.COMMON
  },
  {
    itemId: 'timeCrystal_common',
    count: 2,
    name: '时间水晶',
    icon: '💎',
    rarity: ItemRarity.COMMON
  },
  {
    itemId: 'memoryFragment_common',
    count: 3,
    name: '记忆碎片',
    icon: '🧩',
    rarity: ItemRarity.COMMON
  },
  {
    itemId: 'repairPatch_rare',
    count: 1,
    name: '高级修复补丁',
    icon: '✨',
    rarity: ItemRarity.RARE
  }
]
