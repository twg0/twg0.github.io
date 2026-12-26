import { reviewService } from './review-service.mjs';
import { homeStore } from './home-store.mjs';
const home = homeStore(new URL('../src/',import.meta.url));
import { readFile, writeFile, readdir, lstat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseDocument, stringify } from 'yaml';

const digest = text => createHash('sha256').update(text).digest('hex');
const busy = new Set();
const posts = new URL('../src/profiles/active/posts/', import.meta.url);
const validSlug = slug => typeof slug === 'string' && /^[a-z0-9가-힣][a-z0-9가-힣-]{0,79}$/.test(slug)
  && !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(slug);

async function readPost(dir, slug) {
  if (!validSlug(slug)) throw new Error('잘못된 파일명입니다.');
  const url = new URL(slug + '.md', dir);
  if (!(await lstat(url)).isFile()) throw new Error('일반 파일만 열 수 있습니다.');
  const text = await readFile(url,'utf8');
  const match = /^(\uFEFF?---(\r?\n))([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m.exec(text);
  if (!match || match.index) throw new Error('글 정보를 읽을 수 없습니다.');
  const doc = parseDocument(match[3]);
  if (doc.errors.length) throw new Error('글 정보를 확인하세요.');
  const meta = doc.toJS();
  const body = text.slice(match[0].length).replace(/\r\n/g,'\n');
  return { doc, meta, header: match[0], newline: match[2], body, revision: digest(text) };
}

async function listPosts() {
  const files = (await readdir(posts)).filter(f => f.endsWith('.md'));
  const items = [];
  for (let i=0; i<files.length; i+=24) {
    await Promise.all(files.slice(i,i+24).map(async file => {
      const slug = file.slice(0,-3);
      try {
        const { meta: { title, category, pubDate, draft } } = await readPost(posts,slug);
        items.push({ slug, title, category, pubDate, draft });
      } catch {
        items.push({slug, title: file, error: true});
      }
    }));
  }
  return items.sort((a,b) => String(b.pubDate || '').localeCompare(String(a.pubDate || '')) || a.slug.localeCompare(b.slug));
}

export async function savePost(dir, data) {
  const { slug, title, description, pubDate, category, tags, body, revision } = data;
  if (![title, description, category, body].every(v => typeof v === 'string' && v.trim()) ||
      !Array.isArray(tags) || !tags.every(t => typeof t === 'string') ||
      !validSlug(slug) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(pubDate) || !Number.isFinite(Date.parse(pubDate)) ||
      new Date(pubDate).toISOString().slice(0,10) !== pubDate) {
    throw new Error('제목, 요약, 날짜, 파일명과 본문을 확인하세요.');
  }
  if (busy.has(slug)) throw new Error('이미 저장 중입니다.');
  busy.add(slug);
  try {
    const file = new URL(slug + '.md', dir);
    let text = '---\n' + stringify({ title, description, pubDate, category, tags, draft: false }) + '---\n\n' + body + '\n';
    if (revision) {
      const previous = await readPost(dir,slug);
      if (previous.revision !== revision) throw new Error('외부에서 변경된 글입니다. 원문을 복사한 뒤 다시 불러오세요.');
      const { doc, meta, newline } = previous;
      let changed = false;
      for (const [key,value] of Object.entries({title,description,pubDate,category,tags})) {
        if (JSON.stringify(meta[key]) === JSON.stringify(value)) continue;
        doc.set(key,value);
        changed = true;
      }
      const header = changed ? ('---\n' + doc.toString({lineWidth:0}) + '---\n').replace(/\n/g,newline) : previous.header;
      text = header + body.replace(/\r?\n/g,newline);
    }
    await writeFile(file, text, { flag: revision ? 'w' : 'wx' });
    return { revision: digest(text) };
  } finally {
    busy.delete(slug);
  }
}

export function localWriter() {
  return {
    name: 'local-writer',
    apply: 'serve',
    configureServer(server) {
      const review = reviewService();
      server.middlewares.use(async (req, res, next) => {
        const route = req.url.split('?')[0].replace(/\/$/, '');
        if (!['/write','/write/save','/write/posts','/write/home','/write/review','/write/git','/write/review.js'].includes(route)) return next();
        const host = req.headers.host;
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Frame-Options', 'SAMEORIGIN');
        if (!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
            !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host)) {
          res.writeHead(403).end();
          return;
        }
        if (route.startsWith('/write/review') && req.method === 'GET') {
          const js = route.endsWith('.js');
          res.setHeader('X-Frame-Options','DENY');
          res.setHeader('Content-Type',js?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
          res.end(await readFile(new URL(js?'./review.js':'./review.html',import.meta.url)));
          return;
        }
        if (route === '/write' && req.method === 'GET') {
          res.setHeader('Content-Type','text/html; charset=utf-8');
          res.end(await readFile(new URL('./writer.html', import.meta.url)));
          return;
        }
        if (['/write/home','/write/posts'].includes(route) && req.method === 'GET' && req.headers['x-local-writer'] === '1') {
          res.setHeader('Content-Type','application/json');
          try {
            if (route === '/write/home') return res.end(JSON.stringify(await home.read()));
            const slug = new URL(req.url,'http://localhost').searchParams.get('slug');
            if (slug === null) return res.end(JSON.stringify(await listPosts()));
            const {meta,body,revision} = await readPost(posts,slug);
            return res.end(JSON.stringify({...meta,slug,body,revision}));
          } catch {
            return res.writeHead(400).end(JSON.stringify({error:'파일을 열 수 없습니다. 글 형식을 확인하세요.'}));
          }
        }
        if ((route === '/write/git' && req.headers['x-local-writer'] !== '1') || !['/write/home','/write/save','/write/git'].includes(route) || req.method !== 'POST' ||
            req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') {
          res.writeHead(403).end();
          return;
        }
        res.setHeader('Content-Type', 'application/json');
        try {
          let raw = '';
          req.setEncoding('utf8');
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > (route === '/write/home' ? 12000000 : 2000000)) throw new Error('글 크기가 너무 큽니다.');
          }
          if (route === '/write/git') return res.end(JSON.stringify(await review(JSON.parse(raw))));
          res.end(JSON.stringify(route === '/write/home' ? await home.save(JSON.parse(raw)) : await savePost(posts, JSON.parse(raw))));
        } catch (err) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: err.code === 'EEXIST' ? '같은 이름의 파일이 있습니다. 파일명을 바꿔주세요.' :
            err.code ? '저장할 수 없습니다. 파일 위치와 권한을 확인하세요.' : err.message }));
        }
      });
    },
  };
}
