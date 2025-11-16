# 주유소 최저가 안내 시스템

현재 위치 기반 최저가 주유소를 찾아주는 서비스입니다.

## 기능

- 📍 현재 위치 기반 주유소 검색
- 💰 최저가 주유소 추천
- 🗺️ 지도 연동 (Phase 3)
- 🔐 소셜 로그인 (카카오, 네이버, Google) (Phase 4)

## 기술 스택

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **API**: OPINET 주유소 가격 API

## 시작하기

### 1. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
# OPINET 주유소 가격 API
OPINET_API_KEY=your_opinet_api_key_here

# 카카오맵 API (Phase 3에서 사용)
KAKAO_MAP_API_KEY=your_kakao_map_api_key_here

# 카카오 로그인 (Phase 4에서 사용)
KAKAO_CLIENT_ID=your_kakao_client_id_here
KAKAO_CLIENT_SECRET=your_kakao_client_secret_here
KAKAO_REDIRECT_URI=http://localhost:3000/api/auth/kakao/callback

# 네이버 로그인 (Phase 4에서 사용)
NAVER_CLIENT_ID=your_naver_client_id_here
NAVER_CLIENT_SECRET=your_naver_client_secret_here
NAVER_REDIRECT_URI=http://localhost:3000/api/auth/naver/callback

# Google OAuth (Phase 4에서 사용)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

### 2. API 키 발급

#### OPINET API 키 발급
1. [OPINET 고객센터](https://www.opinet.co.kr/user/custapi/custApiInfo.do) 접속
2. 회원가입 및 로그인
3. API 키 발급 신청

### 3. 의존성 설치 및 실행

```bash
# 의존성 설치 (이미 완료됨)
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

## API 엔드포인트

### 주변 주유소 검색
```
GET /api/gas-stations?x=경도&y=위도&radius=반경&prodcd=제품코드&sort=정렬
```

**파라미터:**
- `x` (필수): 경도
- `y` (필수): 위도
- `radius` (선택): 검색 반경 (미터, 기본값: 5000)
- `prodcd` (선택): 제품 코드 (B027: 휘발유, D047: 경유, 기본값: B027)
- `sort` (선택): 정렬 방식 (1: 가격순, 2: 거리순, 기본값: 1)

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "stations": [...],
    "cheapest": {...},
    "count": 10
  }
}
```

### 주유소 상세 정보
```
GET /api/gas-stations/[id]
```

## 프로젝트 구조

```
usingopenapi/
├── app/                    # Next.js App Router
│   ├── api/               # API 라우트
│   │   └── gas-stations/  # 주유소 API
│   ├── layout.tsx
│   └── page.tsx
├── lib/                   # 유틸리티 및 라이브러리
│   └── api/              # API 클라이언트
│       └── opinet.ts     # OPINET API 클라이언트
├── types/                 # TypeScript 타입 정의
│   └── gas-station.ts
└── .env.local            # 환경 변수 (직접 생성 필요)
```

## 개발 단계

- ✅ **Phase 1**: 프로젝트 초기화 및 OPINET API 연동
- ⏳ **Phase 2**: 위치 기반 서비스 구현
- ⏳ **Phase 3**: 지도 연동 (카카오맵/네이버맵)
- ⏳ **Phase 4**: 소셜 로그인 (카카오/네이버/Google)
- ⏳ **Phase 5**: 추가 기능 (가격 알림, 즐겨찾기 등)

## 라이선스

MIT
