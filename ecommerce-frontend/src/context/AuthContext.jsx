import { createContext, useContext, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const load = () => {
  const u = JSON.parse(localStorage.getItem('user') || 'null')
  if (u && new Date(u.expiresAt) > new Date()) return u
  localStorage.removeItem('user')
  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(load)
  const signIn = async (mode, body) => {
    const { data } = await api.post(`/Auth/${mode}`, body)
    localStorage.setItem('user', JSON.stringify(data))
    setUser(data)
    return data
  }
  const logout = () => { localStorage.removeItem('user'); setUser(null) }
  return <AuthContext.Provider value={{ user, signIn, logout, isAdmin: !!user?.roles.includes('Admin') }}>{children}</AuthContext.Provider>
}
