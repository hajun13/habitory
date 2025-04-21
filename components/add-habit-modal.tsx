"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useHabits } from "@/hooks/use-habits"
import { cn } from "@/lib/utils"

type AddHabitModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  habitToEdit?: any
}

export function AddHabitModal({ open, onOpenChange, habitToEdit }: AddHabitModalProps) {
  const { addHabit, updateHabit } = useHabits()

  const [name, setName] = useState("")
  const [frequencyType, setFrequencyType] = useState("daily")
  const [customDays, setCustomDays] = useState<number[]>([])
  const [notificationTime, setNotificationTime] = useState("")
  const [color, setColor] = useState("#6C5CE7")

  useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name)

      // Determine frequency type
      const freq = habitToEdit.frequency
      if (freq.length === 7) {
        setFrequencyType("daily")
      } else if (freq.length === 5 && !freq.includes(0) && !freq.includes(6)) {
        setFrequencyType("weekdays")
      } else if (freq.length === 2 && freq.includes(0) && freq.includes(6)) {
        setFrequencyType("weekends")
      } else {
        setFrequencyType("custom")
        setCustomDays(freq)
      }

      setNotificationTime(habitToEdit.notificationTime || "")
      setColor(habitToEdit.color)
    } else {
      // Reset form for new habit
      setName("")
      setFrequencyType("daily")
      setCustomDays([])
      setNotificationTime("")
      setColor("#6C5CE7")
    }
  }, [habitToEdit, open])

  const handleSubmit = () => {
    let frequency: number[] = []

    switch (frequencyType) {
      case "daily":
        frequency = [0, 1, 2, 3, 4, 5, 6] // All days
        break
      case "weekdays":
        frequency = [1, 2, 3, 4, 5] // Monday to Friday
        break
      case "weekends":
        frequency = [0, 6] // Sunday and Saturday
        break
      case "custom":
        frequency = customDays
        break
    }

    const habitData = {
      id: habitToEdit ? habitToEdit.id : Date.now().toString(),
      name,
      frequency,
      notificationTime,
      color,
      completedDates: habitToEdit ? habitToEdit.completedDates : [],
    }

    if (habitToEdit) {
      updateHabit(habitData)
    } else {
      addHabit(habitData)
    }

    onOpenChange(false)
  }

  const toggleCustomDay = (day: number) => {
    if (customDays.includes(day)) {
      setCustomDays(customDays.filter((d) => d !== day))
    } else {
      setCustomDays([...customDays, day])
    }
  }

  const colorOptions = [
    "#6C5CE7", // Primary Purple
    "#00CEC9", // Mint
    "#00B894", // Success Green
    "#FD79A8", // Pink
    "#FDCB6E", // Yellow
  ]

  const weekdays = ["일", "월", "화", "수", "목", "금", "토"]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{habitToEdit ? "습관 수정하기" : "새 습관 추가하기"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Habit Name */}
          <div className="space-y-2">
            <Label htmlFor="habit-name">습관 이름</Label>
            <Input
              id="habit-name"
              placeholder="습관 이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Frequency */}
          <div className="space-y-2">
            <Label>반복 주기</Label>
            <RadioGroup value={frequencyType} onValueChange={setFrequencyType}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="daily" id="daily" />
                <Label htmlFor="daily">매일</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="weekdays" id="weekdays" />
                <Label htmlFor="weekdays">평일</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="weekends" id="weekends" />
                <Label htmlFor="weekends">주말</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom">커스텀</Label>
              </div>
            </RadioGroup>

            {/* Custom Days Selection */}
            {frequencyType === "custom" && (
              <div className="mt-2 flex justify-between">
                {weekdays.map((day, index) => (
                  <Button
                    key={index}
                    type="button"
                    variant="outline"
                    className={cn("h-8 w-8 p-0", customDays.includes(index) && "bg-[#6C5CE7] text-white")}
                    onClick={() => toggleCustomDay(index)}
                  >
                    {day}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Time */}
          <div className="space-y-2">
            <Label htmlFor="notification-time">알림 시간</Label>
            <div className="flex items-center space-x-2">
              <Select value={notificationTime} onValueChange={setNotificationTime}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="알림 시간 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">알림 없음</SelectItem>
                  {Array.from({ length: 24 }).map((_, hour) => (
                    <SelectItem key={hour} value={`${hour.toString().padStart(2, "0")}:00`}>
                      {hour < 12 ? "오전" : "오후"} {hour % 12 || 12}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Clock className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-2">
            <Label>색상 태그</Label>
            <div className="flex space-x-2">
              {colorOptions.map((colorOption) => (
                <button
                  key={colorOption}
                  type="button"
                  className={cn(
                    "h-8 w-8 rounded-full border-2",
                    color === colorOption ? "border-gray-900" : "border-transparent",
                  )}
                  style={{ backgroundColor: colorOption }}
                  onClick={() => setColor(colorOption)}
                />
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <Button className="mt-4 w-full bg-[#6C5CE7] hover:bg-[#6C5CE7]/90" onClick={handleSubmit} disabled={!name}>
            {habitToEdit ? "수정하기" : "추가하기"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
