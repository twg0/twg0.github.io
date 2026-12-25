/** 현재 프로필의 공개 글을 JSON 검색 색인으로 내보낸다. */
import { getAllPosts } from '../utils/posts';

/** 코드 식별자를 보존하면서 Markdown을 일반 텍스트로 변환한다. */
function plainText(md: string): string {
  return (
    md
      // 언어와 코드 울타리만 제거하고 내용은 검색할 수 있게 한다.
      .replace(/```(\w*)\n?([\s\S]*?)```/g, '$2')
      .replace(/`([^`]*)`/g, '$1')
      // 이미지 설명과 링크 문구를 유지한다.
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      // 제목, 인용, 목록 기호
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^>\s?/gm, '')
      .replace(/^[-*+]\s+/gm, '')
      .replace(/^\d+\.\s+/gm, '')
      // 표와 구분선
      .replace(/\|/g, ' ')
      .replace(/^[\s\-:]+$/gm, '')
      // HTML 태그와 강조 및 수식 구분자
      .replace(/<[^>]+>/g, ' ')
      .replace(/\$\$?/g, ' ')
      .replace(/[*_~]/g, '')
      // 공백과 줄바꿈을 합치고 문장 경계는 문장 부호로 판단한다.
      .replace(/\s+/g, ' ')
      .trim()
  );
}

export async function GET() {
  const posts = await getAllPosts();
  const docs = posts.map((post) => ({
    slug: post.id,
    title: post.data.title,
    description: post.data.description,
    category: post.data.category,
    tags: post.data.tags,
    pubDate: post.data.pubDate.toISOString().slice(0, 10),
    body: plainText(post.body ?? ''),
  }));
  return new Response(JSON.stringify(docs), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
