"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Home, LineChart, Menu, Plus, Settings, ClipboardList, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AddHabitModal } from "@/components/add-habit-modal"
import { useAuth } from "@/hooks/use-auth"

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false)
  const { user, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB]">
      {/* Header */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-white px-4 shadow-sm">
        <Link href="/" className="flex items-center">
          <h1 className="text-xl font-bold text-[#6C5CE7]">Habitory</h1>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-gray-600">
            <Bell className="h-5 w-5" />
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-gray-600">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="mt-6 flex flex-col gap-4">
                <Link href="/" className="text-lg font-medium">
                  Home
                </Link>
                <Link href="/habits" className="text-lg font-medium">
                  Habits
                </Link>
                <Link href="/stats" className="text-lg font-medium">
                  Statistics
                </Link>
                <Link href="/settings" className="text-lg font-medium">
                  Settings
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-lg font-medium text-red-500"
                >
                  <LogOut className="h-5 w-5" />
                  로그아웃
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-16">{children}</main>

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsAddHabitOpen(true)}
        className="fixed bottom-20 right-4 z-10 h-14 w-14 rounded-full bg-[#6C5CE7] shadow-lg"
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-10 flex h-16 items-center justify-around border-t bg-white">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center px-4 py-2 ${
            pathname === "/" ? "text-[#6C5CE7]" : "text-gray-500"
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="text-xs">Home</span>
        </Link>
        <Link
          href="/habits"
          className={`flex flex-col items-center justify-center px-4 py-2 ${
            pathname === "/habits" ? "text-[#6C5CE7]" : "text-gray-500"
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span className="text-xs">Habits</span>
        </Link>
        <Link
          href="/stats"
          className={`flex flex-col items-center justify-center px-4 py-2 ${
            pathname === "/stats" ? "text-[#6C5CE7]" : "text-gray-500"
          }`}
        >
          <LineChart className="h-5 w-5" />
          <span className="text-xs">Stats</span>
        </Link>
        <Link
          href="/settings"
          className={`flex flex-col items-center justify-center px-4 py-2 ${
            pathname === "/settings" ? "text-[#6C5CE7]" : "text-gray-500"
          }`}
        >
          <Settings className="h-5 w-5" />
          <span className="text-xs">Settings</span>
        </Link>
      </nav>

      {/* Add Habit Modal */}
      <AddHabitModal open={isAddHabitOpen} onOpenChange={setIsAddHabitOpen} />
    </div>
  )
}
