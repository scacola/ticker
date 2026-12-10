# AGENTS.md

## 대회 정보: Supabase Builder Day × Devin: Seoul

- 원문: [Luma 공지](https://luma.com/supabase-builder-day-seoul), [Rules](https://supabase.com/builderday/rules), [FAQ](https://supabase.com/builderday/faq)
- 일시: 2026-12-10(목), 오프라인 전용 (AB180 Airbridge, 강남파이낸스플라자 20층, 테헤란로 419)
- 형식: 90분 buildathon, 14개 도시 동시 진행. 주제 없음 (앱, 도구, 게임 등 무엇이든 가능)
- 서울 파트너 도구: Devin. 다른 AI 도구도 자유롭게 쓸 수 있다.
- 제출 플랫폼: https://supabase.com/builderday (Supabase 계정으로 로그인)

### 일정 (KST)

| 시간 | 내용 |
|---|---|
| 18:30-18:50 | 체크인, 식사 |
| 18:50-19:00 | 오프닝 |
| 19:00-19:10 | 토크 "From AI Sessions to AI Engineering Teams" (James Yeon) |
| 19:10-19:20 | 규칙 설명 |
| **19:20-20:50** | **빌드와 투표 (90분)** |
| 20:50-21:10 | 결선 3팀 피치와 심사 |
| 21:10-21:20 | 수상자 발표 |
| 21:20-22:00 | 네트워킹 |

90분 타임라인:
- 0-60분: 빌드, 제출, 투표를 한다. 투표는 0분부터 열리지만 순위는 보이지 않는다.
- 60-90분: 대형 화면에 리더보드가 뜬다. 빌드, 제출, 투표는 계속할 수 있다.
- 90분: 투표가 마감되고 top 3가 발표된다.

## 반드시 지킬 제약 (어기면 실격)

1. **개인전.** 팀은 없고 1인당 프로젝트 1개만 낸다.
2. **Supabase 기능을 실제로 사용한다.** Database, Auth, Storage, Edge Functions, Realtime 중 최소 하나를 써야 한다. Supabase client를 import만 하면 사용으로 치지 않는다. 플랫폼이 코드를 읽어 사용한 기능을 표시한다.
3. **모든 코드는 대회 90분 안에 작성한다.** 이전에 만든 repo, starter, 템플릿, 파일을 쓸 수 없다. 미리 만든 테이블, 화면, 다이어그램, 기능 목록, 프롬프트도 금지다. 미리 가져올 수 있는 것은 한 문장짜리 아이디어뿐이다.
   - 허용: 일반적인 앱 생성 명령(예: `create-next-app`), 공개 라이브러리, [supabase.com/library](https://supabase.com/library)의 블록과 프롬프트
4. **제출물 3가지**
   - 공개 live URL (localhost는 받지 않는다. Vercel, Netlify 등에 배포한다)
   - **public** GitHub repo (private은 받지 않는다)
   - 연결된 Supabase 계정과 사용한 Supabase 프로젝트
5. 체크인한 사람만 제출할 수 있다. Luma 이메일과 Supabase 이메일이 다르면 계정 페이지에서 6자리 코드로 연결한다.

## 제출 메커니즘 (전략상 중요)

- 제출은 1회이고 **수정할 수 없다.** 90분 전까지는 삭제하고 다시 낼 수 있지만, 새 제출은 득표 0부터 다시 시작한다.
- 제출하는 순간 플랫폼이 **미리보기(사이트 녹화 영상, title, description, icon)를 고정**한다. 투표자는 이 미리보기를 보고 프로젝트를 열지 결정한다.
- title, description, icon은 **페이지에서 자동으로 읽는다** (`<title>`, meta description, favicon). 그러니 제출 전에 사이트에 설정해 둔다.
- 별도 이미지를 올릴 수 없고 데모 영상이나 슬라이드도 필요 없다.
- 제출 후에도 90분까지 계속 빌드할 수 있다. 링크로 들어온 사람은 최신 버전을 보지만 미리보기는 바뀌지 않는다.
- **제출 시점:** 핵심 기능 하나가 동작하고, 처음 본 사람도 페이지에서 몇 초 안에 무엇인지 이해할 수 있을 때 낸다. 빈 페이지로 일찍 내지 않고, 89분까지 미루지도 않는다.

## 투표와 심사

- 1인 최대 10표, 프로젝트당 1표, 1표 = 1점. 자기 프로젝트에는 투표할 수 없다.
- Scout(비공개 초청 인원)의 1표는 5점이다. 60분 이후 top 10 밖의 프로젝트도 살펴본다.
- 리더보드는 득표 수가 아닌 **점수** 기준이다. 상위 3개가 피치에 진출하고, 동점이면 호스트가 정한다.
- 피치: 3분 발표와 2분 Q&A. 대형 화면에서 실제로 써 보이는 것이 가장 좋다.
- 심사위원은 리더보드 투표에 참여하지 않는다. 다음 3가지를 같은 비중으로 보고 각자 1개 프로젝트를 고른다.
  1. **동작하는가?** 온라인 상태이고 피치에서 말한 대로 작동한다.
  2. **친구에게 보여주고 싶은가?** 재미있거나, 영리하거나, 놀랍다.
  3. **명확한가?** 몇 초 안에 이해되고, 왜 중요한지 피치가 설명한다.

## 공정성 검사 (Fair play)

- 제출하면 자동 검사가 Supabase 사용 방식, 커밋 기록, 프로젝트가 오늘 이전에 존재했는지를 확인한다.
- flag가 걸리면 호스트가 승인할 때까지 리더보드에서 숨겨진다 (그동안 득표 0). 이때는 호스트에게 Supabase 대시보드를 열어 앱이 데이터를 읽고 쓰는 곳을 보여 준다.
- **커밋이 2-3개뿐이면 flag의 가장 흔한 원인이 된다.**

## 상품

- 서울: 우승자는 Meta Quest 3, Supabase 크레딧 $300, swag을 받는다. 나머지 결선 2명은 크레딧 $150과 swag을 받는다.
- 글로벌: 각 도시 결선 3명씩 총 42명 중 Supabase 팀이 고른다. 12/11(금) Launch Week 16 마지막에 발표한다.
  - 1위 MacBook Pro, Supabase 크레딧 $1,000, Stripe 크레딧 $3,000
  - 2위 Mac mini, Supabase 크레딧 $750, Stripe 크레딧 $2,000
  - 3위 MacBook Neo, Supabase 크레딧 $500, Stripe 크레딧 $1,000
- 프로젝트 소유권은 본인에게 있다. 대회 중에는 공개되고, Supabase가 홍보에 쓸 수 있다.

## 에이전트 작업 규칙 (이 repo 한정)

- **기능 하나, 변경 하나마다 커밋한다.** 공정성 검사를 통과하려면 잘게 나눈 커밋 기록이 필요하다. 커밋 메시지는 한국어로 쓴다.
- repo는 public으로 GitHub에 push하고 live URL로 배포해야 한다 (push와 배포는 사용자 승인 후 진행).
- Supabase 기능(Database 등)이 실제 코드 경로에서 읽고 쓰여야 한다. 빠르게 붙이려면 supabase.com/library 블록을 우선 검토한다.
- 첫 화면이 프로젝트를 스스로 설명해야 한다. 명확한 `<title>`, meta description, favicon을 일찍 설정한다.
- 우선순위: 핵심 기능 하나를 동작시킨다 → 배포한다 → 제출한다 → 계속 개선한다. 작은 것이 동작하는 편이 큰 것이 안 되는 것보다 낫다.
- 대회 전에 작성한 코드나 에셋을 가져오지 않는다.

## Supabase 연결 컨텍스트

이 앱에는 이미 만들어 둔 `builder-day-seoul` 프로젝트를 사용한다.
새 프로젝트를 만들지 않고, 기존 `ChewCoach`, `diet_dashboard` 프로젝트도 수정하지 않는다.

- 플랜 / 리전: Free / Seoul (ap-northeast-2)
- Project ref: `kwsxubqfioozyfcponig`
- Project URL: https://kwsxubqfioozyfcponig.supabase.co
- Dashboard: https://supabase.com/dashboard/project/kwsxubqfioozyfcponig
- 상태: 생성 완료. 앱 테이블과 마이그레이션은 아직 없다.
- 새 테이블에는 RLS(Row Level Security)가 자동으로 적용된다. 테이블을 만들 때 필요한 policy를 함께 작성한다.

CLI 연결: `supabase link --project-ref kwsxubqfioozyfcponig`

### 비밀값 규칙

- 프론트엔드에는 Project URL과 publishable key만 쓴다.
- DB 비밀번호, secret key, service_role 키는 채팅, 로그, Git 어디에도 남기지 않는다. `.env*`는 `.gitignore`에 넣는다.
- CLI에서 DB 비밀번호가 필요하면 대시보드에서 재설정해야 한다. 이 작업은 사용자에게 요청한다.

## 제품: Ticker — "Tinder, but for your portfolio"

주식 포트폴리오로 투자 성향을 분석하고, 그 성향을 바탕으로 소개팅을 잡아 주는 앱이다. UI는 영어로 만든다. 디자인은 Tinder나 진지한 데이트 앱처럼 미감 있게 만든다.

### 사용자 스토리 (확정)

MVP (제출 전):
1. 랜딩: 헤드라인 "Tinder, but for your portfolio"와 예시 결과 카드가 스와이프되는 애니메이션, CTA를 보여 준다.
2. 가입 없이 Supabase anonymous 세션으로 들어오고, 닉네임만 입력한다.
3. 입력: 포트폴리오 스크린샷을 업로드하거나 샘플 포트폴리오 3–4개 중 하나를 고른다. 이미지는 저장하지 않는다.
4. 결과 카드: 성향 유형(이모지), 리스크 점수(0–100), roast 한 줄, dating bio 한 줄. 이 카드가 프로필이 된다.
5. 스와이프 덱: 실제 유저와 평범한 가상 인물 seed가 섞여 나온다. seed임을 표시하지 않는다. 카드마다 궁합 점수와 이유를 보여 준다. 궁합은 리스크 보완으로 점수를 매기고, 공통 종목은 문구에 넣는다.
6. 서로 like하면 매칭된다. seed는 자동으로 like back한다. 실제 유저끼리는 Realtime으로 "It's a match!"를 알린다.

제출 후 (시간이 부족하면 가장 먼저 뺀다):
7. 매칭된 상대와 Realtime 채팅을 한다. seed는 OpenAI가 캐릭터 성향대로 답장한다.

- Vision LLM: OpenAI (`OPENAI_API_KEY`는 Edge Function secret으로 둔다)

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->

## 작업 메모 (세션에서 얻은 교훈)

- 배포: GitHub `scacola/ticker`의 main에 push하면 Vercel이 자동 배포한다. live URL은 https://ticker-pi-gules.vercel.app 이다.
- 검증 명령: `npm run build`, `npx oxlint`, `supabase db push`(DB 비밀번호 없이 동작), `supabase functions deploy <name> --use-api`
- DB 정리: `supabase db query --linked "<SQL>"`로 SQL을 바로 실행할 수 있다.
- `supabase config push`는 확인 질문에 `n`을 입력해도 적용될 수 있다. 실행하기 전에 `config.toml`을 원격 값과 맞춰 둔다.
- 화면 확인: `/tmp/shots`에 `playwright-core`를 설치하고 시스템 Chrome(`executablePath`)을 써서 390×844 모바일로 전체 흐름을 캡처한다.
  - headless Chrome을 `--window-size`로 직접 띄우면 최소 너비가 약 500px이라 화면이 잘려 보인다.
- 폰트: Chrome에서는 `ui-monospace`가 Courier로 대체된다. 숫자는 Inter에 `tabular-nums`를 쓴다.
- 서브에이전트: explore 서브에이전트는 PNG를 볼 수 없어서 디자인 리뷰가 코드 기반으로만 나온다. 스크린샷 대조는 메인이 직접 한다.
- 병렬 작업: 공용 계약(types, supabase client, stub)을 먼저 커밋하고 파일 소유권을 나누면 서브에이전트끼리 충돌하지 않는다. 커밋은 메인이 기능 단위로 한다.
