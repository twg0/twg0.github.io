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
  siteName: '서재혁',
  siteUrl: 'https://twg0.github.io',
  siteNameEn: 'JAEHYUK SEO',
  author: '서재혁',
  bio: '약속과 소통을 중요하게 생각하는 백엔드 개발자입니다.',
  shortBio: '포트폴리오와 개발 기록',
  avatar: '/images/profile.jpg',
  avatarPosition: 'center 30%',
  themeDefault: 'system' as 'system' | 'light' | 'dark',
  email: 'fruit9370@naver.com',
  navigation: [
    { label: '홈', href: '/', icon: 'home' },
    { label: '프로젝트', href: '/projects', icon: 'code' },
    { label: '글', href: '/archive', icon: 'archive' },
    { label: '소개', href: '/about', icon: 'file-text' },
    { label: '링크', href: '/links', icon: 'link' },
  ],
  socialLinks: [
    { label: 'GitHub', href: 'https://github.com/twg0', icon: 'github' },
    { label: '이메일', href: 'mailto:fruit9370@naver.com', icon: 'mail' },
    { label: 'RSS', href: '/rss.xml', icon: 'rss' },
  ],
  homeHero: {
    greeting: '서재혁',
    titleEn: 'JAEHYUK SEO',
    tagline: 'Backend Developer',
    intro: '함께 고민하고 명확하게 소통하며 꾸준히 개발합니다.',
    background: '/images/hero-bg-2.svg',
    textMode: 'auto' as 'auto' | 'on-dark' | 'on-light',
  },
  pageBackdrops: { archive: '', tags: '', categories: '', links: '' },
  pages: {
    archive: { title: '글', titleEn: 'Writing', description: '개발하며 배운 내용을 기록합니다.' },
    tags: { title: '태그', titleEn: 'Tags', description: '주제별로 글을 살펴보세요.' },
    categories: { title: '카테고리', titleEn: 'Categories', description: '관심 분야별 기록입니다.' },
    links: { title: '링크', titleEn: 'Links', description: '프로젝트와 다른 공간에서 작성한 글입니다.' },
    notFound: { title: '페이지를 찾을 수 없습니다', description: '주소를 확인하거나 아래에서 다른 페이지를 찾아보세요.' },
  },
  currentStatus: {
    mode: 'building' as 'writing' | 'building' | 'available' | 'offline',
    text: '포트폴리오와 블로그를 정리하고 있습니다.',
  },
  stack: ['Java', 'Spring Boot', 'JPA', 'Python', 'Docker'],
  categoryMeta: {
    백엔드: { icon: 'code', tone: 'contrast', description: '백엔드 개발 기록' },
    프로젝트: { icon: 'layers', tone: 'steel', description: '프로젝트 회고' },
    공부: { icon: 'book-open', tone: 'contrast', description: '배운 내용을 정리한 글' },
    뉴스: { icon: 'file-text', tone: 'accent', description: '이슈와 소식을 정리한 글' },
    기록: { icon: 'pen-line', tone: 'accent', description: '개발과 학습의 기록' },
  } as Record<string, { icon: string; tone: 'accent' | 'contrast' | 'steel'; description: string }>,
  // 왼쪽 글 분류 메뉴에 보일 태그만 수동으로 등록합니다. 글에도 같은 태그를 입력하세요.
  categoryMenu: [
    { category: '프로젝트', tags: [{ label: '메리츠화재해상보험', tag: '메리츠화재해상보험' }, { label: '사이드', tag: '사이드' }] },
    { category: '공부', tags: [{ label: '알고리즘', tag: '알고리즘' }, { label: '언어', tag: '언어' }, { label: 'Tool', tag: 'Tool' }, { label: 'CS', tag: 'CS' }, { label: 'JAVA', tag: 'Java' }, { label: 'MySQL', tag: 'MySQL' }, { label: 'Spring', tag: 'Spring' }, { label: '프로젝트', tag: '프로젝트' }, { label: 'News', tag: 'News' }, { label: 'Note', tag: 'Note' }, { label: '간단 메모', tag: '간단 메모' }] },
    { category: '뉴스', tags: [{ label: '보안사고', tag: '보안사고' }] },
  ],
  flipRow: {
    interval: 3000,
    panels: [
      { label: 'STACK', items: [
        { icon: 'code', text: 'Java' },
        { icon: 'layers', text: 'Spring Boot' },
        { icon: 'database', text: 'JPA' },
        { icon: 'cpu', text: 'Python' },
        { icon: 'rocket', text: 'Docker' },
      ] },
      { label: 'CONNECT', items: [
        { icon: 'github', text: 'GitHub', href: 'https://github.com/twg0' },
        { icon: 'mail', text: '이메일', href: 'mailto:fruit9370@naver.com' },
        { icon: 'rss', text: 'RSS 구독', href: '/rss.xml' },
      ] },
    ] as FlipPanel[],
  },
} as const;

export type SiteConfig = typeof site;
