import { useState } from 'react'
import { USERS, PASSWORD } from '../data'
import { btnPrimary, inputCls, Field } from '../components/ui'

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v)
const isPhone = (v) => /^\+?\d{9,13}$/.test(v.replace(/\s/g, ''))
const digits = (v) => v.replace(/\s/g, '')

export default function Login({ onLogin }) {
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [reset, setReset] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const v = id.trim()
    if (!v) er.id = 'Enter your email or phone number.'
    else if (!isEmail(v) && !isPhone(v)) er.id = 'Enter a valid email address or phone number.'
    if (!pw) er.pw = 'Enter your password.'
    else if (pw.length < 6) er.pw = 'Password must be at least 6 characters.'
    if (Object.keys(er).length) return setErrors(er)

    const user = USERS.find((u) => u.email === v.toLowerCase() || digits(u.phone) === digits(v))
    if (!user || pw !== PASSWORD) return setErrors({ form: 'Email or password is incorrect. Try again.' })
    setErrors({})
    onLogin(user)
  }
  const bad = (k) => (errors[k] || errors.form ? 'border-red-400 bg-red-50' : '')

  return (
    <div className="min-h-screen md:grid md:grid-cols-2">
      <section className="bg-navy px-6 pb-10 pt-12 text-white md:flex md:flex-col md:justify-center md:px-14">
        <div className="mb-8 flex items-center gap-2 text-xl font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-brand">P</span> ParkFlow
        </div>
        <p className="text-xs font-semibold text-slate-300">Parking operations</p>
        <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">Every space<br />in sync.</h1>
        <p className="mt-2 text-sm text-slate-300">Attendant workspace</p>
      </section>

      <section className="mx-auto flex w-full max-w-md flex-col justify-center px-6 py-10">
        {reset ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold text-brand">Account access</p>
            <h2 className="mt-1 text-xl font-bold">Need to reset your password?</h2>
            <p className="mt-2 text-sm text-slate-600">Ask your parking manager to reset access for aline@parkflow.rw.</p>
            <button className={`${btnPrimary} mt-5 w-full`} onClick={() => setReset(false)}>Back to sign in</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold">Welcome back</h2>
              <p className="text-sm text-slate-500">Sign in to start managing your parking lot.</p>
            </div>
            {errors.form && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errors.form}</p>}
            <Field label="Email or phone" htmlFor="id" error={errors.id}>
              <input id="id" className={`${inputCls} ${bad('id')}`} value={id} onChange={(e) => setId(e.target.value)} placeholder="aline@parkflow.rw" autoComplete="username" />
            </Field>
            <Field label="Password" htmlFor="pw" error={errors.pw}>
              <div className="relative">
                <input id="pw" type={show ? 'text' : 'password'} className={`${inputCls} pr-16 ${bad('pw')}`} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 min-w-14 px-3 text-xs font-semibold text-slate-500">{show ? 'Hide' : 'Show'}</button>
              </div>
            </Field>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="size-4" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
              <button type="button" className="font-semibold text-brand" onClick={() => setReset(true)}>Forgot password?</button>
            </div>
            <button className={`${btnPrimary} w-full`}>Log in</button>

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Demo accounts (password {PASSWORD})</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {USERS.map((u) => (
                  <button type="button" key={u.role} onClick={() => { setId(u.email); setPw(PASSWORD); setErrors({}) }}
                    className="min-h-11 rounded-lg border border-slate-300 text-sm font-semibold hover:bg-slate-50">{u.role}</button>
                ))}
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
