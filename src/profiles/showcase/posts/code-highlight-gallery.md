---
title: 코드, 표와 수식
description: 간단한 빌드 검사를 예로 들어 코드 강조, 가로 스크롤 표, KaTeX 수식과 Mermaid 흐름도를 소개합니다.
pubDate: 2026-11-17
category: 프론트엔드
tags: [Markdown, 서식, Astro]
cover: image/code-highlight-gallery/cover.webp
coverAlt: 강철빛 작업대에 따뜻한 빛이 비치는 격자무늬 추상 유화
featured: true
---

기술 노트에는 명령어와 결과, 원리를 함께 담을 수 있습니다. 배포 전 검사 항목을 예로 들어 각 요소가 어떻게 보이는지 살펴봅니다.

## 코드와 명령어

코드 울타리 뒤에 `bash`나 `ts`처럼 언어를 쓰면 언어 표시와 복사 버튼이 나타납니다.

```bash
npm run frontmatter:check
npm run build
```

```ts
type Post = { title: string; draft?: boolean };

function publishedTitles(posts: Post[]): string[] {
  return posts.filter((post) => !post.draft).map((post) => post.title);
}
```

## 검사 결과를 표로 기록하기

네 가지 검사 예시입니다. 좁은 화면에서는 표를 좌우로 밀어 볼 수 있습니다.

| 검사 항목 | 실행 시점 | 예상 결과 | 실패 시 먼저 확인할 곳 |
| :--- | :--- | :--- | :--- |
| 글 메타데이터 | 커밋 전 | 필수 항목이 있고 날짜를 읽을 수 있음 | Markdown 상단의 YAML |
| 표지와 삽화 | 로컬 미리 보기 | 표지와 본문 이미지가 표시됨 | 경로와 파일명의 대소문자 |
| 초안 여부 | 글 목록 생성 시 | 초안이 RSS와 보관함에서 제외됨 | 글의 `draft` 필드 |
| 페이지 빌드 | 배포 전 | `dist/`에 정적 파일 생성 | 터미널의 첫 오류 |

## 판단 기준을 수식으로 나타내기

전체 검사 수가 $n$이고 $i$번째 결과가 $x_i$일 때 통과는 $1$, 실패는 $0$으로 기록합니다. 통과율은 다음과 같습니다:

$$
\mathrm{PassRate} = \frac{1}{n}\sum_{i=1}^{n}x_i, \qquad n > 0.
$$

## 흐름도로 순서 나타내기

버튼을 누르면 그림과 원본 코드를 전환할 수 있습니다. 빌드 환경에 Playwright Chromium이 없으면 Mermaid 코드가 그대로 표시됩니다.

```mermaid
flowchart LR
  Draft[Markdown] --> Check[Check metadata]
  Check --> Preview[Preview and build]
  Preview --> Publish[Publish]
```
