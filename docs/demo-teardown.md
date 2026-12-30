# 콜드메일 체험용 데모 배포 및 삭제(Teardown) 기록

- 생성일: 2026-12-29
- 목적: 콜드메일 수신자가 매장 운영 ERP와 직원 개인사이트(`/therapist`)를 가상 데이터로 가볍게 체험할 수 있는 격리 데모 환경
- 격리 원칙: 실운영 Cloudflare Worker / PlanetScale DB / `main` / `preview/1018-ledger-counter-ux`와 **완전 분리**

---

## 1. 생성된 리소스 목록 (삭제 대상)

| 플랫폼 | 항목 | 이름 / 값 | 식별자(ID) |
| --- | --- | --- | --- |
| **Vercel** | 팀 | `noahs-projects-731be159` | `team_fGZaevoOIWwaUq9Nlstf7QpO` |
| **Vercel** | 프로젝트 | `lotus-spa-erp-demo` | `prj_yvjRoyuX0yyZDgniaj5qRnaKIfal` |
| **Vercel** | 도메인 | `https://lotus-spa-erp-demo.vercel.app` | — |
| **Vercel** | Cron Job | 매일 `0 20 * * *` UTC (베트남 03:00) → `/api/demo/reset` | 프로젝트 삭제 시 자동 제거 |
| **Neon (Vercel 통합)** | DB 리소스명 | `lotus-spa-erp-demo-sg` | Store ID: `store_8elrwteJeYjKUNfe` |
| **Neon (Vercel 통합)** | Neon 프로젝트 | `dry-mountain-86566048` (리전: `ap-southeast-1` / `sin1`) | Installation: `icfg_SxJTR4cQnBGjP53PSMPI4wzT` |
| **Neon (Vercel 통합)** | 호스트 | `ep-super-water-brru02fy-pooler.c-6.ap-southeast-1.aws.neon.tech` | — |
| **Git / GitHub** | 브랜치 | `demo/cold-email-sandbox` (기준: `preview/1018-ledger-counter-ux` `969a882`) | `lsy9344/vietnam_massage` |

> **비용 참고**: Neon은 설치 단위 Launch 플랜(Autosuspend 켜짐, 유휴 시 $0, 실제 접속 시간만 $0.106/CU-시간)이며, Vercel은 Hobby 플랜입니다. 데모가 더 이상 필요 없으면 아래 2절 순서대로 Neon DB와 Vercel 프로젝트를 삭제하면 추가 비용이 전혀 발생하지 않습니다.

---

## 2. 나중에 데모 버전 완전히 지우는 방법

### (A) CLI로 한 번에 삭제 (권장)

```bash
# 1) Vercel 프로젝트와 Neon DB 연결 해제 후 Neon DB 삭제
vercel integration resource disconnect lotus-spa-erp-demo-sg lotus-spa-erp-demo --yes
vercel integration resource remove lotus-spa-erp-demo-sg --yes

# 2) Vercel 데모 프로젝트 삭제 (도메인·환경변수·Cron 함께 삭제됨)
vercel project rm lotus-spa-erp-demo --yes

# 3) 로컬 .vercel 링크 폴더 정리
rm -rf .vercel

# 4) Git 데모 브랜치 삭제 (선택 — 코드 기록을 남기고 싶으면 생략)
#    주의: 상세페이지 소스(output/marketing/landing-uiux)도 이 브랜치에 있다. 지우기 전에 다른 브랜치로 옮긴다.
git checkout preview/1018-ledger-counter-ux
git branch -D demo/cold-email-sandbox
git push origin --delete demo/cold-email-sandbox
```

### (B) 웹 대시보드에서 삭제 (CLI를 안 쓸 때)

1. **Vercel 프로젝트 삭제**: Vercel 대시보드 (`noah's projects`) → `lotus-spa-erp-demo` → **Settings → General → Delete Project**
2. **Neon DB 삭제**: Vercel 대시보드 (`noah's projects`) → **Storage** → `lotus-spa-erp-demo-sg` (`dry-mountain-86566048`) → **Settings → Delete Database**
   - ⚠️ **주의**: `neon-cinnabar-horizon`(`erp-fish`) 등 다른 프로젝트 DB는 건드리지 말 것!
3. **GitHub 브랜치 삭제**: `lsy9344/vietnam_massage` → Branches → `demo/cold-email-sandbox` 삭제

---

## 3. 절대 건드리면 안 되는 실운영 리소스

| 플랫폼 | 리소스 | 용도 |
| --- | --- | --- |
| **Cloudflare Workers** | `vietnam-massage-erp` (`vietnam-massage-erp.boothy-selectroom.workers.dev`) | 실운영 ERP |
| **Cloudflare Preview** | `app-expansion-vietnam-massage-erp.boothy-selectroom.workers.dev` | 실운영 프리뷰 |
| **PlanetScale Postgres** | `erp-vietnam-massage-sg` (Hyperdrive `vietnam-massage-erp-db`) | 실운영 DB |
| **Git Branches** | `main`, `preview/1018-ledger-counter-ux` | 실운영·프리뷰 코드 |

---

## 4. 콜드메일 공유 링크 및 체험 계정

- **기본 진입 (역할 선택 화면)**:
  - 한국어: `https://lotus-spa-erp-demo.vercel.app/sign-in?lang=ko`
  - 베트남어: `https://lotus-spa-erp-demo.vercel.app/sign-in?lang=vi`
- **매장 운영 ERP 바로 입장 (관리자)**:
  - 한국어: `https://lotus-spa-erp-demo.vercel.app/sign-in?demo=admin&lang=ko`
  - 베트남어: `https://lotus-spa-erp-demo.vercel.app/sign-in?demo=admin&lang=vi`
- **직원 개인사이트 바로 입장 (Therapist 모바일, `01 Linh`)**:
  - 한국어: `https://lotus-spa-erp-demo.vercel.app/sign-in?demo=therapist&lang=ko`
  - 베트남어: `https://lotus-spa-erp-demo.vercel.app/sign-in?demo=therapist&lang=vi`
- **수동 로그인 계정** (비밀번호 공통: `DemoSpa!2026`, 데모 보호 가드로 변경·잠금·비활성화 차단됨):
  - 관리자: `demo_admin`
  - 카운터: `demo_counter`
  - 직원 개인사이트 (`01 Linh`): `demo_therapist`

---

## 5. 수동으로 즉시 데이터 초기화가 필요할 때

매일 베트남 시간 03:00(`0 20 * * *` UTC)에 자동 초기화됩니다. 즉시 다시 초기화하려면:

```bash
# Vercel에 설정된 CRON_SECRET으로 API 호출
curl -X POST "https://lotus-spa-erp-demo.vercel.app/api/demo/reset" \
  -H "Authorization: Bearer <CRON_SECRET>"
```
