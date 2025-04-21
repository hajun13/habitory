FROM node:20-alpine AS base

# 필요한 도구 설치
RUN apk add --no-cache libc6-compat
RUN corepack enable

# 작업 디렉토리 설정
WORKDIR /app

# 종속성 설치를 위한 단계
FROM base AS dependencies
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

# 빌드 단계
FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# 환경 변수 설정 (.env 파일이 없는 경우 로컬 스토리지 모드로 작동)
ARG MONGODB_URI
ENV MONGODB_URI=$MONGODB_URI
ARG JWT_SECRET
ENV JWT_SECRET=$JWT_SECRET

# 앱 빌드
RUN pnpm build

# 실행 단계
FROM base AS runner
ENV NODE_ENV production

# 비권한 사용자 추가
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
USER nextjs

# 빌드된 앱 복사
COPY --from=build --chown=nextjs:nodejs /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next ./.next
COPY --from=build --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=build --chown=nextjs:nodejs /app/package.json ./package.json

# 포트 노출 및 시작 명령
EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["pnpm", "start"]
