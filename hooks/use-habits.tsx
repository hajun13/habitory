"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { toast } from "sonner"

type Habit = {
  id: string
  name: string
  frequency: number[] // 0-6 for days of week (0 = Sunday)
  notificationTime?: string
  color: string
  completedDates: string[] // ISO date strings
}

// MongoDB 모델과 클라이언트 Habit 타입 간 변환 함수
const transformHabitFromServer = (serverHabit: any): Habit => ({
  id: serverHabit._id || serverHabit.id,
  name: serverHabit.name,
  frequency: serverHabit.frequency,
  notificationTime: serverHabit.notificationTime,
  color: serverHabit.color,
  // MongoDB의 Date 객체를 ISO 문자열로 변환
  completedDates: serverHabit.completedDates.map((date: string | Date) => 
    date instanceof Date ? date.toISOString() : date
  )
})

const transformHabitToServer = (clientHabit: Habit) => ({
  name: clientHabit.name,
  frequency: clientHabit.frequency,
  notificationTime: clientHabit.notificationTime,
  color: clientHabit.color
})

type HabitsContextType = {
  habits: Habit[]
  loading: boolean
  error: string | null
  addHabit: (habit: Omit<Habit, "id" | "completedDates">) => Promise<Habit>
  updateHabit: (habit: Habit) => Promise<Habit>
  deleteHabit: (id: string) => Promise<boolean>
  toggleHabit: (id: string, date: Date) => Promise<Habit>
  resetHabits: () => void
  refreshHabits: () => Promise<void>
}

const HabitsContext = createContext<HabitsContextType | undefined>(undefined)

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  // 습관 목록 가져오기
  const fetchHabits = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/habits');
      
      if (!response.ok) {
        // 401 인증 에러면 무시 (미들웨어에서 리디렉션)
        if (response.status === 401) {
          setHabits([]);
          return;
        }
        
        const data = await response.json();
        throw new Error(data.error || '습관을 불러오는 데 실패했습니다.');
      }
      
      const data = await response.json();
      setHabits(data.habits.map(transformHabitFromServer));
      setError(null);
    } catch (err) {
      console.error('Error fetching habits:', err);
      
      // 서버 연결 실패 시 localStorage에서 로드
      const savedHabits = localStorage.getItem("habits");
      if (savedHabits) {
        try {
          setHabits(JSON.parse(savedHabits));
          toast.warning("오프라인 모드로 전환되었습니다. 데이터는 동기화되지 않습니다.");
        } catch (e) {
          console.error("Failed to parse habits from localStorage", e);
        }
      }
      
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  };

  // 새 습관 추가
  const addHabit = async (habit: Omit<Habit, "id" | "completedDates">) => {
    try {
      setLoading(true);
      
      // 서버에 요청
      const response = await fetch('/api/habits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformHabitToServer(habit as Habit)),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '습관을 추가하는 데 실패했습니다.');
      }
      
      const newHabit = transformHabitFromServer(data.habit);
      setHabits(prevHabits => [...prevHabits, newHabit]);
      
      // 로컬 스토리지 업데이트
      localStorage.setItem("habits", JSON.stringify([...habits, newHabit]));
      
      return newHabit;
    } catch (err) {
      // 오프라인 모드 지원
      if (!navigator.onLine) {
        const tempId = `temp_${Date.now()}`;
        const newHabit = {
          ...habit,
          id: tempId,
          completedDates: []
        };
        
        setHabits(prevHabits => [...prevHabits, newHabit]);
        localStorage.setItem("habits", JSON.stringify([...habits, newHabit]));
        
        toast.warning("오프라인 모드: 변경사항은 서버에 동기화되지 않습니다.");
        return newHabit;
      }
      
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      toast.error("습관 추가 실패", {
        description: err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.'
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 습관 수정
  const updateHabit = async (habit: Habit) => {
    try {
      setLoading(true);
      
      const response = await fetch(`/api/habits/${habit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformHabitToServer(habit)),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '습관을 수정하는 데 실패했습니다.');
      }
      
      const updatedHabit = transformHabitFromServer({
        ...data.habit,
        // 서버에서 받은 completedDates가 비어있다면 기존 데이터 유지
        completedDates: data.habit.completedDates.length > 0 
          ? data.habit.completedDates 
          : habit.completedDates
      });
      
      setHabits(prevHabits => 
        prevHabits.map(h => (h.id === habit.id ? updatedHabit : h))
      );
      
      // 로컬 스토리지 업데이트
      localStorage.setItem("habits", JSON.stringify(
        habits.map(h => (h.id === habit.id ? updatedHabit : h))
      ));
      
      return updatedHabit;
    } catch (err) {
      // 오프라인 모드 지원
      if (!navigator.onLine) {
        setHabits(prevHabits => 
          prevHabits.map(h => (h.id === habit.id ? habit : h))
        );
        
        localStorage.setItem("habits", JSON.stringify(
          habits.map(h => (h.id === habit.id ? habit : h))
        ));
        
        toast.warning("오프라인 모드: 변경사항은 서버에 동기화되지 않습니다.");
        return habit;
      }
      
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      toast.error("습관 수정 실패", {
        description: err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.'
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 습관 삭제
  const deleteHabit = async (id: string) => {
    try {
      setLoading(true);
      
      const response = await fetch(`/api/habits/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '습관을 삭제하는 데 실패했습니다.');
      }
      
      setHabits(prevHabits => prevHabits.filter(h => h.id !== id));
      
      // 로컬 스토리지 업데이트
      localStorage.setItem("habits", JSON.stringify(
        habits.filter(h => h.id !== id)
      ));
      
      return true;
    } catch (err) {
      // 오프라인 모드 지원
      if (!navigator.onLine) {
        setHabits(prevHabits => prevHabits.filter(h => h.id !== id));
        localStorage.setItem("habits", JSON.stringify(
          habits.filter(h => h.id !== id)
        ));
        
        toast.warning("오프라인 모드: 변경사항은 서버에 동기화되지 않습니다.");
        return true;
      }
      
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      toast.error("습관 삭제 실패", {
        description: err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.'
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 습관 완료 상태 토글
  const toggleHabit = async (id: string, date = new Date()) => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/habits/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ habitId: id, date }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '습관 상태를 변경하는 데 실패했습니다.');
      }
      
      const updatedHabit = transformHabitFromServer(data.habit);
      setHabits(prevHabits => 
        prevHabits.map(h => (h.id === id ? updatedHabit : h))
      );
      
      // 로컬 스토리지 업데이트
      localStorage.setItem("habits", JSON.stringify(
        habits.map(h => (h.id === id ? updatedHabit : h))
      ));
      
      return updatedHabit;
    } catch (err) {
      // 오프라인 모드 지원: 임시로 로컬 상태 토글
      if (!navigator.onLine) {
        const dateStr = date.toISOString();
        const habit = habits.find(h => h.id === id);
        
        if (!habit) {
          throw new Error('습관을 찾을 수 없습니다.');
        }
        
        const isCompleted = habit.completedDates.some(
          d => new Date(d).toDateString() === date.toDateString()
        );
        
        let updatedCompletedDates;
        if (isCompleted) {
          updatedCompletedDates = habit.completedDates.filter(
            d => new Date(d).toDateString() !== date.toDateString()
          );
        } else {
          updatedCompletedDates = [...habit.completedDates, dateStr];
        }
        
        const updatedHabit = {
          ...habit,
          completedDates: updatedCompletedDates
        };
        
        setHabits(prevHabits => 
          prevHabits.map(h => (h.id === id ? updatedHabit : h))
        );
        
        localStorage.setItem("habits", JSON.stringify(
          habits.map(h => (h.id === id ? updatedHabit : h))
        ));
        
        toast.warning("오프라인 모드: 변경사항은 서버에 동기화되지 않습니다.");
        return updatedHabit;
      }
      
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      toast.error("습관 상태 변경 실패", {
        description: err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.'
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetHabits = () => {
    setHabits([]);
    localStorage.removeItem("habits");
  };

  // 초기 데이터 로드
  useEffect(() => {
    fetchHabits();
  }, []);

  return (
    <HabitsContext.Provider
      value={{
        habits,
        loading,
        error,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabit,
        resetHabits,
        refreshHabits: fetchHabits
      }}
    >
      {children}
    </HabitsContext.Provider>
  )
}

export function useHabits() {
  const context = useContext(HabitsContext)
  if (context === undefined) {
    throw new Error("useHabits must be used within a HabitsProvider")
  }
  return context
}
