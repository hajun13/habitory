"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Calendar, ChevronLeft, ChevronRight, Trophy } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useHabits } from "@/hooks/use-habits"
import { cn } from "@/lib/utils"

export function Dashboard() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const { habits, toggleHabit } = useHabits()

  const formattedDate = format(currentDate, "yyyy.MM.dd")
  const weekDays = ["일", "월", "화", "수", "목", "금", "토"]

  // Generate week dates for mini calendar
  const getWeekDates = () => {
    const dates = []
    const day = currentDate.getDay()

    for (let i = 0; i < 7; i++) {
      const date = new Date(currentDate)
      date.setDate(date.getDate() - day + i)
      dates.push(date)
    }

    return dates
  }

  const weekDates = getWeekDates()

  // Calculate progress
  const todayHabits = habits.filter((habit) => {
    const today = currentDate.getDay()
    return habit.frequency.includes(today)
  })

  const completedHabits = todayHabits.filter((habit) =>
    habit.completedDates.some((date) => format(new Date(date), "yyyy-MM-dd") === format(currentDate, "yyyy-MM-dd")),
  )

  const progress = todayHabits.length > 0 ? Math.round((completedHabits.length / todayHabits.length) * 100) : 0

  return (
    <div className="container max-w-md px-4 py-6">
      {/* Date Display */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">{formattedDate}</h2>
        <Button variant="outline" size="icon">
          <Calendar className="h-4 w-4" />
        </Button>
      </div>

      {/* Progress Bar */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">오늘의 진행률</span>
            <span className="text-sm font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-gray-200" indicatorClassName="bg-[#6C5CE7]" />
        </CardContent>
      </Card>

      {/* Mini Calendar */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium">주간 캘린더</h3>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex justify-between">
          {weekDates.map((date, index) => {
            const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
            const dateHabits = habits.filter((habit) => habit.frequency.includes(date.getDay()))
            const completedCount = dateHabits.filter((habit) =>
              habit.completedDates.some((d) => format(new Date(d), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")),
            ).length
            const progress = dateHabits.length > 0 ? completedCount / dateHabits.length : 0

            let bgColor = "bg-gray-200"
            if (progress === 1) bgColor = "bg-[#00B894]"
            else if (progress > 0) bgColor = "bg-[#00CEC9]"

            return (
              <div key={index} className="flex flex-col items-center">
                <span className="text-xs">{weekDays[index]}</span>
                <div
                  className={cn(
                    "mt-1 flex h-8 w-8 items-center justify-center rounded-full text-xs",
                    isToday ? "border-2 border-[#6C5CE7] font-bold" : "",
                    bgColor,
                  )}
                >
                  {date.getDate()}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Today's Habits */}
      <div className="mb-6">
        <h3 className="mb-3 text-lg font-bold">오늘의 습관</h3>
        {todayHabits.length > 0 ? (
          <div className="space-y-3">
            {todayHabits.map((habit) => {
              const isCompleted = habit.completedDates.some(
                (date) => format(new Date(date), "yyyy-MM-dd") === format(currentDate, "yyyy-MM-dd"),
              )

              return (
                <Card
                  key={habit.id}
                  className={cn("overflow-hidden transition-all", isCompleted ? "border-[#00B894]" : "")}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: habit.color }} />
                      <span className={cn("font-medium", isCompleted ? "text-[#00B894]" : "")}>{habit.name}</span>
                    </div>
                    <Checkbox
                      checked={isCompleted}
                      onCheckedChange={() => toggleHabit(habit.id, currentDate)}
                      className={cn(
                        "h-5 w-5 rounded-full border-2",
                        isCompleted ? "border-[#00B894] bg-[#00B894] text-white" : "border-gray-300",
                      )}
                    />
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-gray-500">
              <p>오늘 예정된 습관이 없습니다.</p>
              <p className="mt-2 text-sm">+ 버튼을 눌러 새 습관을 추가해보세요!</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Motivation Element */}
      {progress === 100 && todayHabits.length > 0 && (
        <Card className="border-[#6C5CE7] bg-[#6C5CE7]/10">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#6C5CE7]">
              <Trophy className="h-5 w-5 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-[#6C5CE7]">오늘의 목표 달성!</h4>
              <p className="text-sm">습관을 모두 완료했어요. 내일도 화이팅!</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
