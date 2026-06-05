import {
  doc, getDoc, setDoc, collection, query, where, getDocs, updateDoc, Timestamp, orderBy,
} from 'firebase/firestore'
import { db } from './config'
import { DAILY_FREE_MATHS_LIMIT } from './curriculum'

export interface FreeQuestion {
  id: string
  grade: string
  topic: string
  questionText: string
  options: string[]
  correctAnswer: string
  slot: number
}

// Local YYYY-MM-DD key for "today", used to scope daily rotation + usage docs.
export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10)
}

/**
 * Fetch today's 5 rotating free Maths questions for a grade.
 * Populated nightly by the rotateDailyQuestions Cloud Function.
 */
export async function getDailyFreeQuestions(grade: string): Promise<FreeQuestion[]> {
  const day = todayKey()
  const q = query(
    collection(db, 'daily_free_question_rotation'),
    where('rotationDate', '==', day),
    where('grade', '==', grade),
    orderBy('slot'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FreeQuestion, 'id'>) }))
}

/**
 * How many free Maths questions the learner has used today.
 */
export async function getQuestionsUsedToday(learnerId: string): Promise<number> {
  const day = todayKey()
  const ref = doc(db, 'free_daily_question_access', `${learnerId}_${day}`)
  const snap = await getDoc(ref)
  if (!snap.exists()) return 0
  return (snap.data().questionsUsed as number) ?? 0
}

/**
 * Record that the learner answered one free question.
 * Returns the remaining count, or null if they were already at the limit.
 */
export async function consumeFreeQuestion(learnerId: string): Promise<number | null> {
  const day = todayKey()
  const ref = doc(db, 'free_daily_question_access', `${learnerId}_${day}`)
  const snap = await getDoc(ref)
  const used = snap.exists() ? (snap.data().questionsUsed as number) : 0

  if (used >= DAILY_FREE_MATHS_LIMIT) return null

  const next = used + 1
  await setDoc(
    ref,
    {
      learnerId,
      accessDate: day,
      questionsUsed: next,
      lastAccessedAt: Timestamp.now(),
    },
    { merge: true },
  )
  return DAILY_FREE_MATHS_LIMIT - next
}
