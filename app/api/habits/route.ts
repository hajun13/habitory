import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Habit from '@/models/Habit';
import { getUserIdFromRequest } from '@/lib/auth';
import { habitService } from '@/lib/local-storage/mock-db';

// 습관 목록 가져오기
export async function GET(request: Request) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: '인증이 필요합니다.' },
        { status: 401 }
      );
    }
    
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    let habits;
    
    if (useLocalStorage) {
      // 로컬 스토리지 모드
      habits = await habitService.findHabitsByUserId(userId);
    } else {
      // MongoDB 모드
      habits = await Habit.find({ userId });
    }
    
    return NextResponse.json({ habits }, { status: 200 });
  } catch (error) {
    console.error('습관 조회 오류:', error);
    return NextResponse.json(
      { error: '습관 목록을 가져오는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// 새 습관 추가
export async function POST(request: Request) {
  try {
    const userId = await getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json(
        { error: '인증이 필요합니다.' },
        { status: 401 }
      );
    }
    
    const { name, description, color, frequency } = await request.json();
    
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    let habit;
    
    if (useLocalStorage) {
      // 로컬 스토리지 모드
      habit = await habitService.createHabit({
        userId,
        name,
        description,
        color,
        frequency,
        completedDates: []
      });
    } else {
      // MongoDB 모드
      habit = await Habit.create({
        userId,
        name,
        description,
        color,
        frequency,
        completedDates: []
      });
    }
    
    return NextResponse.json({ habit }, { status: 201 });
  } catch (error) {
    console.error('습관 생성 오류:', error);
    return NextResponse.json(
      { error: '습관을 생성하는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}