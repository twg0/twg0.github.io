# 서재혁의 포트폴리오와 블로그

[TowardsLight](https://github.com/iceforYuri/TowardsLight)를 적용한 Astro 정적 사이트입니다. 배포 주소는 `https://twg0.github.io`입니다.

## 로컬 실행

Node.js 24 이상에서 저장소 루트의 터미널로 실행합니다.

```bash
npm ci
npm run dev
```

`http://localhost:4321`에서 확인할 수 있습니다. 배포 전에는 `npm run build`로 검증합니다.

## 내용 수정

- 이름, 소개, 메뉴, 링크: `src/profiles/personal/site.ts`, `src/profiles/personal/links.ts`
- 프로젝트, 기술, 타임라인: `src/data/portfolio.ts`
- 글: `src/profiles/personal/posts/*.md`
- 프로필 사진: `src/profiles/personal/images/profile.jpg`

타임라인 항목은 `src/data/portfolio.ts`의 `timeline` 배열에 날짜(`YYYY-MM`), 표시할 기간, 분류(학교·교육·자격증·취업), 제목, 설명을 추가합니다. 실제 정보가 확인된 항목만 사이트에 표시합니다.

글에는 `title`, `description`, `pubDate`, `category`, `tags`를 입력합니다. `draft: true`인 글은 사이트에 표시되지 않습니다. `first-post.md`는 비공개 작성 예시입니다.

글 목록의 왼쪽 분류 메뉴는 `src/profiles/personal/site.ts`의 `categoryMenu`에서 직접 관리합니다. 새 태그를 메뉴에 추가할 때는 해당 카테고리의 `tags`에 `{ label: '표시 이름', tag: '글의 태그 값' }`을 넣고, 글 파일의 `tags`에도 같은 태그 값을 추가하세요. 예를 들어 프로젝트 글에 `메리츠화재해상보험`을 추가하면 **프로젝트 → 메리츠화재해상보험**에서 보입니다. 메뉴에 등록하지 않은 기술 태그는 기존 태그 페이지에서 계속 사용할 수 있습니다.

## GitHub Pages 배포

저장소 이름을 `twg0.github.io`로 만들고 `main` 브랜치를 푸시합니다. GitHub 저장소의 **Settings → Pages → Build and deployment**에서 **GitHub Actions**를 선택하면 `.github/workflows/deploy.yml`이 배포합니다.

방문 통계가 필요하면 GA4 웹 데이터 스트림에서 측정 ID를 만든 뒤 저장소 **Settings → Secrets and variables → Actions → Variables**에 `GA4_MEASUREMENT_ID`로 등록합니다. 값이 비어 있으면 추적 스크립트가 삽입되지 않습니다.

테마 출처와 라이선스는 `THIRD_PARTY_NOTICES.md`를 참고하세요.
