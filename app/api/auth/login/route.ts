import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth-service/auth-service';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    
    console.log('로그인 시도:', { email });
    
    try {
      // 로그인 서비스 호출
      const { user, token } = await authService.loginUser(email, password);
      
      // 응답 데이터 준비
      const responseData = { 
        message: '로그인 성공', 
        userId: user._id, 
        name: user.name,
        email: user.email
      };
      
      // 쿠키에 토큰 저장 및 응답 생성
      const response = NextResponse.json(responseData, { status: 200 });
      
      response.cookies.set({
        name: 'auth_token',
        value: token,
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7일
        sameSite: 'strict'
      });
      
      return response;
    } catch (err) {
      console.error('인증 실패:', err instanceof Error ? err.message : err);
      
      // 사용자 인증 실패 응답
      return NextResponse.json(
        { error: err instanceof Error ? err.message : '로그인에 실패했습니다.' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('로그인 오류:', error);
    return NextResponse.json(
      { error: '로그인 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}