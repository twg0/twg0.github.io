import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'astro/zod';
import sharp from 'sharp';

const text = z.string().trim().min(1).max(12000);
const icon = z.string().regex(/^[a-z0-9-]+$/);
const url = text.refine(s => /^(https?:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|\/(?!\/)[^\s]*)$/.test(s) && !/[\\\x00-\x1f]/.test(s));
const image = text.regex(/^\/images\/[a-zA-Z0-9가-힣_. /-]+\.(svg|webp|png|jpe?g|avif)$/i).refine(s=>!s.includes('..'));
const list = shape => z.array(z.strictObject(shape)).min(1).max(100);
const lines = z.array(text).min(1).max(100);
const sections = {
  profile: z.strictObject({name:text,profileImage:image,bio:text,boj:text.regex(/^[a-z0-9_]{1,30}$/i)}),
  hero: z.strictObject({titleEn:text,tagline:text,intro:text,background:image,mode:z.enum(['building','writing','available','offline']),text}),
  stack:list({icon,text}),
  connect:list({icon,text,href:url}),
  career:z.strictObject({company:text,period:text,role:text,summary:text,highlights:lines}),
  about:z.strictObject({role:text,description:text,intro:lines,subtitle:text}),
  skills:list({name:text,items:lines}),
  timeline:list({date:text.regex(/^\d{4}-(0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?$/),period:text,category:z.enum(['학교','군복무','교육','자격','경력']),title:text,description:text}),
  projects:list({id:text,name:text,period:text,summary:text,url,details:lines}),
  cards:list({title:text,description:text,href:url,group:z.literal('projects'),icon,featured:z.boolean(),home:z.literal(true),status:text}).max(3),
};
const revision = raw => createHash('sha256').update(raw).digest('hex');
let saving = false;
export function homeStore(root) {
  const file = new URL('data/home.json',root);
  const images = new URL('profiles/personal/images/',root);
  async function read() {
    const raw = await readFile(file,'utf8');
    return {data:JSON.parse(raw),revision:revision(raw)};
  }
  async function save({section,value,revision:expected,upload}) {
    if (saving) throw Error('다른 저장 작업이 진행 중입니다.');
    if (!Object.hasOwn(sections,section)) throw Error('수정할 항목을 확인하세요.');
    saving=true;
    const temp = new URL(file.href + '.' + randomUUID() + '.tmp');
    try {
      const {data,revision:current}=await read();
      if(current!==expected) throw Error('다른 곳에서 내용이 바뀌었습니다. 창을 닫고 다시 열어 주세요.');
      const result=sections[section].safeParse(value);
      if(!result.success) throw Error('입력값을 확인하세요. 빈 항목이나 잘못된 주소가 있습니다.');
      if(section==='profile' && data.profile.name!==result.data.name){
        for (const field of ['subtitle','description']) {
          data.about[field]=data.about[field].replaceAll(data.profile.name,()=>result.data.name);
        }
      }
      data[section]=result.data;
      if(upload) {
        if(!['profile','hero'].includes(section)) throw Error('이미지를 추가할 수 없는 영역입니다.');
        const img=sharp(Buffer.from(upload,'base64'),{limitInputPixels:40000000});
        if(!['jpeg','png','webp'].includes((await img.metadata()).format)) throw Error('JPG, PNG, WebP 파일만 지원합니다.');
        const bytes=await img.rotate().resize({width:section==='hero'?2560:1000,withoutEnlargement:true}).webp({quality:90}).toBuffer();
        const name=section+'-'+revision(bytes).slice(0,16)+'.webp';
        await writeFile(new URL(name,images),bytes,{flag:'wx'}).catch(e=>{if(e.code!=='EEXIST')throw e});
        data[section][section==='hero'?'background':'profileImage']='/images/'+name;
      }
      const raw=JSON.stringify(data,null,2)+'\n';
      await writeFile(temp,raw,{flag:'wx'});
      if((await read()).revision!==current) throw Error('변경된 파일을 다시 열어 주세요.');
      await rename(temp,file);
      return {revision:revision(raw)};
    } finally {
      saving=false;
      await unlink(temp).catch(()=>{});
    }
  }
  return {read,save};
}
