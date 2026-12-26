import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  STORAGE_KEY,
  TrackerStorageError,
  clearTracker,
  readTracker,
  saveTracker,
  type Tracker,
} from '../src/storage.ts'

function memoryStorage(): Storage {
  const values = new Map<string, string>()
  return {
    get length() {
      return values.size
    },
    clear() {
      values.clear()
    },
    getItem(key) {
      return values.get(key) ?? null
    },
    key(index) {
      return Array.from(values.keys())[index] ?? null
    },
    removeItem(key) {
      values.delete(key)
    },
    setItem(key, value) {
      values.set(key, value)
    },
  }
}

const tracker: Tracker = {
  profile: { name: 'Anne', gender: 'Woman', age: 29, heightCm: 164 },
  entries: [
    { id: 'first', kg: 65.4, at: 1_730_000_000_000 },
    { id: 'second', kg: 65, at: 1_731_000_000_000 },
  ],
}

test('reading returns null for a missing key and sorts saved entries newest first', () => {
  const storage = memoryStorage()
  assert.equal(readTracker(storage), null)

  saveTracker(tracker, storage)
  assert.deepEqual(readTracker(storage), { ...tracker, entries: [...tracker.entries].reverse() })
  assert.equal(tracker.entries[0].id, 'first')
})

test('saving replaces the history and clearing preserves other storage keys', () => {
  const storage = memoryStorage()
  storage.setItem('other-app', 'keep')
  saveTracker(tracker, storage)

  const modified = { ...tracker, entries: [] }
  saveTracker(modified, storage)
  assert.deepEqual(readTracker(storage), modified)

  clearTracker(storage)
  assert.equal(readTracker(storage), null)
  assert.equal(storage.getItem('other-app'), 'keep')
})

test('reading invalid data throws and a save attempt preserves the stored value', () => {
  const storage = memoryStorage()
  for (const raw of ['{', 'null', JSON.stringify({ ...tracker, entries: [{ kg: 60 }] })]) {
    storage.setItem(STORAGE_KEY, raw)
    assert.throws(() => readTracker(storage), { name: 'TrackerStorageError', operation: 'read' })
    assert.throws(() => saveTracker(tracker, storage), {
      name: 'TrackerStorageError',
      operation: 'read',
    })
    assert.equal(storage.getItem(STORAGE_KEY), raw)
  }

  clearTracker(storage)
  assert.equal(readTracker(storage), null)
})

test('saving rejects invalid profiles and weight entries', () => {
  const storage = memoryStorage()
  saveTracker(tracker, storage)
  const raw = storage.getItem(STORAGE_KEY)

  for (const profile of [
    { name: 'x'.repeat(61) },
    { name: ' ' },
    { gender: '' },
    { gender: 'x'.repeat(61) },
    { age: 0 },
    { age: 121 },
    { age: 20.5 },
    { heightCm: 29 },
    { heightCm: 271 },
    { heightCm: 150.5 },
  ]) {
    assert.throws(
      () => saveTracker({ ...tracker, profile: { ...tracker.profile, ...profile } }, storage),
      { name: 'TrackerStorageError', operation: 'write' },
    )
  }

  for (const entry of [
    { kg: 0.9 },
    { kg: 700.1 },
    { kg: 65.42 },
    { kg: Number.NaN },
    { at: Number.POSITIVE_INFINITY },
    { at: 1.5 },
    { id: '' },
    { id: 'first' },
  ]) {
    const [first, second] = tracker.entries
    const entries = [first, { ...second, ...entry }]
    assert.throws(() => saveTracker({ ...tracker, entries }, storage), {
      name: 'TrackerStorageError',
      operation: 'write',
    })
  }

  assert.equal(storage.getItem(STORAGE_KEY), raw)
})

test('saving accepts both limits of the age, height, and weight ranges', () => {
  const storage = memoryStorage()
  const entries = [
    { id: 'max', kg: 700, at: 1 },
    { id: 'min', kg: 1, at: -1 },
  ]
  const shortest = { name: 'A', gender: 'B', age: 1, heightCm: 30 }
  const tallest = { name: 'A'.repeat(60), gender: 'B'.repeat(60), age: 120, heightCm: 270 }

  for (const profile of [shortest, tallest]) {
    const data = { profile, entries }
    saveTracker(data, storage)
    assert.deepEqual(readTracker(storage), data)
  }
})

test('browser storage errors are reported and a failed read prevents writing', () => {
  const denied = new Error('Access denied')
  const cases = [
    { method: 'getItem', operation: 'read', run: readTracker },
    {
      method: 'setItem',
      operation: 'write',
      run: (storage: Storage) => saveTracker(tracker, storage),
    },
    { method: 'removeItem', operation: 'clear', run: clearTracker },
  ]

  for (const { method, operation, run } of cases) {
    const storage = Object.assign(memoryStorage(), {
      [method]() {
        throw denied
      },
    })
    assert.throws(
      () => run(storage),
      (error) =>
        error instanceof TrackerStorageError &&
        error.operation === operation &&
        error.cause === denied,
    )
  }

  let wrote = false
  const unreadable = Object.assign(memoryStorage(), {
    getItem() {
      throw denied
    },
    setItem() {
      wrote = true
    },
  })
  assert.throws(() => saveTracker(tracker, unreadable), { operation: 'read' })
  assert.equal(wrote, false)
})
