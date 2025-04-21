"use client"

import { useState } from "react"
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns"
import { LucideBarChart, Calendar, ChevronDown } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import { ChartContainer } from "@/components/ui/chart"
import { useHabits } from "@/hooks/use-habits"
import { cn } from "@/lib/utils"

export function StatsView() {
  const { habits } = useHabits()
  const [period, setPeriod] = useState<"week" | "month" | "custom">("week")
  const [currentDate] = useState(new Date())

  // Calculate date ranges
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 })
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)

  // Get date range based on selected period
  const getDateRange = () => {
    switch (period) {
      case "week":
        return { start: weekStart, end: weekEnd }
      case "month":
        return { start: monthStart, end: monthEnd }
      case "custom":
        // For simplicity, we'll use the last 14 days for custom
        const customStart = new Date(currentDate)
        customStart.setDate(customStart.getDate() - 14)
        return { start: customStart, end: currentDate }
    }
  }

  const dateRange = getDateRange()
  const daysInRange = eachDayOfInterval({ start: dateRange.start, end: dateRange.end })

  // Calculate stats
  const calculateStats = () => {
    const stats = {
      totalHabits: habits.length,
      completedToday: 0,
      streakDays: 0,
      completionRate: 0,
      dailyCompletions: daysInRange.map((date) => ({
        date,
        completed: 0,
        total: 0,
        rate: 0,
      })),
    }

    // Calculate daily completions
    daysInRange.forEach((date, index) => {
      const dateStr = format(date, "yyyy-MM-dd")
      const dayOfWeek = date.getDay()

      // Count habits scheduled for this day
      const dayHabits = habits.filter((habit) => habit.frequency.includes(dayOfWeek))
      stats.dailyCompletions[index].total = dayHabits.length

      // Count completed habits for this day
      const completed = dayHabits.filter((habit) =>
        habit.completedDates.some((d) => format(new Date(d), "yyyy-MM-dd") === dateStr),
      ).length

      stats.dailyCompletions[index].completed = completed
      stats.dailyCompletions[index].rate = dayHabits.length > 0 ? (completed / dayHabits.length) * 100 : 0
    })

    // Calculate today's completions
    const today = format(new Date(), "yyyy-MM-dd")
    const todayStats = stats.dailyCompletions.find((day) => format(day.date, "yyyy-MM-dd") === today)
    stats.completedToday = todayStats?.completed || 0

    // Calculate overall completion rate
    const totalScheduled = stats.dailyCompletions.reduce((sum, day) => sum + day.total, 0)
    const totalCompleted = stats.dailyCompletions.reduce((sum, day) => sum + day.completed, 0)
    stats.completionRate = totalScheduled > 0 ? (totalCompleted / totalScheduled) * 100 : 0

    // Calculate streak (simplified)
    let streak = 0
    for (let i = stats.dailyCompletions.length - 1; i >= 0; i--) {
      const day = stats.dailyCompletions[i]
      if (day.total > 0 && day.completed === day.total) {
        streak++
      } else if (day.total > 0) {
        break
      }
    }
    stats.streakDays = streak

    return stats
  }

  const stats = calculateStats()

  // Format date range for display
  const formatDateRange = () => {
    const { start, end } = dateRange
    return `${format(start, "MM.dd")} - ${format(end, "MM.dd")}`
  }

  // Prepare chart data
  const chartData = stats.dailyCompletions.map((day) => ({
    date: format(day.date, "MM/dd"),
    completed: day.completed,
    rate: Math.round(day.rate),
  }))

  return (
    <div className="container max-w-md px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">통계</h2>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              {period === "week" ? "주간" : period === "month" ? "월간" : "사용자 지정"}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setPeriod("week")}>주간</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("month")}>월간</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("custom")}>사용자 지정</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">{formatDateRange()}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">습관 수</p>
              <p className="text-2xl font-bold text-[#6C5CE7]">{stats.totalHabits}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">성공률</p>
              <p className="text-2xl font-bold text-[#00CEC9]">{Math.round(stats.completionRate)}%</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">연속 달성</p>
              <p className="text-2xl font-bold text-[#00B894]">{stats.streakDays}일</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="chart" className="mb-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="chart" className="flex items-center gap-2">
            <LucideBarChart className="h-4 w-4" />
            그래프
          </TabsTrigger>
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            캘린더
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chart" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">습관 완료율 (%)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] pt-0">
              <div className="h-[300px] overflow-x-auto overflow-y-hidden chart-scroll">
                <div className="h-full" style={{ minWidth: chartData.length * 50 + 100 + 'px' }}>
                  <ChartContainer
                    config={{
                      rate: {
                        label: "완료율",
                        color: "hsl(var(--chart-1))",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <BarChart accessibilityLayer data={chartData} margin={{ left: 25, right: 25, top: 20, bottom: 20 }}>
                      <XAxis 
                        dataKey="date" 
                        tickLine={false} 
                        axisLine={false} 
                        tickMargin={8}
                        tick={{ fontSize: 12, fontWeight: 500 }}
                        interval={0}
                      />
                      <YAxis tickLine={false} axisLine={false} tickMargin={10} domain={[0, 100]} />
                      <Bar dataKey="rate" fill="var(--color-rate)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar" className="mt-4">
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-7 gap-1">
                {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
                  <div key={day} className="text-center text-xs font-medium">
                    {day}
                  </div>
                ))}

                {/* 실제 캘린더 데이터 사용 */}
                {(() => {
                  // 월의 첫째 날을 가져옵니다
                  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
                  // 월의 첫째 날의 요일(0: 일요일, 1: 월요일, ...)
                  const firstDayOfWeek = firstDayOfMonth.getDay();
                  // 월의 마지막 날짜를 구합니다
                  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
                  
                  // 이전 달의 마지막 날짜
                  const lastDayOfPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
                  
                  // 캘린더에 표시할 날짜 배열 생성
                  const calendarDays = [];
                  
                  // 이전 달의 날짜를 채워넣기
                  for (let i = 0; i < firstDayOfWeek; i++) {
                    const prevMonthDate = lastDayOfPrevMonth - firstDayOfWeek + i + 1;
                    calendarDays.push({
                      date: prevMonthDate,
                      isCurrentMonth: false,
                      bgColor: "bg-transparent"
                    });
                  }
                  
                  // 현재 달의 날짜를 채워넣기
                  for (let i = 1; i <= lastDayOfMonth; i++) {
                    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
                    const dateStr = format(date, "yyyy-MM-dd");
                    const dayOfWeek = date.getDay();
                    
                    // 해당 날짜에 대한 습관 완료율 계산
                    const dayHabits = habits.filter(habit => habit.frequency.includes(dayOfWeek));
                    const completedHabits = dayHabits.filter(habit => 
                      habit.completedDates.some(d => format(new Date(d), "yyyy-MM-dd") === dateStr)
                    );
                    
                    const completion = dayHabits.length > 0 ? completedHabits.length / dayHabits.length : 0;
                    
                    let bgColor = "bg-gray-100";
                    if (completion === 1 && dayHabits.length > 0) bgColor = "bg-[#00B894]";
                    else if (completion >= 0.5) bgColor = "bg-[#00CEC9]";
                    else if (completion > 0) bgColor = "bg-[#00CEC9]/50";
                    
                    // 오늘 날짜인지 확인
                    const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");
                    if (isToday) {
                      bgColor = cn(bgColor, "ring-2 ring-[#6C5CE7] font-bold");
                    }
                    
                    calendarDays.push({
                      date: i,
                      isCurrentMonth: true,
                      bgColor
                    });
                  }
                  
                  // 다음 달의 날짜를 채워넣어 캘린더를 완성 (남은 칸들)
                  const remainingDays = 42 - calendarDays.length; // 6주(42칸) 캘린더
                  for (let i = 1; i <= remainingDays; i++) {
                    calendarDays.push({
                      date: i,
                      isCurrentMonth: false,
                      bgColor: "bg-transparent"
                    });
                  }
                  
                  // 캘린더 셀 렌더링
                  return calendarDays.map((day, index) => (
                    <div
                      key={index}
                      className={cn(
                        "aspect-square rounded p-1 text-xs flex items-center justify-center",
                        day.bgColor,
                        !day.isCurrentMonth ? "text-gray-400" : "text-gray-700"
                      )}
                    >
                      {day.date}
                    </div>
                  ));
                })()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Habit-specific stats */}
      <h3 className="mb-3 text-lg font-bold">습관별 통계</h3>
      <div className="space-y-4">
        {habits.map((habit) => {
          // Calculate habit-specific stats
          const habitDays = daysInRange.filter((date) => habit.frequency.includes(date.getDay())).length

          const habitCompletions = habit.completedDates.filter((date) => {
            const dateObj = new Date(date)
            return dateObj >= dateRange.start && dateObj <= dateRange.end
          }).length

          const completionRate = habitDays > 0 ? (habitCompletions / habitDays) * 100 : 0

          return (
            <Card key={habit.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: habit.color }} />
                    <span className="font-medium">{habit.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{Math.round(completionRate)}%</p>
                    <p className="text-xs text-gray-500">
                      {habitCompletions}/{habitDays}일 완료
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
