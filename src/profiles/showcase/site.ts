export interface FlipItem {
  icon: string;
  text: string;
  href?: string;
}

export interface FlipPanel {
  label: string;
  items: FlipItem[];
}

export const site = {
  siteName: '빛을 모은 기록',
  /** RSS와 대표 주소에 사용할 사이트 전체 주소 */
  siteUrl: 'https://blog.example.com',
  siteNameEn: 'SHIGUANG',
  author: '빛을 모으는 사람',
  bio: '꿈을 좇던 시절, 나뭇잎 사이로 비친 빛 속에서 지난 순간을 하나씩 헤아립니다',
  shortBio: '코드를 쓰고 글을 쓰며 문제를 이해해 가는 과정을 기록합니다.',
  avatar: '/images/avatar.svg',
  /** 프로필 사진 자르기 기준 위치 */
  avatarPosition: 'center',
  /** system은 시스템 설정을 따르고 light와 dark는 테마를 고정한다. */
  themeDefault: 'system' as 'system' | 'light' | 'dark',
  email: 'hi@example.com',
  navigation: [
    { label: 'Home', href: '/', icon: 'home' },
    { label: 'Archive', href: '/archive', icon: 'archive' },
    { label: 'Tags', href: '/tags', icon: 'tag' },
    { label: 'Categories', href: '/categories', icon: 'folder' },
    { label: 'Links', href: '/links', icon: 'link' },
  ],
  socialLinks: [
          { label: 'GitHub', href: 'https://github.com/iceforYuri', icon: 'github' },
          { label: 'Extension', href: 'https://github.com/iceforYuri/TowardsLight_extension', icon: 'puzzle' },
          { label: 'Template', href: 'https://github.com/iceforYuri/TowardsLight', icon: 'database' }
        ],
  homeHero: {
    greeting: '빛을 모은 기록',
    titleEn: 'TowardsLight',
    tagline: '디지털 세상을 지키는 이의 작은 온라인 공간',
    intro:
      '어제의 기억을 더듬으니 그날의 망설임이 오늘과 같습니다',
    background: '/images/hero-bg-2.svg',
    /** auto는 보정한 배경의 밝기에 따라 글자색을 선택한다. */
    textMode: 'auto' as 'auto' | 'on-dark' | 'on-light',
  },
  pageBackdrops: {
    archive: '',
    tags: '',
    categories: '',
    links: '',
  },

  /** 페이지별 제목과 설명. 상세 페이지는 개별 템플릿을 쓴다. */
  pages: {
    archive: { title: '글 보관함', titleEn: 'Archive', description: '지금까지 쓴 글을 연도별로 모았습니다.' },
    tags: { title: '태그', titleEn: 'Tags', description: '분류보다 세부적인 주제로 글을 묶었습니다.' },
    categories: { title: '카테고리', titleEn: 'Categories', description: '오랫동안 관심을 둔 주제별로 글을 모았습니다.' },
    links: { title: '링크', titleEn: 'Links', description: '자주 쓰는 도구와 즐겨 찾는 커뮤니티, 신뢰하는 플랫폼을 직접 골랐습니다.' },
    notFound: {
      title: '페이지를 찾을 수 없습니다',
      description: '링크가 만료됐거나 주소가 잘못됐을 수 있습니다. 아래 링크로 돌아가 글을 찾아보세요.',
    },
  },
  currentStatus: {
    mode: 'building' as 'writing' | 'building' | 'available' | 'offline',
    text: '블로그 이전 작업 중 · Astro',
  },
  stack: ['Astro', 'TypeScript', 'Node.js', 'SQLite', 'Tailwind-free CSS'],
  /** 분류별 아이콘, 색과 설명. 설정이 없으면 기본값을 사용한다. */
  categoryMeta: {
    프론트엔드: {
      icon: 'code',
      tone: 'contrast',
      description: '브라우저 렌더링, 성능, 프레임워크와 상호작용',
    },
    도구: {
      icon: 'wrench',
      tone: 'contrast',
      description: '일상 업무의 효율을 높이는 소프트웨어와 작업 방식',
    },
    수필: {
      icon: 'pen-line',
      tone: 'accent',
      description: '기술 밖의 이야기와 기술이 일상과 만나는 순간에 대한 생각',
    },
    '시행착오 기록': {
      icon: 'rocket',
      tone: 'accent',
      description: '처음부터 무언가를 만들어 실행하기까지의 과정',
    },
    '블로그 구축': {
      icon: 'layers',
      tone: 'steel',
      description: '이 블로그의 콘텐츠 구조, 설정과 테마',
    },
  } as Record<string, { icon: string; tone: 'accent' | 'contrast' | 'steel'; description: string }>,
  /** 홈 소개 아래 두 패널을 주기적으로 전환한다. */
  flipRow: {
    interval: 3000,
    panels: [
      {
        label: 'STACK',
        items: [
          { icon: 'omega', text: 'Astro' },
          { icon: 'file-type', text: 'TypeScript' },
          { icon: 'cpu', text: 'Node.js' },
          { icon: 'database', text: 'SQLite' },
          { icon: 'wind', text: 'Tailwind-free CSS' },
        ],
      },
      {
        label: 'CONNECT',
        items: [
          { icon: 'github', text: 'github.com/chenshiguang', href: 'https://github.com' },
          { icon: 'mail', text: 'hi@example.com', href: 'mailto:hi@example.com' },
          { icon: 'map-pin', text: '항저우' },
          { icon: 'rss', text: 'RSS 구독', href: '/rss.xml' },
        ],
      },
    ] as FlipPanel[],
  },
} as const;

export type SiteConfig = typeof site;
