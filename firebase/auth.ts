import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './config'

export type Role = 'parent' | 'learner'

export interface Profile {
  uid: string
  email: string
  name: string
  role: Role
  grade?: string        // learner only, e.g. "Grade 5" / "Form 3"
  parentId?: string     // learner only
}

export async function signIn(email: string, password: string): Promise<Profile> {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return loadProfile(cred.user.uid)
}

export async function signUp(
  email: string,
  password: string,
  name: string,
  role: Role,
  grade?: string,
): Promise<Profile> {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  const profile: Profile = { uid: cred.user.uid, email, name, role, grade }
  await setDoc(doc(db, 'users', cred.user.uid), profile)
  return profile
}

export async function loadProfile(uid: string): Promise<Profile> {
  const snap = await getDoc(doc(db, 'users', uid))
  if (!snap.exists()) throw new Error('Profile not found')
  return snap.data() as Profile
}

export function signOut() {
  return fbSignOut(auth)
}

export function watchAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb)
}
