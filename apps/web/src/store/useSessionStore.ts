import { create } from 'zustand'
import type { SessionUser } from '../types'

type SessionState = {
  token: string | null
  user: SessionUser | null
  lastActivityAt: number
  setSession: (token: string, user: SessionUser) => void
  markActivity: () => void
  logout: () => void
}

const tokenStored = localStorage.getItem('mx_token')
const userStored = localStorage.getItem('mx_user')

export const useSessionStore = create<SessionState>((set) => ({
  token: tokenStored,
  user: userStored ? (JSON.parse(userStored) as SessionUser) : null,
  lastActivityAt: Date.now(),
  setSession: (token, user) => {
    localStorage.setItem('mx_token', token)
    localStorage.setItem('mx_user', JSON.stringify(user))
    set({ token, user, lastActivityAt: Date.now() })
  },
  markActivity: () => set({ lastActivityAt: Date.now() }),
  logout: () => {
    localStorage.removeItem('mx_token')
    localStorage.removeItem('mx_user')
    set({ token: null, user: null, lastActivityAt: Date.now() })
  }
}))
