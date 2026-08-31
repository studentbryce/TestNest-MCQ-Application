import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { validateEmail } from '../utils/validators'

function AccountEmailSetup({ user, onComplete, onLogout }) {
  const [email, setEmail] = useState(user?.email || '')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const nextEmail = email.trim()
    if (!validateEmail(nextEmail)) {
      setError('Please enter a valid email address')
      return
    }

    setIsSaving(true)
    try {
      if (user?.authUserId) {
        const { error: authError } = await supabase.auth.updateUser({ email: nextEmail })
        if (authError) {
          setError(authError.message || 'Unable to update account email')
          return
        }
      }

      const { error: profileError } = await supabase
        .from('users')
        .update({
          email: nextEmail,
          username: user?.legacyUsername || nextEmail,
        })
        .eq('auth_user_id', user.authUserId)

      if (profileError) {
        setError(profileError.message || 'Unable to update profile email')
        return
      }

      onComplete({
        ...user,
        email: nextEmail,
        needsEmailSetup: false,
      })
    } catch (err) {
      setError('Unable to update email right now. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>📧 Complete Your Account</h2>
        <p className="login-subtitle">Add a working email so we can finish linking your profile.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="account-email">Email Address</label>
            <input
              id="account-email"
              name="account-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={isSaving}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="login-btn" type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Email'}
          </button>
        </form>

        <div className="login-footer">
          <button className="link-btn" onClick={onLogout} disabled={isSaving}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

export default AccountEmailSetup