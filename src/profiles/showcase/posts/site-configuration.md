---
title: 예시 사이트를 내 블로그로 바꾸기
description: 개인 프로필에서 사이트명, 메뉴, 홈 배경, 링크와 분류 표시를 바꿉니다.
pubDate: 2026-11-15
category: 블로그 구축
tags: [사용법, Astro]
---

먼저 `personal/` 같은 개인 프로필 폴더를 엽니다. 사이트 정보는 `site.ts`, 링크는 `links.ts`에서 수정합니다. 글은 `posts/`, 공용 이미지는 `images/`에 둡니다 `images/`.

## 사이트명과 메뉴, 홈 바꾸기

| 바꿀 항목 | `site.ts`에서 찾을 설정 |
| :--- | :--- |
| 사이트명, 공개 주소와 작성자 | `siteName`, `siteUrl`, `author` |
| 상단 메뉴와 아이콘 버튼 | `navigation`, `socialLinks` |
| 홈 제목 영역과 배경 | `homeHero` |
| 보관함, 태그, 분류와 링크 페이지의 배경 | `pageBackdrops` |
| 분류 아이콘, 색과 설명 | `categoryMeta` |

프로필의 `images/hero.webp`에 배경을 저장하고 `homeHero.background`에 `/images/hero.webp`를 입력합니다. 글의 `category`와 이름이 같은 `categoryMeta` 항목의 설명이 분류 페이지에 표시됩니다.

## 링크 페이지 수정하기

`links.ts`의 `linkGroups`에서 그룹을, `techLinks`에서 링크를 관리합니다. 각 링크의 `group`은 그룹 ID입니다. `featured: true`를 지정하면 큰 카드로 표시하고 `home: true`로 설정한 링크는 홈에 최대 세 개까지 표시합니다.

## VS Code에서 작업하기

[TowardsLight 블로그 확장 프로그램](https://github.com/iceforYuri/TowardsLight_extension)으로 템플릿과 프로필을 연결합니다. 사이트 정보에서 기본 정보, 메뉴와 홈을 설정하고 링크 관리에서 그룹과 링크를 수정합니다. 저장 후 미리 보기에서 올바른 프로필이 적용됐는지 확인하세요.

> [!TIP] 배포 전 도메인 확인
> 프로필의 `siteUrl`에 전체 공개 주소를 입력하거나 배포 환경에서 `SITE_URL`을 설정하세요. 이 값은 RSS, 사이트맵, 대표 주소를 만드는 데 쓰입니다.
