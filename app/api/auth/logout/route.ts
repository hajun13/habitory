import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json(
    { message: '로그아웃 성공' },
    { status: 200 }
  );
  
  // auth_token 쿠키 삭제
  response.cookies.set({
    name: 'auth_token',
    value: '',
    expires: new Date(0),
    path: '/',
  });
  
  return response;
}