import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { userService } from './local-storage/mock-db';

export interface JwtPayload {
  userId: string;
}

export async function getUserIdFromRequest(request: Request): Promise<string | null> {
  try {
    const cookie = request.headers.get('cookie');
    if (!cookie) return null;
    
    const authToken = cookie
      .split(';')
      .map(c => c.trim())
      .find(c => c.startsWith('auth_token='))
      ?.split('=')[1];
    
    if (!authToken) return null;
    
    // 토큰 검증
    const decoded = jwt.verify(
      authToken,
      process.env.JWT_SECRET || 'fallback_secret'
    ) as JwtPayload;
    
    const userId = decoded.userId;
    
    // 로컬 스토리지 모드인 경우 사용자 존재 확인
    if (process.env.MONGODB_URI === 'false') {
      // 사용자가 존재하는지 확인
      const user = await userService.findUserById(userId);
      if (!user) return null;
    }
    
    return userId;
  } catch (error) {
    console.error('토큰 검증 오류:', error);
    return null;
  }
}