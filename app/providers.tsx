"use client"

import type React from "react"

import { HabitsProvider } from "@/hooks/use-habits"
import { AuthProvider } from "@/hooks/use-auth"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <HabitsProvider>{children}</HabitsProvider>
    </AuthProvider>
  )
}
