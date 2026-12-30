# 상세페이지 (콜드 메일·문자용), ui-ux-pro-max로 다시 만든 판

메일·문자·Zalo의 링크를 누르면 처음 열리는 페이지다. 베트남어가 기본이고 한국어 판이 `ko/`에 있다.
흐름: 받은 메시지 → 이 페이지 → 라이브 데모 또는 문의.

- 올라가 있는 곳: https://phan-mem-quan-massage.vercel.app/ (베트남어), https://phan-mem-quan-massage.vercel.app/ko/ (한국어)
- `dist/`는 커밋하지 않는다. `node build.mjs`로 만든다(Node만 있으면 된다).
- `../cold-film`은 저장소에 없다. 화면 그림과 영상을 다시 뽑을 때만 필요하고, 뽑아 둔 것이 `media/`에 있어 페이지를 만드는 데는 필요 없다.

페이지 안의 순서는 첫 화면(장부 다툼과 실제 화면) → 영상(질문 여섯 개) → 네 번 눌러 적어 보기 → 하루 끝 정산 → 사장이 보는 것 → 자리별 화면 → 시작 방법과 질문 → 문의다.

## 보내기 전에 채울 값: `site.config.json`

| 값 | 뜻 | 비어 있으면 |
| --- | --- | --- |
| `brand`, `brandIsWorkingTitle` | 지금 이름 `êm`은 가칭이다. 정하면 이름을 넣고 `false`로 바꾼다 | 배포용으로 만들어지지 않는다 |
| `siteUrl` | 이 페이지를 올릴 주소. 링크 미리보기 그림의 주소가 된다 | 배포용으로 만들어지지 않는다 |
| `zalo`, `phone`, `email` | 문의 버튼. 하나 이상 필요하다 | 배포용으로 만들어지지 않는다 |
| `price.vi`, `price.ko` | "얼마인가요?"의 첫 문장. 예: `"Từ … mỗi tháng."` | "견적을 드립니다"로 나온다 |
| `demoUrl` | 라이브 데모 주소 | |

```bash
node build.mjs            # dist/ 를 만든다. 빠진 값은 알려만 준다
node build.mjs --release  # 빠진 값이 있으면 만들지 않는다
```

`dist/` 폴더를 통째로 정적 호스팅에 올리면 된다. 빌드는 덮어쓰기만 하고 지우지 않는다.

## Vercel에 다시 올리기

프로젝트 이름은 `phan-mem-quan-massage`다. **저장소 루트에서 `vercel`을 돌리지 않는다.** 루트는 데모 앱 `lotus-spa-erp-demo`에 연결돼 있어 데모 앱을 덮어쓴다.

```bash
node build.mjs
node vercel-make.mjs dist <저장소 밖의 새 폴더>   # 페이지가 부르는 파일만 담고 미리보기 메모를 뺀다
vercel link --cwd <새 폴더> --project phan-mem-quan-massage --scope noahs-projects-731be159 --yes
cat <새 폴더>/.vercel/project.json               # projectName이 phan-mem-quan-massage인지 본다
vercel deploy --prod --yes --cwd <새 폴더> --scope noahs-projects-731be159
```

- 상호가 가칭인 동안은 검색에 나오지 않게 `X-Robots-Tag: noindex`를 붙인다(`vercel-make.mjs`의 `headers`). 상호를 정하면 뺀다.
- 지금 계정은 Hobby 요금제다. [Vercel 약관](https://vercel.com/legal/terms) 4항은 Hobby를 개인·비상업용으로만 쓰게 한다. 영업에 쓰기 전에 Pro로 바꾸거나 다른 호스팅으로 옮긴다.

영상은 서버가 구간 요청(Range)을 받아야 장면을 바로 건너뛴다. 받지 않는 곳이면 파일을 통째로 받아서 트는 길로 넘어가므로 동작은 같고 처음 한 번이 느리다.

## 받는 가게 이름 넣기

링크 뒤에 `?quan=`을 붙이면 첫 화면 맨 위("받는 곳"), 체험 장부 머리, 문의 문장에 그 이름이 들어간다. 언어를 바꿔도 이름이 따라간다.

```
https://…/?quan=Sen%20Spa
https://…/ko/?quan=Sen%20Spa
```

이름은 화면에 글자로만 쓰이고 어디에도 저장하거나 보내지 않는다. 이 페이지에는 방문 집계도 없다.

## 모양의 규칙

- **첫 화면은 제품 설명이 아니라 다툼으로 연다.** "KTV는 4콜, 장부는 3콜, 누구 말이 맞죠?" 바로 아래에 답(한 줄을 함께 본다), 버튼, 실제 KTV 화면이 한 화면에 들어온다.
- **네모 획은 콜 수를 셀 때만 쓴다**(`src/tally.mjs`). 베트남에서 표를 셀 때 쓰는 방식으로, 다섯을 "대각선이 하나 있는 네모"로 적는다([개표 안내](https://lsvn.vn/viec-kiem-dem-so-phieu-bau-cho-tung-nguoi-ung-cu-duoc-to-bau-cu-thuc-hien-nhu-the-nao-a170018.html)). 장식으로 쓰면 뜻이 사라진다.
- **색에는 뜻이 하나씩 있다.** 볼펜 파랑은 누를 곳과 적힌 것, 빨강은 어긋난 것, 초록은 맞은 것이다. 강조하려고 빨강이나 초록을 쓰지 않는다. 상태 칩(사용 중, 곧 예약, 지금 가능)만 앱 화면의 색을 따른다.
- 글꼴은 Be Vietnam Pro 400·600·800, 한글은 Pretendard. 본문 17px, 작은 글자도 14px 아래로 내리지 않는다.
- 그림자는 없다. 모서리 12px, 버튼 높이 52px, 누르는 곳은 모두 44px 이상.

### 스킬 검색에서 받아들인 것과 버린 것

| | 받아들임 | 버림과 이유 |
| --- | --- | --- |
| 구성 | 제품을 직접 보여 주는 구성, 문제 → 해결 → 행동 | 후기·로고·도입 수치를 앞세우는 구성: 가진 것이 없다 |
| 모양 | Minimalism & Swiss, Flat, Accessible & Ethical | 짙은 바탕에 빨간 버튼: 빨강은 여기서 "어긋남"이다 |
| 색 | 청구·정산 도구의 남색 + 초록 + 빨강 | 스파 손님용 분홍·라벤더: 읽는 사람은 손님이 아니라 사장이다 |
| 글꼴 | 베트남어용으로 권한 Be Vietnam Pro | Calistoga, Outfit, Playfair Display: 장부처럼 보이지 않는다 |

## 고칠 때

| 고칠 것 | 파일 | 다시 돌릴 것 |
| --- | --- | --- |
| 문구 | `src/copy.vi.mjs`, `src/copy.ko.mjs` | `build.mjs`. 한국어에 새 글자가 생기면 알려 주니 그때만 `fonts.mjs` |
| 모양, 동작 | `src/site.css`, `src/site.js`, `src/page.mjs` | `build.mjs` |
| 화면 그림 | `../cold-film/screens`, `screens/` | `media.mjs`, `build.mjs`. 몇 장만 뽑으려면 `node media.mjs ledger-m tv-m` |
| 링크 미리보기 그림(첫 화면을 고쳤을 때도) | `og.mjs` | `build.mjs` → `og.mjs` → `build.mjs` |
| 글꼴 | `fonts/`의 원본, `fonts.mjs` | `PYFTSUBSET=/경로/pyftsubset node fonts.mjs`(fonttools와 brotli가 필요하다), `build.mjs` |
| 영상 끝 화면의 버튼 글자, 이름 | `src/copy.*.mjs`의 `tryNow`, `site.config.json` | 아래 `film.py`, `build.mjs` |

영상은 `../cold-film`의 원본에서 마지막 2.6초만 다시 그린 것이다. 원본의 버튼 글자는 "메시지로 데모 보기"인데
이 페이지에서는 누르면 바로 데모가 열리기 때문이다. 원본 파일은 건드리지 않는다.
질문을 누르면 가는 시각은 `src/site.js`의 `asks`에 적혀 있으니, 영상을 다시 만들면 그 숫자도 맞춘다.

```bash
~/.local/share/cinetic/.venv/bin/python film.py vi
~/.local/share/cinetic/.venv/bin/python film.py ko
```

## 확인한 것과 남은 것 (2026-12-29)

- Chromium과 WebKit(아이폰 Safari와 같은 계열)에서 두 언어를 폭 320~1440px로 열어 가로 넘침, 누르는 곳 크기, 키보드 조작, 영상, 체험, 문의, 언어 전환을 확인했다. 대비(가장 낮은 곳 4.92:1)와 axe 검사는 Chromium에서 쟀다.
- 안드로이드에서 시스템 글자를 140%까지 키워도 넘치지 않는다. 200%에서는 옆으로 밀린다.
- 실제 휴대전화와 Zalo 앱 안에서는 열어 보지 않았다. 베트남어 원어민도 아직 읽어 보지 않았다.

## 지켜야 하는 약속

- 페이지에 적힌 "저희가 미리 넣어 드립니다"(초기 입력)와 "번호를 지우고 다시 연락드리지 않겠습니다"(수신 거부)는 실제로 지켜야 한다.
- 화면 속 사람, 금액, 시각은 모두 예시다. 고객 후기나 도입 실적은 없어서 넣지 않았다.
- 음악 "Horizons"(JMHBM, CC BY 4.0) 표시는 이용 조건이라 뺄 수 없다. 영상 소리를 켰을 때만 영상 아래에 보인다. 빼려면 영상에서 음악을 빼야 한다.
- 바닥글에는 상호, 소개, 연락처만 둔다(2026-12-30 결정). 수신 거부 안내는 "연락처를 어떻게 알았나"의 답에 있다.
- `lời`(이익)는 남부 말이다. 하노이 쪽에 보낼 때는 `lãi`로 바꾼다.
