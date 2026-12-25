// @ts-check
import { defineConfig } from 'astro/config';
import { localWriter } from './scripts/local-writer.mjs';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeImageDecoding } from './src/plugins/rehype-image-decoding.mjs';
import { rehypeMermaid } from './src/plugins/rehype-mermaid.mjs';
import { rehypeImageFigcaption } from './src/plugins/rehype-image-figcaption.mjs';
import { rehypeAlerts } from './src/plugins/rehype-alerts.mjs';
import { rehypeTables } from './src/plugins/rehype-tables.mjs';
import { remarkImageGuard, viteImageGuard } from './src/plugins/image-guard.mjs';

// 코드 블록의 언어를 data-language에 기록한다. Shiki가 일반 텍스트로 처리해도 배지에는 원래 언어를 표시한다.
/** @type {import('shiki').ShikiTransformer} */
const langBadge = {
  name: 'lang-badge',
  pre(node) {
    node.properties['data-language'] = this.options.lang;
  },
};

// 활성 프로필의 siteUrl을 사용한다. 배포 시 SITE_URL과 SITE_BASE로 변경할 수 있다.
let profileSiteUrl = 'https://blog.example.com';
try {
  const mod = await import('./src/profiles/active/site.ts');
  profileSiteUrl = mod.site.siteUrl ?? profileSiteUrl;
} catch {
  // 프로필 연결 전에는 기본 프로필을 사용한다.
  const mod = await import('./src/profiles/showcase/site.ts');
  profileSiteUrl = mod.site.siteUrl ?? profileSiteUrl;
}

export default defineConfig({
  site: process.env.SITE_URL ?? profileSiteUrl,
  base: process.env.SITE_BASE ?? '/',
  integrations: [sitemap()],
  vite: {
    // 캐시에 남은 잘못된 이미지 참조를 Astro보다 먼저 대체한다.
    plugins: [viteImageGuard(), localWriter()],
    server: {
      watch: {
        // Windows 파일 핸들 고갈을 막기 위해 확장 도구와 빌드 결과를 감시에서 제외한다.
        ignored: ['**/.git/**', '**/node_modules/**', '**/editor/**', '**/dist/**'],
      },
    },
  },
  prefetch: {
    prefetchAll: true,
    // 작은 정적 페이지는 로딩 직후 미리 받아 탐색 지연을 줄인다.
    defaultStrategy: 'load',
  },
  markdown: {
    // 수식은 빌드 시 KaTeX로 변환하고, 누락 이미지는 가장 먼저 대체한다.
    processor: unified({
      remarkPlugins: [remarkImageGuard, remarkMath],
      rehypePlugins: [rehypeKatex, rehypeAlerts, rehypeTables, rehypeImageDecoding, rehypeImageFigcaption, rehypeMermaid],
    }),
    shikiConfig: {
      transformers: [langBadge],
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
    },
  },
});
