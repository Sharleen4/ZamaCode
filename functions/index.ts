/**
 * Firebase Cloud Functions for ZamaCode.
 * Deploy with: firebase deploy --only functions
 *
 * Requires: firebase-admin, firebase-functions (installed under functions/).
 */
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

initializeApp()
const db = getFirestore()

const DAILY_FREE_MATHS_LIMIT = 5

/**
 * checkExpiry — runs daily. Marks active subscriptions whose expiryDate has
 * passed as 'expired' so the client downgrades to the free plan on next open.
 * Progress history is never touched.
 */
export const checkExpiry = onSchedule('every day 00:05', async () => {
  const now = Timestamp.now()
  const snap = await db
    .collection('subscriptions')
    .where('status', '==', 'active')
    .where('expiryDate', '<', now)
    .get()

  const batch = db.batch()
  snap.forEach((doc) => batch.update(doc.ref, { status: 'expired' }))
  await batch.commit()
  console.log(`checkExpiry: expired ${snap.size} subscriptions`)
})

/**
 * rotateDailyQuestions — runs at midnight. For each grade, picks 5 fresh
 * Maths questions from the pool and writes them to daily_free_question_rotation
 * under today's date. The 5 free questions therefore change every day.
 */
export const rotateDailyQuestions = onSchedule('every day 00:00', async () => {
  const today = new Date().toISOString().slice(0, 10)
  const gradesSnap = await db.collection('grades').get()
  const grades = gradesSnap.empty
    ? ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7']
    : gradesSnap.docs.map((d) => d.id)

  for (const grade of grades) {
    const poolSnap = await db
      .collection('free_daily_question_pool')
      .where('grade', '==', grade)
      .where('isActive', '==', true)
      .get()

    const pool = poolSnap.docs
    if (pool.length === 0) continue

    // Deterministic-ish daily shuffle so rotation differs each day.
    const seed = hashString(grade + today)
    const picked = shuffle(pool, seed).slice(0, DAILY_FREE_MATHS_LIMIT)

    const batch = db.batch()
    picked.forEach((doc, idx) => {
      const ref = db.collection('daily_free_question_rotation').doc(`${today}_${grade}_${idx + 1}`)
      const q = doc.data()
      batch.set(ref, {
        rotationDate: today,
        grade,
        slot: idx + 1,
        topic: q.topic,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
      })
    })
    await batch.commit()
  }
  console.log(`rotateDailyQuestions: rotated questions for ${grades.length} grades`)
})

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  let s = seed
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
