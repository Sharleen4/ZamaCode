import {
  doc, getDoc, setDoc, collection, query, where, getDocs, updateDoc, Timestamp,
} from 'firebase/firestore'
import { db } from './config'

export type PlanType = 'monthly' | 'quarterly' | 'yearly'
export type CodeStatus = 'unused' | 'active' | 'expired' | 'used'

export interface ActivationCode {
  code: string
  planType: PlanType
  status: CodeStatus
  startDate?: Timestamp
  expiryDate?: Timestamp
  parentAccountId?: string
  deviceId?: string
}

const PLAN_DURATION_DAYS: Record<PlanType, number> = {
  monthly: 30,
  quarterly: 90,
  yearly: 365,
}

/**
 * Activate a code for a parent account + device.
 * Validates the code, computes the expiry date, and writes the subscription.
 * Returns the resulting expiry date on success.
 */
export async function activateCode(
  code: string,
  parentAccountId: string,
  deviceId: string,
): Promise<{ ok: true; expiryDate: Date } | { ok: false; reason: string }> {
  const ref = doc(db, 'activation_codes', code)
  const snap = await getDoc(ref)

  if (!snap.exists()) return { ok: false, reason: 'invalid_code' }

  const data = snap.data() as ActivationCode

  if (data.status === 'used' || data.status === 'active') {
    // Allow re-use only on the same device that originally activated it.
    if (data.deviceId && data.deviceId !== deviceId) {
      return { ok: false, reason: 'already_used' }
    }
  }
  if (data.status === 'expired') return { ok: false, reason: 'expired_code' }

  const start = new Date()
  const expiry = new Date(start)
  expiry.setDate(expiry.getDate() + PLAN_DURATION_DAYS[data.planType])

  await updateDoc(ref, {
    status: 'active',
    parentAccountId,
    deviceId,
    startDate: Timestamp.fromDate(start),
    expiryDate: Timestamp.fromDate(expiry),
  })

  await setDoc(doc(db, 'subscriptions', parentAccountId), {
    parentAccountId,
    activationCode: code,
    planType: data.planType,
    status: 'active',
    startDate: Timestamp.fromDate(start),
    expiryDate: Timestamp.fromDate(expiry),
  })

  // Activation history audit row.
  await setDoc(doc(collection(db, 'activation_history')), {
    parentAccountId,
    code,
    deviceId,
    outcome: 'success',
    attemptedAt: Timestamp.now(),
  })

  return { ok: true, expiryDate: expiry }
}

/**
 * Check whether the account's subscription is still active.
 * Returns 'active' or 'free'. If expired, downgrades the stored status.
 */
export async function checkSubscriptionStatus(
  parentAccountId: string,
): Promise<'active' | 'free'> {
  const ref = doc(db, 'subscriptions', parentAccountId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return 'free'

  const data = snap.data()
  const expiry: Timestamp | undefined = data.expiryDate
  if (!expiry) return 'free'

  if (expiry.toDate().getTime() < Date.now()) {
    if (data.status !== 'expired') {
      await updateDoc(ref, { status: 'expired' })
    }
    return 'free'
  }
  return data.status === 'active' ? 'active' : 'free'
}
