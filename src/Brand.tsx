import { LockKeyhole } from 'lucide-react'
export function Brand() {
  return (
    <div className="brand">
      <img alt="" width="36" height="36" src={import.meta.env.BASE_URL + 'mark.svg'} />
      My Weight Tracker
    </div>
  )
}

export function PrivacyNote() {
  return (
    <p className="privacy">
      <LockKeyhole />
      Your data stays in this browser.
    </p>
  )
}
