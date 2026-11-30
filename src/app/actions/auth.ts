'use server'

import { redirect } from 'next/navigation'
import { getBackend, safeNext } from '@/lib/backend'
import { clientIp } from '@/lib/backend/client-ip'
import { requestOrigin } from '@/lib/backend/origin'
import { createLimiter } from '@/lib/rate-limit'
import {
  fieldErrors,
  magicLinkSchema,
  signInSchema,
  signUpSchema,
  type FormState,
} from '@/lib/backend/schemas'

// 10 auth attempts per IP per 10 minutes (generous for e2e runs, which share one IP).
const authLimiter = createLimiter({
  limit: process.env.E2E === '1' ? 1000 : 10,
  windowMs: 10 * 60_000,
})
const TOO_MANY: FormState = {
  message: 'Te veel pogingen. Wacht een paar minuten en probeer het opnieuw.',
}
const allowed = async (action: string) => authLimiter.hit(`${action}:${await clientIp()}`)

const callbackUrl = async (next: string) =>
  `${await requestOrigin()}/auth/callback?next=${encodeURIComponent(next)}`

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('signin'))) return TOO_MANY
  const parsed = signInSchema.safeParse({
    email: form.get('email'),
    password: form.get('password'),
  })
  if (!parsed.success) return { errors: fieldErrors(parsed.error) }
  const res = await getBackend().auth.signIn(parsed.data.email, parsed.data.password)
  if (!res.ok) return { message: res.error }
  redirect(safeNext(form.get('next')))
}

export async function signUpAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('signup'))) return TOO_MANY
  const parsed = signUpSchema.safeParse({
    email: form.get('email'),
    password: form.get('password'),
  })
  if (!parsed.success) return { errors: fieldErrors(parsed.error) }
  const next = safeNext(form.get('next'))
  const res = await getBackend().auth.signUp(
    parsed.data.email,
    parsed.data.password,
    await callbackUrl(next),
  )
  if (!res.ok) return { message: res.error }
  if (res.data.needsConfirmation) {
    return {
      ok: true,
      message: 'Bijna klaar! Check je inbox en klik op de link om je account te bevestigen.',
    }
  }
  redirect(next)
}

export async function magicLinkAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('magic'))) return TOO_MANY
  const parsed = magicLinkSchema.safeParse({ email: form.get('email') })
  if (!parsed.success) return { errors: fieldErrors(parsed.error) }
  const res = await getBackend().auth.sendMagicLink(
    parsed.data.email,
    await callbackUrl(safeNext(form.get('next'))),
  )
  if (!res.ok) return { message: res.error }
  // Same answer whether or not the address already has an account, so accounts can't be probed.
  return { ok: true, message: 'Check je inbox: we hebben je een inloglink gestuurd.' }
}

export async function signOutAction(): Promise<void> {
  await getBackend().auth.signOut()
  redirect('/')
}
