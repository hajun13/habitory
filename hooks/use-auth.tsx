"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

type User = {
  id: string
  name: string
  email: string
}

type AuthContextType = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // 로그인 상태 확인
  const checkAuth = async (): Promise<boolean> => {
    try {
      // 토큰 유효성 체크 엔드포인트를 호출하는 것이 좋지만,
      // 이 예제에서는 간단하게 localStorage 확인으로 대체
      const userData = localStorage.getItem('user')
      if (!userData) return false

      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      return true
    } catch (error) {
      console.error('Auth check error:', error)
      return false
    } finally {
      setLoading(false)
    }
  }

  // 로그인
  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '로그인에 실패했습니다.')
      }

      // 사용자 정보 저장
      const userData = {
        id: data.userId,
        name: data.name,
        email,
      }

      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)

      toast.success('로그인 성공', {
        description: `${data.name}님, 환영합니다!`,
      })

      router.push('/')
      router.refresh()
    } catch (error) {
      toast.error('로그인 실패', {
        description: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // 회원가입
  const register = async (name: string, email: string, password: string) => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '회원가입에 실패했습니다.')
      }

      toast.success('회원가입 성공', {
        description: '로그인 페이지로 이동합니다.',
      })

      router.push('/login')
    } catch (error) {
      toast.error('회원가입 실패', {
        description: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // 로그아웃
  const logout = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || '로그아웃에 실패했습니다.')
      }

      localStorage.removeItem('user')
      setUser(null)

      toast.success('로그아웃 되었습니다')
      router.push('/login')
      router.refresh()
    } catch (error) {
      toast.error('로그아웃 실패', {
        description: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
      })
    } finally {
      setLoading(false)
    }
  }

  // 초기 인증 상태 확인
  useEffect(() => {
    checkAuth()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
