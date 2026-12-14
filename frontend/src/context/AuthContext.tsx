import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../services/api';

export type User = { id: string; fullName: string; email: string; phone: string; role: 'BUYER' | 'SELLER'; profileImage?: string | null };
type AuthContextValue = { user: User | null; login: (email: string, password: string) => Promise<User>; register: (data: Record<string, string>) => Promise<User>; logout: () => Promise<void>; refreshUser: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => { try { return JSON.parse(localStorage.getItem('kp_user') || 'null'); } catch { return null; } });
  const save = (next: User, token: string) => { localStorage.setItem('kp_access_token', token); localStorage.setItem('kp_user', JSON.stringify(next)); setUser(next); return next; };
  const login = async (email: string, password: string) => { const res = await api.post('/auth/login', { email, password }); return save(res.data.data.user, res.data.data.accessToken); };
  const register = async (data: Record<string, string>) => { const res = await api.post('/auth/register', data); return save(res.data.data.user, res.data.data.accessToken); };
  const logout = async () => { await api.post('/auth/logout').catch(() => undefined); localStorage.removeItem('kp_access_token'); localStorage.removeItem('kp_user'); setUser(null); };
  const refreshUser = async () => { const res = await api.get('/auth/me'); const next = res.data.data.user; localStorage.setItem('kp_user', JSON.stringify(next)); setUser(next); };
  return <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
