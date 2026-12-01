import { site } from '../data/site';
import type { Post } from './posts';

export interface CategoryMenuTag {
  label: string;
  tag: string;
}

export interface CategoryMenuItem {
  category: string;
  tags: readonly CategoryMenuTag[];
}

/** Only tags listed in the profile settings appear in the sidebar. */
export function configuredCategoryMenu(): readonly CategoryMenuItem[] {
  return 'categoryMenu' in site ? (site.categoryMenu as readonly CategoryMenuItem[]) : [];
}

/** Keep categories found in posts accessible even when they are not in the menu settings. */
export function categoryMenu(posts: Post[]): CategoryMenuItem[] {
  const configured = [...configuredCategoryMenu()];
  const known = new Set(configured.map((item) => item.category));
  for (const post of posts) {
    const category = post.data.category;
    if (!known.has(category)) {
      configured.push({ category, tags: [] });
      known.add(category);
    }
  }
  return configured;
}

export function filterCategoryPosts(posts: Post[], category: string, tag?: string): Post[] {
  return posts.filter((post) => post.data.category === category && (!tag || post.data.tags.includes(tag)));
}

export function categoryPath(category: string, tag?: string): string {
  const base = `/categories/${encodeURIComponent(category)}`;
  return tag ? `${base}/${encodeURIComponent(tag)}` : base;
}
