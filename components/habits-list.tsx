"use client"

import { useState } from "react"
import { Edit, Trash2 } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useHabits } from "@/hooks/use-habits"
import { AddHabitModal } from "@/components/add-habit-modal"

export function HabitsList() {
  const { habits, deleteHabit } = useHabits()
  const [editHabit, setEditHabit] = useState<any>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const frequencyLabels = ["매일", "평일", "주말", "커스텀"]

  const getFrequencyLabel = (frequency: number[]) => {
    if (frequency.length === 7) return "매일"
    if (frequency.length === 5 && !frequency.includes(0) && !frequency.includes(6)) return "평일"
    if (frequency.length === 2 && frequency.includes(0) && frequency.includes(6)) return "주말"
    return "커스텀"
  }

  const filterHabits = (filter: string) => {
    if (filter === "전체") return habits

    return habits.filter((habit) => {
      const frequencyLabel = getFrequencyLabel(habit.frequency)
      return frequencyLabel === filter
    })
  }

  return (
    <div className="container max-w-md px-4 py-6">
      <h2 className="mb-4 text-xl font-bold">나의 습관</h2>

      {/* Filters */}
      <Tabs defaultValue="전체" className="mb-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="전체">전체</TabsTrigger>
          <TabsTrigger value="매일">매일</TabsTrigger>
          <TabsTrigger value="평일">평일</TabsTrigger>
          <TabsTrigger value="주말">주말</TabsTrigger>
          <TabsTrigger value="커스텀">기타</TabsTrigger>
        </TabsList>

        {["전체", ...frequencyLabels].map((filter) => (
          <TabsContent key={filter} value={filter} className="mt-4">
            <div className="space-y-4">
              {filterHabits(filter).length > 0 ? (
                filterHabits(filter).map((habit) => (
                  <Card key={habit.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: habit.color }} />
                          <div>
                            <h3 className="font-medium">{habit.name}</h3>
                            <p className="text-xs text-gray-500">
                              {getFrequencyLabel(habit.frequency)}
                              {habit.notificationTime && ` · ${habit.notificationTime}`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500"
                            onClick={() => {
                              setEditHabit(habit)
                              setIsEditModalOpen(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500"
                            onClick={() => deleteHabit(habit.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="p-6 text-center text-gray-500">
                    <p>등록된 습관이 없습니다.</p>
                    <p className="mt-2 text-sm">+ 버튼을 눌러 새 습관을 추가해보세요!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Edit Habit Modal */}
      {editHabit && <AddHabitModal open={isEditModalOpen} onOpenChange={setIsEditModalOpen} habitToEdit={editHabit} />}
    </div>
  )
}
