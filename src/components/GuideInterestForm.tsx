'use client'

import { FormEvent, useState } from 'react'
import styles from './GuideInterestForm.module.css'

const AUDIENCES = ['Sommelier or wine professional', 'Wine enthusiast', 'Casual wine drinker', 'New to wine', 'Hospitality or food professional', 'Wine student or educator', 'Other']
const EXPERIENCE = ['Just starting out', 'Learning the basics', 'Comfortable exploring wine', 'Advanced or professional']

export default function GuideInterestForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setError('')
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())

    try {
      const response = await fetch('/api/guide-interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to register your interest.')
      form.reset()
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register your interest.')
      setStatus('error')
    }
  }

  return <form className={styles.form} onSubmit={submit}>
    <label className={styles.field}>
      <span>Which best describes you?</span>
      <select name="audience" defaultValue="" required>
        <option value="" disabled>Select your background</option>
        {AUDIENCES.map(audience => <option key={audience} value={audience}>{audience}</option>)}
      </select>
    </label>
    <label className={styles.field}>
      <span>How would you describe your wine experience?</span>
      <select name="experience" defaultValue="" required>
        <option value="" disabled>Select your experience</option>
        {EXPERIENCE.map(level => <option key={level} value={level}>{level}</option>)}
      </select>
    </label>
    <label className={styles.honeypot} aria-hidden="true">
      <span>Website</span><input name="website" type="text" tabIndex={-1} autoComplete="off" />
    </label>
    <p className={styles.note}>Your answers are anonymous. We don&apos;t ask for your name or email, and can&apos;t contact you when the guide launches.</p>
    <button className={styles.submit} type="submit" disabled={status === 'sending'}>
      {status === 'sending' ? 'Registering…' : 'Register my interest'}
    </button>
    <div className={styles.feedback} aria-live="polite">
      {status === 'success' && <span className={styles.success}>Thanks. Your anonymous interest has been recorded.</span>}
      {status === 'error' && <span className={styles.error}>{error}</span>}
    </div>
  </form>
}
