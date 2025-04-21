import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 공개 경로 정의
  const publicPaths = ['/login', '/register'];
  
  // 현재 경로가 공개 경로인지 확인
  const isPublicPath = publicPaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );
  
  // API 경로는 각 API 핸들러에서 인증 처리
  if (request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.next();
  }
  
  // 쿠키에서 인증 토큰 확인
  const authToken = request.cookies.get('auth_token')?.value;
  
  // 로그인하지 않은 사용자가 보호된 경로에 접근 시 리디렉션
  if (!authToken && !isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // 이미 로그인한 사용자가 로그인/회원가입 페이지에 접근 시 리디렉션
  if (authToken && isPublicPath) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public assets)
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};