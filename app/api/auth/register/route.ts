import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth-service/auth-service';

export async function POST(request: Request) {
  try {
    const { email, name, password } = await request.json();
    
    console.log('회원가입 시도:', { email, name });
    
    try {
      // 사용자 등록 서비스 호출
      const user = await authService.registerUser(email, name, password);
      
      console.log('사용자 생성 완료:', { userId: user._id, email });
      
      // 성공 응답
      return NextResponse.json(
        { message: '회원가입 성공', userId: user._id },
        { status: 201 }
      );
    } catch (err) {
      console.error('회원가입 실패:', err instanceof Error ? err.message : err);
      
      // 회원가입 실패 응답 (이메일 중복 등)
      return NextResponse.json(
        { error: err instanceof Error ? err.message : '회원가입에 실패했습니다.' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('회원가입 오류:', error);
    return NextResponse.json(
      { error: '회원가입 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}