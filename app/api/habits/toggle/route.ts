import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Habit from '@/models/Habit';
import { getUserIdFromRequest } from '@/lib/auth';
import { habitService } from '@/lib/local-storage/mock-db';

export async function POST(request: Request) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: '인증이 필요합니다.' },
        { status: 401 }
      );
    }
    
    const { habitId, date } = await request.json();
    const toggleDate = new Date(date);
    toggleDate.setHours(0, 0, 0, 0);
    
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    let habit;
    
    if (useLocalStorage) {
      // 로컬 스토리지 모드
      habit = await habitService.findHabitById(habitId, userId);
      
      if (!habit) {
        return NextResponse.json(
          { error: '습관을 찾을 수 없습니다.' },
          { status: 404 }
        );
      }
      
      // 완료 날짜 확인
      const dateString = toggleDate.toISOString().split('T')[0];
      const existingDateIndex = habit.completedDates.findIndex(d => 
        new Date(d).toISOString().split('T')[0] === dateString
      );
      
      // 이미 완료된 날짜라면 제거, 아니면 추가
      if (existingDateIndex >= 0) {
        habit.completedDates.splice(existingDateIndex, 1);
      } else {
        habit.completedDates.push(toggleDate);
      }
      
      // 업데이트된 습관 저장
      habit = await habitService.updateHabit(habitId, userId, habit);
      
    } else {
      // MongoDB 모드
      habit = await Habit.findOne({ _id: habitId, userId });
      
      if (!habit) {
        return NextResponse.json(
          { error: '습관을 찾을 수 없습니다.' },
          { status: 404 }
        );
      }
      
      // 완료 날짜 확인
      const dateString = toggleDate.toISOString().split('T')[0];
      const existingDateIndex = habit.completedDates.findIndex(d => 
        d.toISOString().split('T')[0] === dateString
      );
      
      // 이미 완료된 날짜라면 제거, 아니면 추가
      if (existingDateIndex >= 0) {
        habit.completedDates.splice(existingDateIndex, 1);
      } else {
        habit.completedDates.push(toggleDate);
      }
      
      await habit.save();
    }
    
    return NextResponse.json(
      { message: '습관 상태가 업데이트되었습니다.', habit },
      { status: 200 }
    );
  } catch (error) {
    console.error('습관 토글 오류:', error);
    return NextResponse.json(
      { error: '습관 상태를 업데이트하는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}