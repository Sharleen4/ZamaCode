import { create } from 'zustand'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Profile } from '../firebase/auth'

export type PlanStatus = 'active' | 'free'

interface AuthState {
  profile: Profile | null
  planStatus: PlanStatus
  expiryDate: string | null      // ISO string, mirrored locally
  hydrated: boolean

  setProfile: (p: Profile | null) => void
  setPlan: (status: PlanStatus, expiry?: string | null) => void
  hydrate: () => Promise<void>
  reset: () => void
}

const EXPIRY_KEY = 'zama.expiryDate'
const PLAN_KEY = 'zama.planStatus'

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  planStatus: 'free',
  expiryDate: null,
  hydrated: false,

  setProfile: (profile) => set({ profile }),

  setPlan: (planStatus, expiry = null) => {
    set({ planStatus, expiryDate: expiry })
    AsyncStorage.setItem(PLAN_KEY, planStatus)
    if (expiry) AsyncStorage.setItem(EXPIRY_KEY, expiry)
    else AsyncStorage.removeItem(EXPIRY_KEY)
  },

  // Load locally-cached plan + expiry so the app can gate content offline,
  // then re-check expiry against the device clock on every open.
  hydrate: async () => {
    const [plan, expiry] = await Promise.all([
      AsyncStorage.getItem(PLAN_KEY),
      AsyncStorage.getItem(EXPIRY_KEY),
    ])
    let status: PlanStatus = (plan as PlanStatus) ?? 'free'
    if (status === 'active' && expiry && new Date(expiry).getTime() < Date.now()) {
      status = 'free' // expired while offline
    }
    set({ planStatus: status, expiryDate: expiry, hydrated: true })
  },

  reset: () => {
    set({ profile: null, planStatus: 'free', expiryDate: null })
    AsyncStorage.multiRemove([PLAN_KEY, EXPIRY_KEY])
  },
}))

export const isExpired = (expiry: string | null) =>
  !!expiry && new Date(expiry).getTime() < Date.now()
