export type Profile = {
  name: string
  gender: string
  age: number
  heightCm: number
}

export type Entry = {
  id: string
  kg: number
  at: number
}

export type Tracker = {
  profile: Profile
  entries: Entry[]
}

export const STORAGE_KEY = 'my-weight-tracker:v1'
const MAX_DATE_TIMESTAMP = 8_640_000_000_000_000

type StorageOperation = 'read' | 'write' | 'clear'

export class TrackerStorageError extends Error {
  readonly operation: StorageOperation

  constructor(operation: StorageOperation, message: string, cause?: unknown) {
    super(message, { cause })
    this.name = 'TrackerStorageError'
    this.operation = operation
  }
}

function browserStorage(operation: StorageOperation): Storage {
  try {
    return localStorage
  } catch (cause) {
    throw new TrackerStorageError(operation, 'Local storage is unavailable.', cause)
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isProfileText(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 60 && value.trim().length > 0
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

function isWeight(value: unknown): value is number {
  return typeof value === 'number' && value >= 1 && value <= 700 && Number.isInteger(value * 10)
}

function validateTracker(value: unknown, operation: 'read' | 'write'): Tracker {
  const invalid = () =>
    new TrackerStorageError(operation, 'The profile or weight history contains invalid data.')

  if (!isRecord(value) || !isRecord(value.profile) || !Array.isArray(value.entries)) {
    throw invalid()
  }

  const { name, gender, age, heightCm } = value.profile
  if (
    !isProfileText(name) ||
    !isProfileText(gender) ||
    !isIntegerInRange(age, 1, 120) ||
    !isIntegerInRange(heightCm, 30, 270)
  ) {
    throw invalid()
  }

  const entries: Entry[] = []
  const ids = new Set<string>()
  for (const entry of value.entries) {
    if (!isRecord(entry)) throw invalid()
    const { id, kg, at } = entry
    if (
      typeof id !== 'string' ||
      id.trim().length === 0 ||
      ids.has(id) ||
      !isWeight(kg) ||
      !isIntegerInRange(at, -MAX_DATE_TIMESTAMP, MAX_DATE_TIMESTAMP)
    ) {
      throw invalid()
    }
    ids.add(id)
    entries.push({ id, kg, at })
  }

  return { profile: { name, gender, age, heightCm }, entries }
}

export function readTracker(storage: Storage = browserStorage('read')): Tracker | null {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch (cause) {
    throw new TrackerStorageError('read', 'The saved data could not be read.', cause)
  }
  if (raw === null) return null

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch (cause) {
    throw new TrackerStorageError('read', 'The saved data has an invalid format.', cause)
  }
  const tracker = validateTracker(value, 'read')
  tracker.entries.sort((left, right) => right.at - left.at)
  return tracker
}

export function saveTracker(data: Tracker, storage: Storage = browserStorage('write')): void {
  const tracker = validateTracker(data, 'write')
  readTracker(storage)
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tracker))
  } catch (cause) {
    throw new TrackerStorageError('write', 'The data could not be saved in this browser.', cause)
  }
}

export function clearTracker(storage: Storage = browserStorage('clear')): void {
  try {
    storage.removeItem(STORAGE_KEY)
  } catch (cause) {
    throw new TrackerStorageError('clear', 'The saved data could not be deleted.', cause)
  }
}
