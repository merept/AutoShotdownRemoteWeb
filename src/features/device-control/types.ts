export type PowerAction = 'shutdown' | 'restart' | 'sleep' | 'hibernate'
export type PowerOptions = { action: PowerAction; force: boolean; skipWhenBusy: boolean }
export type PowerCapabilities = { sleep: boolean; hibernate: boolean }

export type Command = (
  | { kind: 'immediate' }
  | { kind: 'countdown'; seconds: number }
  | { kind: 'datetime'; localTime: string }
  ) & PowerOptions | { kind: 'cancel'; taskId: string }

export type Entry = number | ({ seconds: number } & PowerOptions)
export type Snapshot = {
  timezone: string
  powerCapabilities?: PowerCapabilities
  task: {
    status: string
    task: null | { id: string; targetAt: number; action?: PowerAction; force?: boolean; skipWhenBusy?: boolean }
    message: string | null
  }
  countdownPresets?: Entry[]
  countdownHistory?: Entry[]
  datetimePresets?: Entry[]
  datetimeHistory?: Entry[]
}

export type Device = { id: string; name: string; online: boolean; snapshot: Snapshot | null }
