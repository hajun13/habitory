"use client"

import { useState } from "react"
import { AlertTriangle, Moon, Sun, Trash2, LogOut } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useTheme } from "@/components/theme-provider"
import { useHabits } from "@/hooks/use-habits"
import { useAuth } from "@/hooks/use-auth"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function SettingsView() {
  const { theme, setTheme } = useTheme()
  const { resetHabits } = useHabits()
  const { logout } = useAuth()
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert("이 브라우저는 알림을 지원하지 않습니다.")
      return
    }

    const permission = await Notification.requestPermission()

    if (permission === "granted") {
      setNotificationsEnabled(true)
      // Show a test notification
      new Notification("Habitory", {
        body: "알림이 성공적으로 활성화되었습니다!",
        icon: "/placeholder.svg?height=64&width=64",
      })
    } else {
      setNotificationsEnabled(false)
    }
  }

  return (
    <div className="container max-w-md px-4 py-6">
      <h2 className="mb-6 text-xl font-bold">설정</h2>

      <div className="space-y-6">
        {/* Account Settings */}
        <Card>
          <CardHeader>
            <CardTitle>계정 관리</CardTitle>
            <CardDescription>로그아웃 및 계정 관리</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={logout}
              variant="outline"
              className="w-full border-red-300 text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              로그아웃
            </Button>
          </CardContent>
        </Card>
        {/* Theme Settings */}
        <Card>
          <CardHeader>
            <CardTitle>테마 설정</CardTitle>
            <CardDescription>앱의 테마를 변경합니다</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                <Label htmlFor="theme-mode">{theme === "dark" ? "다크 모드" : "라이트 모드"}</Label>
              </div>
              <Switch
                id="theme-mode"
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>알림 설정</CardTitle>
            <CardDescription>습관 알림을 설정합니다</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="notifications">브라우저 알림 허용</Label>
              <Switch
                id="notifications"
                checked={notificationsEnabled}
                onCheckedChange={(checked) => {
                  if (checked) {
                    requestNotificationPermission()
                  } else {
                    setNotificationsEnabled(false)
                  }
                }}
              />
            </div>
            <p className="text-xs text-gray-500">알림을 활성화하면 설정한 시간에 습관 체크 알림을 받을 수 있습니다.</p>
          </CardContent>
        </Card>

        {/* Data Reset */}
        <Card>
          <CardHeader>
            <CardTitle>데이터 관리</CardTitle>
            <CardDescription>앱 데이터를 초기화합니다</CardDescription>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="mr-2 h-4 w-4" />
                  모든 데이터 초기화
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>정말 초기화하시겠습니까?</AlertDialogTitle>
                  <AlertDialogDescription>
                    이 작업은 되돌릴 수 없습니다. 모든 습관 데이터와 기록이 삭제됩니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction onClick={resetHabits} className="bg-red-500 hover:bg-red-600">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    초기화
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card>
          <CardHeader>
            <CardTitle>앱 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Habitory</span> 버전 1.0.0
            </p>
            <p className="text-xs text-gray-500">© 2024 Habitory. All rights reserved.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
