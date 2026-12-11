import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const NAME = 'context-vlammen'
const SCENE = 'vuur'

// Palet van de vlammen-artifact: nachtzwart, warm wit, gloeiend oranje.
const { theme, problems } = makeColors({
  label: 'Context in vlammen',
  only: 'dark',
  roles: { accent: '#ff7a1a', danger: '#e5484d', success: '#7fb069', warning: '#f2b03d', pro: '#d98cb3' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#07060a',
        'surface-1': '#120e10',
        'surface-2': '#181214',
        'surface-3': '#1c1517',
        'text-primary': '#f4e9df',
        'text-secondary': '#cdbdb1',
        'text-muted': '#a8958a',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE, glass: { blur: 22, tint: '#0c090a', opacity: 0.74 } },
}

// Contextgebruik (0-100) naar vuurniveau (0-1): onder 50% uit, bij 50% kleine
// vlammetjes, daarna steeds hoger tot wild vuur bij een volle context.
function fireLevel(percent: number): number {
  if (percent < 50) {
    return 0
  }

  return Math.min(1, 0.3 + ((percent - 50) / 50) * 0.7)
}

// Stilstaand beeld voor waar geen shader speelt (mobiel, minder beweging): in vijf stappen.
const STEPS = [0, 0.3, 0.55, 0.8, 0.93]
const HEIGHTS = [0, 60, 200, 430, 720]
const stills = new Map<number, string>()

function stepOf(level: number): number {
  let step = 0

  for (let i = 1; i < STEPS.length; i++) {
    if (level >= (STEPS[i] ?? 1) - 0.001) {
      step = i
    }
  }

  return step
}

function still(step: number): string {
  const kept = stills.get(step)

  if (kept !== undefined) {
    return kept
  }
  const H = HEIGHTS[step] ?? 0
  let body = ''

  if (H > 0) {
    const w = Math.max(42, H * 0.3)
    const layers = [
      { color: '#8a1205', scale: 1, opacity: 0.9 },
      { color: '#ff5a08', scale: 0.72, opacity: 0.95 },
      { color: '#ffc040', scale: 0.42, opacity: 1 },
    ]
    let tongues = ''

    layers.forEach((layer, li) => {
      let paths = ''

      for (let cx = -w; cx < 1600 + w; cx += w * 1.15) {
        const r = Math.sin(cx * 0.0137 + li * 2.1) * 0.5 + Math.sin(cx * 0.0719 + li) * 0.5
        const hh = Math.round(H * layer.scale * (0.75 + 0.35 * r))
        const lean = Math.round(w * 0.5 * Math.sin(cx * 0.031 + li * 1.3))
        const a = Math.round(cx - w)
        const b = Math.round(cx + w)
        const top = 900 - hh

        paths += `<path d="M${a} 900C${a} ${900 - Math.round(hh * 0.5)} ${Math.round(cx - w * 0.2)} ${900 - Math.round(hh * 0.7)} ${Math.round(cx) + lean} ${top}C${Math.round(cx + w * 0.3)} ${900 - Math.round(hh * 0.6)} ${b} ${900 - Math.round(hh * 0.4)} ${b} 900Z"/>`
      }
      tongues += `<g class="l${li}" fill="${layer.color}" opacity="${layer.opacity}">${paths}</g>`
    })
    body =
      `<defs><linearGradient id="glow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a14" stop-opacity="0.5"/><stop offset="1" stop-color="#ff5a14" stop-opacity="0"/></linearGradient>` +
      `<filter id="soft" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="${Math.round(H * 0.02 + 3)}"/></filter></defs>` +
      `<style>g g{transform-origin:800px 900px;animation:sway 5s ease-in-out infinite alternate}.l1{animation-duration:4s}.l2{animation-duration:3.2s}@keyframes sway{from{transform:scaleY(0.94) skewX(-1.5deg)}to{transform:scaleY(1.05) skewX(1.5deg)}}</style>` +
      `<rect x="0" y="${900 - Math.min(900, Math.round(H * 1.7))}" width="1600" height="${Math.min(900, Math.round(H * 1.7))}" fill="url(#glow)"/>` +
      `<g filter="url(#soft)">${tongues}</g>`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><rect width="1600" height="900" fill="#07060a"/>${body}</svg>`

  stills.set(step, svg)

  return svg
}

export const register: Register = on => {
  let level = 0
  let percent = 0

  let real = 0
  let test: number | undefined

  // `next` is het gemeten contextgebruik; een testwaarde van /vlammen gaat voor.
  const measure = (next: number | undefined): boolean => {
    real = next ?? real
    percent = test ?? real
    const to = fireLevel(percent)
    const changed = Math.abs(to - level) > 0.002

    level = to

    return changed
  }

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await $.command.register({
      name: 'vlammen',
      description: 'Test het vuurthema: /vlammen 80 toont de vlammen bij 80% context, /vlammen auto volgt weer de echte context',
    })
    measure((await $.session.usage()).context.percent)
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.log(`${NAME}: ${set.reason}`)
    }

    return next(e)
  })

  on('command.run', { command: 'vlammen' }, ($, e) => {
    const arg = e.args.trim().replace('%', '')
    const value = Number(arg)

    if (arg === '' || arg === 'auto' || arg === 'uit') {
      test = undefined
    } else if (Number.isFinite(value) && value >= 0 && value <= 100) {
      test = Math.round(value)
    } else {
      return { text: 'Geef een getal van 0 tot 100, of auto: bijvoorbeeld /vlammen 80.' }
    }
    measure(undefined)
    $.ui.invalidate('ui.render')

    return {
      text:
        test === undefined
          ? `De vlammen volgen weer de echte context (${real}%).`
          : `Testwaarde: vlammen zoals bij ${test}% context. /vlammen auto zet dit terug.`,
    }
  })

  on('session.measure', ($, e, next) => {
    if (measure(e.context.percent)) {
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    if (e.props.plugin !== NAME || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const alt =
      level > 0 ? `Vlammen vanaf de onderrand: de context is voor ${percent}% gevuld` : 'Donkere nacht zonder vuur'

    return (
      <Shader module="./vuur.ts" values={{ level }}>
        <Svg source={still(stepOf(level))} alt={alt} />
      </Shader>
    )
  })
}
