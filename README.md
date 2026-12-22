# 청약 알리미

조건(지역, 주택 종류, 시·군·구)을 한 번 정해 두면, 맞는 청약 공고를 서버가 매일 대신 찾아 알려 주는 PWA.

- 배포: https://cheongyak.hibby.my

## 하는 일

| 화면 / 서버    | 내용                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------- |
| 조건 설정      | 지역(여러 개), 주택 종류(APT 분양 / 오피스텔·도시형·민간임대 / 무순위·잔여세대), 시·군·구 칩. 이 기기에만 저장        |
| 공고 목록      | 접수 중(마감 D-day)과 접수 예정(접수 D-day). 순위·지역별 접수일, 전용면적·최고 분양가, 최근 3일 공고에 '새 공고' 표시 |
| 관심 공고      | 카드에서 '관심'을 누르면 맨 위에 모아 두고, 특별공급·순위별 접수·당첨자 발표 전날 18시와 당일 8시에 알림              |
| 알림 켜기      | 홈 화면에 설치한 앱에서 켜면 기기와 조건을 서버에 저장하고 확인 알림 1건                                              |
| 매일 아침 알림 | 매일 KST 08:00 Vercel Cron 이 새 공고를 기기마다 골라 알림 1건으로 묶어 보냄. 같은 공고는 두 번 보내지 않음           |

## 구조

```
src/
├─ app/                      라우트, Route Handler (api/notices, api/districts, api/subscriptions, api/cron/*)
├─ widgets/notice-board/     조건 설정 ↔ 목록 화면
├─ features/
│  ├─ notice-filter/         조건 store(기기 저장)와 설정 폼
│  ├─ notice-favorite/       관심 공고 store 와 버튼
│  └─ push-subscribe/        브라우저 푸시 구독, 알림 켜기/끄기 카드
├─ entities/
│  ├─ notice/                공고 타입·규칙, 청약홈 응답 스키마·mapper, 서버 fetch(server.ts)
│  └─ subscription/          구독 본문 스키마, 저장·삭제·보낸 기록(server.ts)
└─ shared/
   ├─ api/                   axios 클라이언트, Query Factory
   ├─ lib/                   날짜(KST) 유틸, lib/server: env 검증·DB·푸시·로그·오류
   └─ ui/                    Button, Card, Chip, Label (tailwind-variants)
```

- Next.js 16 App Router, TanStack Query, Zustand, Tailwind 4 + tailwind-variants, zod, Prisma 7 + Neon Postgres, web-push
- FSD 계층(app → widgets → features → entities → shared)은 `pnpm lint:fsd` 로 검사
- 작업 규칙: [CLAUDE.md](./CLAUDE.md)

## 개인정보

- 이름, 연락처, 로그인 없음. 서버에는 브라우저가 만든 push endpoint·키와 조건, 관심 공고 id 만 저장
- 조건과 관심 공고는 기기(localStorage)에 두고, 알림을 켠 경우에만 서버로 보냄
- 로그에는 id와 개수만 남김

## 실행

```bash
pnpm install
pnpm dev
pnpm type-check && pnpm lint && pnpm lint:fsd && pnpm test
```

`.env.local` 에 필요한 변수 (값은 `src/shared/lib/server/env.ts` 스키마로 시작 시 검증):

```
DATA_GO_KR_KEY=                 공공데이터포털 한국부동산원_청약홈 분양정보 조회 서비스 인증키
DATABASE_URL=                   Neon (Vercel 연동이 넣어 줌)
DATABASE_URL_UNPOOLED=          마이그레이션용
NEXT_PUBLIC_VAPID_PUBLIC_KEY=   npx web-push generate-vapid-keys
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=                  https://cheongyak.hibby.my
CRON_SECRET=                    32자 이상
```

## 의도적으로 뺀 것

| 뺀 것                         | 이유                                                                                                        |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 특별공급 자격 판정(소득·자산) | 규칙이 복잡하고 틀리면 해로움. 공고 링크로 원문 확인                                                        |
| LH 공공임대                   | 별도 API                                                                                                    |
| 홈 화면 위젯                  | 웹으로는 불가. PWA 설치 + 푸시로 대신함                                                                     |
| 로그인, 별도 백엔드 서버      | 알림 구독은 기기 단위로 충분하고, 서버가 하는 일(공고 중계·구독 저장·발송)이 Route Handler + Cron 으로 충분 |

데이터: 한국부동산원 청약홈 분양정보 조회 서비스 (data.go.kr 15098547)
