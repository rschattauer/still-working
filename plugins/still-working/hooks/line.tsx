import type { Beneath, ClientModule, RenderElement } from 'claude-code'

type Props = { mode: 'turn' | 'background' }
type State = { phase: number }
type Rgb = [number, number, number]

// Google blue, red, yellow, green, back to blue so the loop is seamless.
const PALETTE: Rgb[] = [
  [66, 133, 244],
  [234, 67, 53],
  [251, 188, 5],
  [52, 168, 83],
  [66, 133, 244],
]
const FRAME_MS = 33

// The desktop's cell size in CSS pixels, measured on screen. The line is laid out in
// pixels and converted to cells.
const CELL_WIDTH_PX = 8.75
const CELL_HEIGHT_PX = 15
const LINE_PX = 1
// The line covers the middle of the box's top edge: this share of its width.
const CENTER_SHARE = 0.5
// The share of the line, from each end, over which it fades in, and how soft that fade is.
const FADE_SHARE = 0.35
const FADE_POWER = 1.6
const STEP_PX = 4
const BACKGROUND_ALPHA = 0.45

let periodMs = 3000

function hex(n: number): string {
  return Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')
}

function colorAt(t: number, alpha: number): string {
  const wrapped = ((t % 1) + 1) % 1
  const scaled = wrapped * (PALETTE.length - 1)
  const i = Math.min(Math.floor(scaled), PALETTE.length - 2)
  const f = scaled - i
  const a = PALETTE[i] ?? PALETTE[0]!
  const b = PALETTE[i + 1] ?? PALETTE[0]!
  const mix = (k: 0 | 1 | 2): number => a[k] + (b[k] - a[k]) * f
  return `#${hex(mix(0))}${hex(mix(1))}${hex(mix(2))}${hex(alpha * 255)}`
}

// The message box is the largest interface shape that does not touch the region's
// sides (shapes that do are the parts past the float's reach).
function findMessageBox(shapes: readonly Beneath[], columns: number): Beneath | undefined {
  let best: Beneath | undefined
  for (const shape of shapes) {
    const isInside = shape.x > 0.5 && shape.x + shape.columns < columns - 0.5
    if (shape.kind !== 'interface' || !isInside || shape.y < 0.5) {
      continue
    }
    if (best === undefined || shape.columns * shape.rows > best.columns * best.rows) {
      best = shape
    }
  }
  return best
}

const Line: ClientModule<Props, State> = (props, surface) => {
  const { Box } = surface.elements
  const isTurn = props.mode === 'turn'
  periodMs = isTurn ? 3000 : 9000

  if (surface.state === undefined) {
    let phase = 0
    surface.setState({ phase })
    surface.every(FRAME_MS, () => {
      if (surface.isMotionReduced || !surface.isWindowFocused) {
        return
      }
      phase = (phase + FRAME_MS / periodMs) % 1
      surface.setState({ phase })
    })
  }

  const box = findMessageBox(surface.beneath, surface.columns)
  if (box === undefined) {
    return <Box />
  }

  // Right on the box's top edge, just outside it (the app never paints inside the box),
  // centred on the box.
  const boxWidth = box.columns * CELL_WIDTH_PX
  const length = boxWidth * CENTER_SHARE
  const start = box.x * CELL_WIDTH_PX + (boxWidth - length) / 2
  const y = box.y * CELL_HEIGHT_PX - LINE_PX
  const phase = surface.state?.phase ?? 0
  const strength = isTurn ? 1 : BACKGROUND_ALPHA
  const steps = Math.max(1, Math.ceil(length / STEP_PX))
  const pieceWidth = length / steps

  const pieces: RenderElement[] = Array.from({ length: steps }, (_, i) => {
    const t = (i + 0.5) / steps
    const fromEnd = Math.min(t, 1 - t)
    const fade = Math.pow(Math.min(1, fromEnd / FADE_SHARE), FADE_POWER)
    return (
      <Box
        key={String(i)}
        position="absolute"
        left={(start + i * pieceWidth) / CELL_WIDTH_PX}
        top={y / CELL_HEIGHT_PX}
        width={(pieceWidth + 0.5) / CELL_WIDTH_PX}
        height={LINE_PX / CELL_HEIGHT_PX}
        backgroundColor={colorAt(t - phase, fade * strength)}
      />
    )
  })

  return (
    <Box width="100%" height="100%">
      {pieces}
    </Box>
  )
}

export default Line
