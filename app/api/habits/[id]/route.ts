import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/mongodb';
import Habit from '@/models/Habit';
import { getUserIdFromRequest } from '@/lib/auth';
import { habitService } from '@/lib/local-storage/mock-db';

// 습관 상세 조회
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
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
    
    let habit;
    
    if (useLocalStorage) {
      // 로컬 스토리지 모드
      habit = await habitService.findHabitById(params.id, userId);
    } else {
      // MongoDB 모드
      habit = await Habit.findOne({ _id: params.id, userId });
    }
    
    if (!habit) {
      return NextResponse.json(
        { error: '습관을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ habit }, { status: 200 });
  } catch (error) {
    console.error('습관 조회 오류:', error);
    return NextResponse.json(
      { error: '습관을 조회하는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// 습관 수정
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
      const updateData = { name, description, color, frequency };
      habit = await habitService.updateHabit(params.id, userId, updateData);
    } else {
      // MongoDB 모드
      habit = await Habit.findOneAndUpdate(
        { _id: params.id, userId },
        { name, description, color, frequency },
        { new: true }
      );
    }
    
    if (!habit) {
      return NextResponse.json(
        { error: '습관을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ habit }, { status: 200 });
  } catch (error) {
    console.error('습관 수정 오류:', error);
    return NextResponse.json(
      { error: '습관을 수정하는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

// 습관 삭제
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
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
    
    let habit;
    
    if (useLocalStorage) {
      // 로컬 스토리지 모드
      habit = await habitService.deleteHabit(params.id, userId);
    } else {
      // MongoDB 모드
      habit = await Habit.findOneAndDelete({ _id: params.id, userId });
    }
    
    if (!habit) {
      return NextResponse.json(
        { error: '습관을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { message: '습관이 삭제되었습니다.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('습관 삭제 오류:', error);
    return NextResponse.json(
      { error: '습관을 삭제하는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}