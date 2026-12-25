import home from '../../data/home.json' with { type: 'json' };
const email = home.connect.find(item => item.href.startsWith('mailto:'))?.href.slice(7) ?? '';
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
  siteName: home.profile.name,
  siteUrl: 'https://twg0.github.io',
  siteNameEn: home.hero.titleEn,
  author: home.profile.name,
  bio: home.profile.bio,
  shortBio: '포트폴리오와 개발 기록',
  avatar: home.profile.profileImage,
  avatarPosition: 'center 30%',
  themeDefault: 'system' as 'system' | 'light' | 'dark',
  email,
  navigation: [
    { label: '홈', href: '/', icon: 'home' },
    { label: '프로젝트', href: '/projects', icon: 'code' },
    { label: '글', href: '/archive', icon: 'archive' },
    { label: '소개', href: '/about', icon: 'file-text' },
    { label: '링크', href: '/links', icon: 'link' },
  ],
  socialLinks: home.connect.map(({text,href,icon}) => ({label:text,href,icon})),
  homeHero: {
    greeting: home.profile.name,
    titleEn: home.hero.titleEn,
    tagline: home.hero.tagline,
    intro: home.hero.intro,
    background: home.hero.background,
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
  currentStatus: { mode: home.hero.mode, text: home.hero.text },
  stack: home.stack.map(item => item.text),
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
    panels: [{ label: 'STACK', items: home.stack }, { label: 'CONNECT', items: home.connect }] as FlipPanel[],
  },
} as const;

export type SiteConfig = typeof site;
