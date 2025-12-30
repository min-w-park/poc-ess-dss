# **Frontend → Next.js**

# **Backend API → Go (HTTP REST API)**

# **Analysis Engine → Python (독립 실행 & Lambda 대응 가능)**

# **DB → PostgreSQL or SQLite (MVP는 SQLite 추천)**

# **Storage → Local / S3 대응 가능 구조**

# **Deployment → Docker Compose (개발용) → AWS (후기 버전)**

---

# 왜 이런 구조인가?

| 계층 | 선택 이유 |
| --- | --- |
| Next.js | UI 개발 속도 빠름, 분석 결과 시각화 쉬움 |
| Go API | 안정성·속도 좋고, API Gateway처럼 동작하기 적합 |
| Python | 시뮬레이션/분석/Pandas/Numpy 사용 용이 |
| SQLite | MVP 단순성 + 파일 기반 저장으로 Docker에 최적 |
| S3(옵션) | 파일 업로드 기반 분석에 필요 (MVP는 로컬스토리지) |
| Docker | 1인 개발에 최적, AWS 이전도 쉬움 |

---

# ================================================

# 🟧 **전체 시스템 구성도 (MVP Docker 기준)**

# ================================================

```
┌────────────────────────────────────┐
│             Frontend               │
│           Next.js (3000)           │
└────────────────────────────────────┘
                  |
                  ▼
┌────────────────────────────────────┐
│               Backend              │
│       Go API Server (8080)         │
│   - Auth (optional)                │
│   - CSV upload                     │
│   - Save analysis request          │
│   - Call Python engine             │
└────────────────────────────────────┘
                  |
   Python exec/HTTP call/Docker call
                  ▼
┌────────────────────────────────────┐
│           Analysis Engine          │
│    Python Worker (FastAPI/CLI)     │
│  - CSV parsing                     │
│  - SoC simulation                  │
│  - SMP/PV loading                  │
│  - KPI calculation                 │
│  - Optional: Contract check        │
│  Output: JSON + PNG                │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│               Database             │
│       SQLite or Postgres           │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│             Storage                │
│     Local folder (./storage)       │
│      AWS S3 equivalent layer       │
└────────────────────────────────────┘

```

---

# ================================================

# 🟩 **전체 작업 리스트 (상세 버전)**

# ================================================

각 단계별로 **현실적인 2개월 일정**을 기준으로 설계했다.

---

# 🔵 1) **프로젝트 초기 세팅 (3~5일)**

### ✔ Next.js 프로젝트 생성

- next.js + typescript
- tailwindcss
- react-query or swr
- axios 설치

### ✔ Go API 기본 구조

- go mod init
- Router: chi 또는 gin
- CORS 세팅
- `/health` 엔드포인트

### ✔ Python Analysis Engine 세팅

- venv
- FastAPI or CLI 선택
- pandas, numpy 설치
- uvicorn 또는 subprocess 기반 실행

### ✔ Docker Compose 구조 만들기

`docker-compose.yml`:

- next
- go-api
- python-engine
- db (SQLite는 파일만 필요)

---

# 🔵 2) **UI MVP 작업 (Next.js)**

### ✔ 1) 메인 페이지

- CSV 업로드
- ESS spec 입력 (용량, 효율, SoC 범위 등)
- Submit 버튼

### ✔ 2) 분석 결과 페이지

- SoC 그래프
- 충방전 그래프
- PV/SMP 그래프
- KPI 테이블
- 오류 탐지 결과
- 분석 리포트 다운로드 링크

### ✔ 3) 대시보드 컴포넌트

- Charts: Recharts or ECharts
- Form: react-hook-form

---

# 🔵 3) **Go Backend 작업**

### ✔ 1) CSV 업로드 API

- POST /analysis/upload
- 파일 저장 (./storage 혹은 S3 abstraction)
- 분석 요청 정보 DB 저장

### ✔ 2) 분석 요청 API

- POST /analysis/run
- Python 엔진 호출(subprocess or HTTP)

### ✔ 3) 분석 결과 반환

- JSON 포맷 정의:

```json
{
  "soc_series": [...],
  "charge_series": [...],
  "discharge_series": [...],
  "pv_series": [...],
  "smp_series": [...],
  "kpi": {
    "round_trip_efficiency": 0.87,
    "peak_reduction": 12.3
  },
  "errors": ["SoC violation at 13:00"],
  "contract_risk": {
    "hours_ok": 3.5,
    "required_hours": 4
  }
}

```

### ✔ 4) DB 저장 구조

SQLite 스키마:

```
analysis_requests
  id
  file_path
  created_at
  status
  result_json

```

---

# 🔵 4) **Python Analysis Engine 작업**

### ✔ 1) Data loader

- CSV 파싱
- 시간대 정규화
- SMP/PV 데이터 로드 (로컬 파일 or API)

### ✔ 2) ESS 제약조건 처리

- SoC 초기값
- ESS 용량(Wh)
- 효율(충/방전)
- SoC min/max

### ✔ 3) 시뮬레이션

- charging/discharging 계산
- SoC 타임라인 생성

### ✔ 4) KPI 계산

- 피크 억제
- PV self-consumption
- round-trip efficiency
- SoC violation 카운트

### ✔ 5) 오류 탐지

- SoC 경계 위반
- 역방전 여부
- PV surplus 버림 여부
- ESS 과충전 여부

### ✔ 6) 추가 기능 (중장기 계약 대응)

- 방전 지속시간 체크
- 출력 부족 경고
- Contract risk score 계산

### ✔ 7) JSON 반환

---

# 🔵 5) **스토리지 & DB (MVP 기준)**

## ✔ MVP DB 추천: **SQLite**

이유:

- Docker에서 파일 기반 저장
- 간단함
- Go에서 접근 쉬움
- AWS 이전 시 Postgres로 마이그레이션 간단

DB가 필요 없는 수준이라면 JSON 파일로도 가능하나,

분석 기록 저장을 위해 DB 추천.

---

# 🔵 6) **Docker 구성**

### docker-compose.yml (구조 예시)

```yaml
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"

  api:
    build: ./api
    ports:
      - "8080:8080"
    depends_on:
      - python

  python:
    build: ./analysis
    ports:
      - "8000:8000"

  db:
    image: sqlite browser...?? (Optional)

```

SQLite는 로컬 파일 기반이므로 별도 컨테이너 필요 없음.

---

# 🔵 7) **CI/CD (추후)**

- GitHub Actions
- Docker build & push
- AWS ECS Fargate or Lambda + API Gateway

---

# ================================================

# 🟩 **전체 작업 로드맵 (2개월)**

# ================================================

## **1주차**

- 프로젝트 세팅
- Next.js + Go + Python 스켈레톤 완성
- Docker Compose 통신 확인

## **2주차**

- CSV 업로드 UI
- Go API → Python 호출 기능
- Python CSV 파싱 & SoC 기본 시뮬레이션

## **3주차**

- KPI 계산
- 오류 탐지 기능
- Next.js 결과 페이지 UI

## **4주차**

- PV/PV 데이터 연동
- ESS 제약조건 정확화
- 그래프 시각화 고도화

## **5주차**

- 리포트 출력(JSON/HTML)
- 간단 로그인(Optional)
- SQLite 데이터 저장

## **6주차**

- 중장기 계약 위험 분석 추가(간단 버전)
- UI 폴리싱
- Docker 최종 구성

## **7~8주차**

- QA / 버그 수정
- MVP 배포
- 무료 대시보드 웹페이지 제작

---

# ================================================

# 🔥 **결론 (전체 구조 요약)**

# ================================================

### ✔ Next.js (UI)

- 업로드
- 시각화
- 리포트 표시

### ✔ Go API (통신/관리)

- 파일 관리
- Python 호출
- 결과 반환
- DB 저장

### ✔ Python 엔진 (분석의 핵심)

- SoC 시뮬레이션
- KPI
- 오류 탐지
- 계약 리스크

### ✔ Docker

- 모든 컨테이너 로컬 통합 환경 구성

### ✔ DB: SQLite

- MVP에 최적
- AWS 이전 시 Postgres로 이동