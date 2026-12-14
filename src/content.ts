import { t } from './i18n'

export type Vec3 = [number, number, number]

export type ChatMessage =
  | { from: 'you' | 'sid'; text: string }
  | { from: 'sid'; card: { icon: string; tone: Tone; title: string; detail: string; action: string } }

export type Tone = 'brand' | 'teal' | 'sun'

export type Scene = {
  id: string
  /** Key into ART; null for the closing overview shot. */
  art: string | null
  pos: Vec3
  /** Camera offset from `pos`. */
  off: Vec3
  label: string
  title: string
  body: string
  /** Text on the floating message above the island. */
  bubble?: string
  chat?: ChatMessage[]
}

export const BRAND = {
  name: 'Sideby',
  assistant: 'Sid',
  tagline: t('tagline'),
  description: t('meta.description'),
}

export const SCENES: Scene[] = [
  {
    id: 'square',
    art: 'square',
    pos: [0, 0, 4],
    off: [0, 8, 17],
    label: t('scenes.square.label'),
    title: t('scenes.square.title'),
    body: t('scenes.square.body'),
    bubble: t('scenes.square.bubble'),
  },
  {
    id: 'borrow',
    art: 'borrow',
    pos: [-16, 0, -9],
    off: [-4.5, 4.2, 9],
    label: t('scenes.borrow.label'),
    title: t('scenes.borrow.title'),
    body: t('scenes.borrow.body'),
    bubble: t('scenes.borrow.bubble'),
    chat: [
      { from: 'you', text: t('scenes.borrow.request') },
      { from: 'sid', text: t('scenes.borrow.response') },
      {
        from: 'sid',
        card: { icon: '🛠️', tone: 'brand', title: t('scenes.borrow.card'), detail: t('scenes.borrow.detail'), action: t('scenes.borrow.action') },
      },
    ],
  },
  {
    id: 'give',
    art: 'give',
    pos: [15, 0, -14],
    off: [5, 4.6, 9],
    label: t('scenes.give.label'),
    title: t('scenes.give.title'),
    body: t('scenes.give.body'),
    bubble: t('scenes.give.bubble'),
    chat: [
      { from: 'you', text: t('scenes.give.request') },
      { from: 'sid', text: t('scenes.give.response') },
      {
        from: 'sid',
        card: { icon: '🪑', tone: 'teal', title: t('scenes.give.card'), detail: t('scenes.give.detail'), action: t('scenes.give.action') },
      },
    ],
  },
  {
    id: 'workshop',
    art: 'workshop',
    pos: [-1, 0, -29],
    off: [0.5, 4.6, 9.5],
    label: t('scenes.workshop.label'),
    title: t('scenes.workshop.title'),
    body: t('scenes.workshop.body'),
    bubble: t('scenes.workshop.bubble'),
    chat: [
      { from: 'you', text: t('scenes.workshop.request') },
      { from: 'sid', text: t('scenes.workshop.response') },
      {
        from: 'sid',
        card: { icon: '🚲', tone: 'sun', title: t('scenes.workshop.card'), detail: t('scenes.workshop.detail'), action: t('scenes.workshop.action') },
      },
    ],
  },
  {
    id: 'cleanup',
    art: 'cleanup',
    pos: [-17, 0, -34],
    off: [-4.5, 4.6, 9],
    label: t('scenes.cleanup.label'),
    title: t('scenes.cleanup.title'),
    body: t('scenes.cleanup.body'),
    bubble: t('scenes.cleanup.bubble'),
    chat: [
      { from: 'you', text: t('scenes.cleanup.request') },
      { from: 'sid', text: t('scenes.cleanup.response') },
      {
        from: 'sid',
        card: { icon: '🧹', tone: 'teal', title: t('scenes.cleanup.card'), detail: t('scenes.cleanup.detail'), action: t('scenes.cleanup.action') },
      },
    ],
  },
  {
    id: 'movein',
    art: 'movein',
    pos: [15, 0, -37],
    off: [5, 4.6, 9],
    label: t('scenes.movein.label'),
    title: t('scenes.movein.title'),
    body: t('scenes.movein.body'),
    bubble: t('scenes.movein.bubble'),
    chat: [
      { from: 'you', text: t('scenes.movein.request') },
      { from: 'sid', text: t('scenes.movein.response') },
      {
        from: 'sid',
        card: { icon: '👋', tone: 'brand', title: t('scenes.movein.card'), detail: t('scenes.movein.detail'), action: t('scenes.movein.action') },
      },
    ],
  },
  {
    id: 'join',
    art: null,
    pos: [0, 0, -12],
    off: [0, 26, 30],
    label: t('scenes.join.label'),
    title: t('scenes.join.title'),
    body: t('scenes.join.body'),
  },
]
