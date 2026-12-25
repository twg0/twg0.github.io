---
title: 블로그 글쓰기 시작하기
description: 개인 프로필을 만들고 첫 Markdown 글을 작성한 뒤 로컬에서 결과를 확인합니다.
pubDate: 2026-11-19
category: 블로그 구축
tags: [사용법, 글쓰기, Markdown]
cover: image/write-a-post/cover.webp
coverAlt: 따뜻한 빛 속에 펼친 공책을 상아색과 황토색으로 그린 추상 유화
featured: true
---

TowardsLight 예시 사이트입니다. 로컬에 프로필을 만들고 짧은 글을 올려 보세요. 제목과 요약, 분류가 홈과 글 보관함, RSS에 함께 표시됩니다 RSS.

## 개인 프로필 만들기

[템플릿 저장소](https://github.com/iceforYuri/TowardsLight) 루트에서 의존성을 설치하고 다음 명령을 실행합니다:

```bash
npm install
npm run new-profile -- personal
npm run dev
```

처음 생성한 `personal/`의 `site.ts`, `links.ts`, `posts/`, `images/`에는 각각 사이트 정보, 링크, 글, 공용 이미지를 저장합니다. 루트에 `personal/site.ts`가 있으면 로컬 미리 보기에서 자동으로 읽습니다. 별도 콘텐츠 저장소는 `SITE_PROFILE_DIR`로 지정할 수 있습니다.

## 첫 글 쓰기

프로필의 `posts/`에 `hello.md`를 만듭니다. YAML 메타데이터를 채운 뒤 2단계 제목부터 본문을 씁니다. 파일명에 따라 주소는 `/posts/hello`가 됩니다 `/posts/hello`.

```yaml
---
title: 첫 번째 글
description: 이 블로그를 시작한 이유를 기록합니다.
pubDate: 2026-11-19
category: 수필
tags: [글쓰기, 일상]
draft: true
---
```

### 표지 또는 삽화 추가하기

이미지를 `posts/image/hello/`에 넣습니다. 메타데이터에 `cover: image/hello/cover.webp`를 쓰고 `coverAlt`에 그림을 설명합니다. 본문에는 `![이미지 설명](image/hello/detail.webp)`처럼 넣습니다. 텍스트만 있다면 표지 항목을 생략합니다.

> [!TIP] 홈 추천 글
> 추천할 글에 `featured: true`를 추가하세요. 홈에 최대 세 편까지 표시하며 최근 글 목록에서는 중복을 피합니다.

## 미리 보기와 배포

`npm run dev` 명령으로 로컬에서 미리 봅니다. 작성을 마치면 `draft`를 `false`로 바꾸고 `npm run frontmatter:check`와 `npm run build`를 실행합니다. `dist/`에 생성된 파일을 정적 호스팅 서비스에 배포할 수 있습니다.

VS Code에서는 [TowardsLight 블로그 확장 프로그램](https://github.com/iceforYuri/TowardsLight_extension)을 사용해 사이드바에서 글 속성과 삽화를 편집하고 미리 볼 수 있습니다.
