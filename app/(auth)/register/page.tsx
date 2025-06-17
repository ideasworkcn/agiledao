"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name, position }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Registration failed')
      }

      // 注册成功后自动登录
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!loginResponse.ok) {
        throw new Error('自动登录失败')
      }

      // 获取token并存储
      const { token } = await loginResponse.json()
      localStorage.setItem('token', token)
      document.cookie = `token=${token}; path=/;`

      // 获取用户信息
      const userResponse = await fetch('/api/auth/me')
      const userData = await userResponse.json()
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('user_id', userData.id)
      localStorage.setItem('user_role', userData.role)
      localStorage.setItem('user_name', userData.name)
      localStorage.setItem('user_email', userData.email)

      // 跳转到工作区
      window.location.href = '/workspace'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">注册</CardTitle>
          <CardDescription className="text-center">
            创建试用账号
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input
                id="name"
                type="text"
                placeholder="请输入姓名"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            {/* <div className="space-y-2">
              <Label htmlFor="position">职位</Label>
              <Input
                id="position"
                type="text"
                placeholder="请输入您的职位"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
              />
            </div> */}
            <div className="space-y-2">
              <Label htmlFor="email">账号</Label>
              <Input
                id="email"
                // type="email"
                placeholder="请输入您的微信或电话"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                type="password"
                placeholder="请输入您的密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '注册中...' : '注册'}
            </Button>
            <div className="text-center text-sm">
              已有账号？{' '}
              <Link href="/login" className="text-primary hover:underline">
                点此登录
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
  )
}
