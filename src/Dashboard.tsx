import { useState } from 'react'
import {
  Button,
  Dialog,
  FieldError,
  Form,
  Group,
  Heading,
  Input,
  Label,
  Modal,
  TextField,
} from 'react-aria-components'
import { ChevronDown, CircleCheck, Clock3, Plus, TriangleAlert, X } from 'lucide-react'
import { Brand, PrivacyNote } from './Brand'
import { ProfileForm } from './ProfileForm'
import { assessWeight, formatBmi } from './health'
import { History, timestamp } from './History'
import type { Entry, Tracker } from './storage'

type Action = 'profile' | 'log' | 'reset' | Entry
type Props = {
  data: Tracker
  commit: (next: Tracker | null) => boolean
  error: string
  clearError: () => void
}

function parseKg(text: string) {
  const normalized = text.trim().replace(',', '.')
  const kg = Number(normalized)
  return /^\d+(\.\d)?$/.test(normalized) && kg >= 1 && kg <= 700 ? kg : null
}

function WeightForm({
  onSave,
  initial = false,
}: {
  onSave: (kg: number) => void
  initial?: boolean
}) {
  return (
    <Form
      className="weight-form"
      onSubmit={(event) => {
        event.preventDefault()
        const kg = parseKg(String(new FormData(event.currentTarget).get('kg')))
        if (kg !== null) onSave(kg)
      }}
    >
      <TextField
        name="kg"
        inputMode="decimal"
        isRequired
        autoFocus={!initial}
        validate={(value) =>
          parseKg(value) === null ? 'Use 1–700 kg with up to one decimal place.' : null
        }
      >
        <Label>Weight</Label>
        <Group className="control">
          <Input placeholder="0.0" />
          <span>kg</span>
        </Group>
        <FieldError>Use 1–700 kg with up to one decimal place.</FieldError>
      </TextField>
      <p>
        <Clock3 />
        Date and time are recorded automatically.
      </p>
      <Button type="submit" className="primary">
        <Plus />
        Save weight
      </Button>
    </Form>
  )
}

export function Dashboard({ data, commit, error, clearError }: Props) {
  const { entries, profile } = data
  const [action, setAction] = useState<Action | null>(null)
  const latest = entries[0]
  const result = latest && assessWeight(latest.kg, profile.heightCm, profile.age)

  function close() {
    setAction(null)
    clearError()
  }
  function save(next: Tracker | null) {
    if (commit(next)) close()
  }
  function add(kg: number) {
    const entry = { id: crypto.randomUUID(), kg, at: Date.now() }
    save({ profile, entries: [entry, ...entries].sort((a, b) => b.at - a.at) })
  }
  return (
    <main className="dashboard">
      <header>
        <Brand />
        <Button
          className="account"
          aria-label="Edit profile"
          onPress={() => {
            clearError()
            setAction('profile')
          }}
        >
          <span className="avatar">{Array.from(profile.name)[0].toUpperCase()}</span>
          <span className="account-name">{profile.name}</span>
          <ChevronDown />
        </Button>
      </header>
      {!latest ? (
        <section className="panel first">
          <div className="first-art" />
          <div className="first-form">
            <h1>Log your first weight</h1>
            <p>Your chart starts with this entry.</p>
            <WeightForm initial onSave={add} />
            {error && !action && <p role="alert">{error}</p>}
          </div>
        </section>
      ) : (
        <>
          <section className="panel overview">
            <div className="summary">
              <div>
                <h1>Latest weight</h1>
                <p className="weight">
                  {latest.kg.toFixed(1)} <span>kg</span>
                </p>
                <p>{timestamp(latest.at)}</p>
              </div>
              <Button className="primary" onPress={() => setAction('log')}>
                <Plus />
                Log weight
              </Button>
            </div>
            {result ? (
              <div className="assessment">
                <div>
                  <span className={result.tone}>
                    {result.tone === 'healthy' ? <CircleCheck /> : <TriangleAlert />}
                    {result.category}
                  </span>
                  <strong>BMI {formatBmi(result.bmi)}</strong>
                </div>
                <p>
                  Healthy weight range for {profile.heightCm} cm{' '}
                  <strong>
                    {result.minKg.toFixed(1)}–{result.maxKg.toFixed(1)} kg
                  </strong>
                </p>
                <p className="note">
                  BMI is a screening tool. A clinician can help you interpret your result.
                </p>
              </div>
            ) : (
              <p className="assessment">
                Adult BMI categories apply from age 20. You can still track your weight over time.
              </p>
            )}
          </section>
          <History entries={entries} onDelete={setAction} />
        </>
      )}
      <PrivacyNote />
      <Modal
        isOpen={action !== null}
        isDismissable
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <Dialog>
          <div className="dialog-head">
            <Heading slot="title">
              {action === 'profile'
                ? 'Edit profile'
                : action === 'log'
                  ? 'Log weight'
                  : action === 'reset'
                    ? 'Delete all data?'
                    : 'Delete entry?'}
            </Heading>
            <Button className="icon" aria-label="Close" onPress={close}>
              <X />
            </Button>
          </div>
          {action === 'profile' ? (
            <>
              <ProfileForm initial={profile} onSave={(next) => save({ profile: next, entries })} />
              <Button
                className="text danger"
                onPress={() => {
                  clearError()
                  setAction('reset')
                }}
              >
                Delete all data
              </Button>
            </>
          ) : action === 'log' ? (
            <WeightForm onSave={add} />
          ) : (
            action && (
              <>
                <p>
                  {action === 'reset'
                    ? 'This will permanently delete your profile and all weight entries from this browser.'
                    : `This will permanently remove the ${action.kg.toFixed(1)} kg entry from ${timestamp(action.at)}.`}
                </p>
                <div className="pair confirm">
                  <Button className="secondary" autoFocus onPress={close}>
                    Cancel
                  </Button>
                  <Button
                    className="primary delete"
                    onPress={() =>
                      save(
                        action === 'reset'
                          ? null
                          : { profile, entries: entries.filter((e) => e.id !== action.id) },
                      )
                    }
                  >
                    Delete
                  </Button>
                </div>
              </>
            )
          )}
          {error && <p role="alert">{error}</p>}
        </Dialog>
      </Modal>
    </main>
  )
}
