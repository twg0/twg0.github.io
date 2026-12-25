/** 링크 그룹 전체에 적용할 색이다. 생략하면 중립색을 쓴다. */
export type LinkGroupTone = 'accent' | 'contrast' | 'steel';

export interface LinkGroupDef {
  /** 그룹 참조용 식별자로 빌드 시 검사한다. */
  id: string;
  /** 화면에 표시할 이름 */
  label: string;
  description: string;
  tone?: LinkGroupTone;
}

/** 링크는 그룹 id를 참조하며 label은 화면에 표시한다. */
export const linkGroups = [
  { id: 'towards-light', label: 'TowardsLight', description: '흐르는 빛을 담고 소중한 순간을 모으다', tone: 'accent' },
  { id: 'code', label: 'Code', description: '코드 저장소와 오픈 소스 프로젝트', tone: 'steel' },
  { id: 'build', label: 'Build', description: '블로그와 평소 프로젝트의 빌드 도구',
      tone: 'contrast'
},
  { id: 'write', label: 'Write', description: '글쓰기 플랫폼과 메모 도구',
      tone: 'steel'
},
  { id: 'explore', label: 'Explore', description: '공부하고 사실을 확인하는 곳'
},
  { id: 'community', label: 'Community', description: '자주 찾는 커뮤니티', tone: 'contrast' },
  { id: 'tools', label: 'Tools', description: '평소 쓰는 소프트웨어' },
  { id: 'elsewhere', label: 'Elsewhere', description: '저를 만날 수 있는 다른 곳' },
  { id: 'currently-using', label: 'Currently Using', description: '현재 사용하는 서비스' },
] as const satisfies readonly LinkGroupDef[];

export type LinkGroupId = (typeof linkGroups)[number]['id'];

export interface TechLink {
  title: string;
  description: string;
  href: string;
  /** linkGroups에 선언된 id만 사용할 수 있다. */
  group: LinkGroupId;
  icon?: string;
  external?: boolean;
  featured?: boolean;
  /** 홈에 표시할 링크를 featured와 별도로 지정한다. */
  home?: boolean;
  status?: string;
}

export const techLinks: TechLink[] = [
  {
    title: 'GitHub',
    description: '코드와 실험, 작은 오픈 소스 프로젝트',
    href: 'https://github.com/iceforYuri',
    group: 'code',
    icon: 'github',
    external: true,
    featured: true,
    home: true,
    status: '매일 사용',
  },
  {
    title: 'Codeberg',
    description: '대형 플랫폼에 묶어 두고 싶지 않은 저장소를 보관합니다',
    href: 'https://codeberg.org',
    group: 'code',
    icon: 'git-branch',
    external: true,
  },
  {
                                title: 'TowardsLight-Plunge',
                                description: 'TowardsLight 전용 블로그 관리 확장 프로그램',
                                href: 'https://github.com/iceforYuri/TowardsLight_extension',
                                group: 'build',
                                icon: 'puzzle',
                                external: true,
                                featured: true,
                                home: true,
                                status: 'available',
                              },
  {
      title: 'Astro',
      description: '이 블로그의 기반입니다. 콘텐츠에 집중하고 브라우저에 보내는 자바스크립트 양을 줄입니다',
      href: 'https://astro.build',
      group: 'build',
      icon: 'rocket',
      external: true,
      featured: true,
      status: '이 사이트에서 사용',
    },
  {
      title: 'Vite',
      description: '평소 프로젝트의 기본 빌드 도구입니다. 속도가 빠릅니다',
      href: 'https://vite.dev',
      group: 'build',
      icon: 'zap',
      external: true,
    },
  {
      title: 'MDN Web Docs',
      description: 'Web API를 확인할 때 가장 먼저 찾는 믿을 만한 곳입니다',
      href: 'https://developer.mozilla.org',
      group: 'explore',
      icon: 'book-open',
      external: true,
      featured: true
    },
  {
      title: 'web.dev',
      description: '성능과 사용성에 관한 체계적인 글을 다시 읽을 때마다 새롭게 배웁니다',
      href: 'https://web.dev',
      group: 'explore',
      icon: 'compass',
      external: true,
    },
  {
      title: 'Hacker News',
      description: '매일 제목을 훑고 눈에 띄는 글을 읽습니다',
      href: 'https://news.ycombinator.com',
      group: 'community',
      icon: 'message-square',
      external: true,
    },
  {
      title: 'V2EX',
      description: '중국어 기술 커뮤니티에서 다른 사람들의 작업을 살펴봅니다',
      href: 'https://www.v2ex.com',
      group: 'community',
      icon: 'messages-square',
      external: true,
    },
  {
      title: '소수파(SSPAI)',
      description: '긴 글을 쓸 때 문단 배치와 호흡을 참고합니다',
      href: 'https://sspai.com',
      group: 'write',
      icon: 'pen-line',
      external: true,
    },
  {
      title: 'Obsidian',
      description: '로컬 Markdown 파일에 초안을 쓴 뒤 공개합니다',
      href: 'https://obsidian.md',
      group: 'write',
      icon: 'notebook-pen',
      external: true,
      status: '주로 쓰는 메모 도구',
    },
  {
      title: 'Raycast',
      description: '앱 실행과 클립보드 기록, 창 관리를 한곳에서 처리합니다',
      href: 'https://www.raycast.com',
      group: 'tools',
      icon: 'command',
      external: true,
    },
  {
      title: 'Excalidraw',
      description: '구조도와 개념도를 빠르게 그립니다',
      href: 'https://excalidraw.com',
      group: 'tools',
      icon: 'pen-tool',
      external: true,
    },
  {
      title: 'Mastodon',
      description: '글 한 편으로 묶기 어려운 짧은 생각을 가끔 올립니다',
      href: 'https://mastodon.social',
      group: 'elsewhere',
      icon: 'at-sign',
      external: true,
    },
  {
      title: 'RSS 리더',
      description: 'RSS로 구독할 블로그를 직접 선택합니다',
      href: 'https://netnewswire.com',
      group: 'currently-using',
      icon: 'rss',
      external: true,
      status: '40개 이상 구독 중',
    },
  {
      title: 'TowardsLight',
      description: 'nothing is impossible',
      href: 'https://towardslight.vercel.app/',
      group: 'towards-light',
      icon: 'home',
      featured: true,
    },
  {
      title: 'TowardsLight 개인 사이트',
      description: '개인 블로그에 놀러 오세요！',
      href: 'https://towardslightcontent.vercel.app/',
      group: 'towards-light',
      icon: 'archive',
      external: true,
      featured: true,
      status: 'upgrading',
      home: true,
    },
];

// 등록되지 않은 그룹을 참조하면 빌드를 중단한다.
const declaredGroups = new Set<string>(linkGroups.map((g) => g.id));
for (const link of techLinks) {
  if (!declaredGroups.has(link.group)) {
    throw new Error(`[links] "${link.title}" 의 group "${link.group}" 값이 linkGroups에 없습니다`);
  }
}

export function linksByGroup() {
  return linkGroups.map((g) => ({ ...g, links: techLinks.filter((l) => l.group === g.id) }));
}
