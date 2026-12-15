export type Command =
  | { kind: 'immediate' }
  | { kind: 'countdown'; seconds: number }
  | { kind: 'datetime'; localTime: string }
  | { kind: 'cancel'; taskId: string }

export type Entry = number | { seconds: number; action?: string }
export type Snapshot = {
  timezone: string
  task: {
    status: string
    task: null | { id: string; targetAt: number; action?: string }
    message: string | null
  }
  countdownPresets?: Entry[]
  countdownHistory?: Entry[]
  datetimePresets?: Entry[]
  datetimeHistory?: Entry[]
}

export type Device = { id: string; name: string; online: boolean; snapshot: Snapshot | null }
