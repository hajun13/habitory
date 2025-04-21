# Habitory - 습관 추적 앱

Habitory는 일상적인 습관을 추적하고 관리하는 웹 애플리케이션입니다. 사용자 친화적인 인터페이스와 직관적인 디자인으로 새로운 습관을 형성하고 기존 습관을 유지하는 데 도움을 줍니다.

![스크린샷](./public/screenshot1.png)

## 주요 기능

- 🔐 **사용자 인증**: 회원가입, 로그인, 로그아웃 기능
- ✅ **습관 관리**: 습관 생성, 수정, 삭제 및 완료 체크
- 📊 **통계 및 분석**: 시간 경과에 따른 습관 완료율 시각화
- 📱 **반응형 디자인**: 모바일과 데스크톱 환경 모두 지원
- 🌙 **다크 모드**: 사용자 선호에 따른 테마 설정
- 🔄 **오프라인 지원**: 인터넷 연결 없이도 기본 기능 사용 가능

## 기술 스택

- **프론트엔드**:
  - Next.js 15
  - React 19
  - TypeScript
  - Tailwind CSS
  - shadcn/ui (Radix UI 기반)
  - Recharts (데이터 시각화)

- **백엔드**:
  - Next.js API Routes
  - MongoDB (Atlas)
  - Mongoose
  - JWT 인증

- **배포**:
  - 배포 플랫폼 선택 가능 (Vercel, Netlify 등)

## 시작하기

### 사전 요구사항

- Node.js 18 이상
- pnpm 패키지 매니저
- MongoDB 데이터베이스 (원격 또는 로컬)

### 설치

1. 저장소 클론:
```bash
git clone https://github.com/hajun13/habitory.git
cd habitory
```

2. 종속성 설치:
```bash
pnpm install
```

3. 환경 변수 설정:
`.env.local` 파일을 프로젝트 루트에 생성하고 다음 내용을 추가합니다:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

4. 개발 서버 실행:
```bash
pnpm dev
```

5. 브라우저에서 http://localhost:3000 으로 접속합니다.

## 사용 방법

1. 회원가입 또는 로그인을 합니다.
2. '+' 버튼을 클릭하여 새 습관을 추가합니다.
3. 습관 항목을 클릭하여 완료 상태를 토글합니다.
4. '통계' 탭에서 습관 완료율을 확인합니다.
5. '설정' 탭에서 앱 설정을 관리합니다.

## 폴더 구조

```
habitory/
├── app/               # Next.js 앱 라우터
│   ├── api/           # API 라우트
│   └── ...            # 페이지 컴포넌트
├── components/        # UI 컴포넌트
│   ├── ui/            # 기본 UI 컴포넌트
│   └── ...            # 비즈니스 로직 컴포넌트
├── lib/               # 유틸리티 및 서비스
│   ├── auth-service/  # 인증 관련 로직
│   ├── db/            # 데이터베이스 연결
│   └── ...            
├── models/            # MongoDB 모델 스키마
├── hooks/             # 커스텀 React 훅
├── public/            # 정적 리소스
└── styles/            # 전역 스타일
```

## 라이선스

이 프로젝트는 MIT 라이선스에 따라 배포됩니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 기여 방법

1. 이 저장소를 포크합니다.
2. 새 기능 브랜치를 생성합니다 (`git checkout -b feature/amazing-feature`).
3. 변경 사항을 커밋합니다 (`git commit -m 'Add some amazing feature'`).
4. 브랜치에 푸시합니다 (`git push origin feature/amazing-feature`).
5. Pull Request를 생성합니다.

## 연락처

프로젝트 관리자 - [이메일](mailto:chhajun01@naver.com)

프로젝트 링크: [https://github.com/hajun13/habitory](https://github.com/hajun13/habitory)
