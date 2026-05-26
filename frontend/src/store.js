import { create } from 'zustand'

const readJSON = (key) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : null
  } catch {
    return null
  }
}

export const useAuth = create((set, get) => ({
  token: localStorage.getItem('sqlc_token') || null,
  user: readJSON('sqlc_user'),
  profile: readJSON('sqlc_profile'),

  login: ({ access_token, user }) => {
    localStorage.setItem('sqlc_token', access_token)
    localStorage.setItem('sqlc_user', JSON.stringify(user))
    set({ token: access_token, user })
  },

  setProfile: (profile) => {
    localStorage.setItem('sqlc_profile', JSON.stringify(profile))
    set({ profile })
  },

  clearProfile: () => {
    localStorage.removeItem('sqlc_profile')
    set({ profile: null })
  },

  logout: () => {
    localStorage.removeItem('sqlc_token')
    localStorage.removeItem('sqlc_user')
    localStorage.removeItem('sqlc_profile')
    set({ token: null, user: null, profile: null })
  },

  isAuthed: () => !!get().token,
  isAdmin: () => !!get().user?.is_admin,
}))
