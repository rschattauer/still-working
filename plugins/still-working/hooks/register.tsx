import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { SessionStatus } from '../types'

const status = atom({ plugin: 'still-working', key: 'status' } as const, 'idle')

type Mode = 'turn' | 'background'

const TERMINAL_PALETTE = ['#4285f4', '#ea4335', '#fbbc05', '#34a853']
const ROWS_ABOVE = 1
const ROWS_BELOW = 12

function modeFor(isWorking: boolean, current: SessionStatus): Mode | null {
  if (isWorking && current !== 'waiting') {
    return 'turn'
  }
  if (!isWorking && current === 'busy') {
    return 'background'
  }
  return null
}

export const register: Register = on => {
  on('session.state', async ($, e, next) => {
    const value: SessionStatus = e.status
    await update($, status, () => value)

    return next(e)
  })

  // Terminal: a static colored line in the band above the prompt.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey) {
      return next(e)
    }

    const mode = modeFor(e.props.isWorking, await read($, status))
    if (mode === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const cells = Array.from({ length: e.props.bodyColumns }, (_, i) => {
      const color = TERMINAL_PALETTE[Math.floor((i / e.props.bodyColumns) * TERMINAL_PALETTE.length)]
      return (
        <Text key={String(i)} color={color} dimColor={mode === 'background'}>
          ▄
        </Text>
      )
    })
    return <Box>{cells}</Box>
  })

  // Desktop: an animated gradient line on the message box top edge, outside the band's card.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }

    const mode = modeFor(e.props.isWorking, await read($, status))
    if (mode === null) {
      return next(e)
    }

    // A region over the whole chat pane's width, from just above the message box down past
    // its bottom. The app cuts the region wherever it may not paint (the box itself, parts
    // past the float's reach); line.tsx finds the box among those cuts and draws on its top edge.
    const { Box, Client } = $.ui.resolve(e)

    return (
      <Box width={0}>
        <Box
          position="absolute"
          anchor="above"
          bottom={-ROWS_BELOW}
          right={-e.props.maxColumns}
          width={e.props.floatColumns}
          height={ROWS_BELOW + ROWS_ABOVE}
        >
          <Client key="glow" module="./line.tsx" props={{ mode }} width="100%" height="100%" />
        </Box>
      </Box>
    )
  })
}
