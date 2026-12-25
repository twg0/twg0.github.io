import home from '../../data/home.json' with { type: 'json' };
export type LinkGroupTone = 'accent' | 'contrast' | 'steel';
export interface LinkGroupDef {
  id: string;
  label: string;
  description: string;
  tone?: LinkGroupTone;
}
export const linkGroups = [
  { id: 'projects', label: '프로젝트', description: '함께 개발한 서비스', tone: 'accent' },
  { id: 'writing', label: '다른 곳의 글', description: '기존에 작성한 기록', tone: 'steel' },
  { id: 'connect', label: '연락처', description: '연락하고 코드를 볼 수 있는 곳' },
] as const satisfies readonly LinkGroupDef[];
export type LinkGroupId = (typeof linkGroups)[number]['id'];
export interface TechLink {
  title: string;
  description: string;
  href: string;
  group: LinkGroupId;
  icon?: string;
  external?: boolean;
  featured?: boolean;
  home?: boolean;
  status?: string;
}
export const techLinks: TechLink[] = [
  ...home.cards.map(card => ({ ...card, group: 'projects' as const })),
  { title: '고객 맞춤 구비서류', description: '계약·담보·위험단위별 청구서류 안내', href: '/posts/claim-documents', group: 'projects', icon: 'file-text', featured: true, status: '2025' },
  { title: '실손24 서비스', description: '외부 요양기관과 보험사 서버 연계', href: '/posts/silson24', group: 'projects', icon: 'link', featured: true, status: '2024' },
  { title: '알쓸신방', description: '스마트 마을 방송 시스템', href: 'https://www.notion.so/twg0/137a902edaf74a7cb74f207c6d443c93', group: 'projects', icon: 'radio', external: true, featured: true, status: '2022' },
  { title: '에브리멋사', description: '교육생·강사·멘토를 위한 커뮤니티', href: 'https://likelion.notion.site/a66594417faa465b89b32afc36efc3d6', group: 'projects', icon: 'messages-square', external: true, featured: true, status: '2023' },
  { title: '기술 블로그', description: '개발하며 배운 내용을 정리한 Notion 공간', href: 'https://twg0.notion.site', group: 'writing', icon: 'notebook-pen', external: true, featured: true },
  { title: '코딩 테스트 블로그', description: '백준과 프로그래머스 문제 풀이 기록', href: 'https://blog.naver.com/twg_0', group: 'writing', icon: 'code', external: true },
  ...home.connect.filter(item => item.icon !== 'rss').map(item => ({
    title: item.text, description: item.href.replace(/^mailto:/,''), href: item.href,
    group: 'connect' as const, icon: item.icon, external: item.href.startsWith('http'),
  })),
];
export function linksByGroup() {
  return linkGroups.map((group) => ({
    ...group,
    links: techLinks.filter((link) => link.group === group.id),
  }));
}
