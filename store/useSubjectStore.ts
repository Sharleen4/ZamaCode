import { create } from 'zustand'
import { Subject, subjectsForLevel } from '../firebase/curriculum'
import { useAuthStore } from './useAuthStore'

interface SubjectState {
  subjects: Subject[]
  mathsUsedToday: number
  loadForGrade: (grade: string) => void
  setMathsUsed: (n: number) => void
}

export const useSubjectStore = create<SubjectState>((set) => ({
  subjects: [],
  mathsUsedToday: 0,

  loadForGrade: (grade) => {
    set({ subjects: subjectsForLevel(grade) })
  },

  setMathsUsed: (mathsUsedToday) => set({ mathsUsedToday }),
}))

/**
 * Whether a subject is accessible given the current plan.
 * Premium ⇒ everything open. Free ⇒ English full, Maths daily-limited, rest locked.
 */
export function isSubjectLocked(subject: Subject): boolean {
  const plan = useAuthStore.getState().planStatus
  if (plan === 'active') return false
  return subject.freeAccess === 'locked'
}
