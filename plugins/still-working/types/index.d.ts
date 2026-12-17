export type SessionStatus = 'busy' | 'waiting' | 'idle'

declare module 'claude-code' {
  interface PluginState {
    'still-working': { status: SessionStatus }
  }
}
