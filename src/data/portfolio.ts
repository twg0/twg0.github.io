import home from './home.json' with { type: 'json' };
const email = home.connect.find(item => item.href.startsWith('mailto:'))?.href.slice(7) ?? '';
const github = home.connect.find(item => item.icon === 'github')?.href ?? '';
export const site = {
  ...home.profile,
  ...home.about,
  email, github,
  career: home.career,
  projects: home.projects,
  skills: home.skills,
  timeline: home.timeline,
  links: [
    {
      name: '코딩 테스트 블로그',
      description: '백준과 프로그래머스 문제를 풀며 기록한 블로그',
      url: 'https://blog.naver.com/twg_0',
    },
    {
      name: '기술 블로그',
      description: '개발하며 배운 내용을 정리한 Notion 공간',
      url: 'https://twg0.notion.site',
    },
  ],
};
