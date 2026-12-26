import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, I18nProvider } from 'react-aria-components'
import { Brand, PrivacyNote } from './Brand'
import { ProfileForm } from './ProfileForm'
import { Dashboard } from './Dashboard'
import { STORAGE_KEY, clearTracker, readTracker, saveTracker, type Tracker } from './storage'
import './styles.css'
import './dashboard.css'

function restore() {
  try {
    return readTracker()
  } catch {
    return undefined
  }
}

function App() {
  const [data, setData] = useState(restore)
  const [error, setError] = useState('')

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setData(restore())
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  function commit(next: Tracker | null) {
    try {
      if (next) saveTracker(next)
      else clearTracker()
      setError('')
      setData(next)
      return true
    } catch {
      setError('Could not save changes. Check your browser’s storage settings and available space.')
      return false
    }
  }

  if (data === undefined)
    return (
      <main className="center">
        <div className="panel recovery">
          <Brand />
          <h1>Can’t open your data</h1>
          <p>
            Check that site storage is enabled. If your saved data is damaged, you can reset it to
            start over.
          </p>
          <Button className="primary" onPress={() => window.location.reload()}>
            Try again
          </Button>
          <Button
            className="text danger"
            onPress={() => {
              if (
                window.confirm(
                  'Permanently delete your profile and all weight entries from this browser?',
                )
              )
                commit(null)
            }}
          >
            Reset local data
          </Button>
          {error && <p role="alert">{error}</p>}
        </div>
      </main>
    )
  if (data)
    return <Dashboard data={data} commit={commit} error={error} clearError={() => setError('')} />

  return (
    <main className="center">
      <div className="welcome panel">
        <section className="landscape">
          <Brand />
          <p>
            Your weight,
            <br />
            <em>your pace.</em>
          </p>
        </section>
        <section className="setup">
          <h1>Create your profile</h1>
          <p>Let’s personalize your weight tracker.</p>
          <ProfileForm onSave={(profile) => commit({ profile, entries: [] })} />
          {error && <p role="alert">{error}</p>}
          <PrivacyNote />
        </section>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider locale="en-US">
      <App />
    </I18nProvider>
  </StrictMode>,
)
