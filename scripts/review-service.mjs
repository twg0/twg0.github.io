import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { lstat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = 'twg0/twg0.github.io';
const remote = 'https://github.com/' + repository + '.git';
const branchPattern = /^codex\/blog-[0-9a-f]{12}$/;
const hash = data => createHash('sha256').update(data).digest('hex');
const accepted = /^(?:src\/|scripts\/|public\/|(?:astro\.config\.mjs|package(?:-lock)?\.json|tsconfig\.json|README\.md|\.gitignore)$)/;
const extensions = /\.(?:astro|ts|js|mjs|json|css|html|md|py|svg|png|webp|jpe?g|avif|gitignore)$/i;

export function reviewService(root=fileURLToPath(new URL('../',import.meta.url)), request=fetch) {
  let running=false;
  function git(args,input,network=false) {
    return new Promise((resolve,reject)=>{
      const child=execFile('git',['--literal-pathspecs',...args],{
        cwd:root,windowsHide:true,timeout:network?60000:20000,maxBuffer:16*1024*1024,
        env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GIT_OPTIONAL_LOCKS:'0'}
      },(err,stdout)=>err?reject(Error(network?'원격 저장소 연결과 GitHub 로그인 상태를 확인하세요.':'Git 작업을 완료하지 못했습니다. 저장소 상태와 파일 권한을 확인하세요.')):resolve(stdout));
      child.stdin.on('error',()=>{});
      child.stdin.end(input);
    });
  }
  const line=async(...args)=>(await git(args)).trim();
  async function state(){
    const head=await line('rev-parse','HEAD');
    const branch=await line('branch','--show-current');
    const message=await line('log','-1','--format=%s');
    return {head,branch,message};
  }
  async function review(){
    const info=await state();
    const rows=(await git(['status','--porcelain=v1','--no-renames','-z','-uall'])).split('\0').filter(Boolean);
    const files=[];
    const dir=await realpath(root);
    for(const row of rows){
      const name=row.slice(3), status=row.slice(0,2);
      const file={name,status};
      files.push(file);
      if(!accepted.test(name)||!extensions.test(name)||/[\x00-\x1f\\]|(?:^|\/)\.(?!gitignore$)/.test(name)){
        file.block='페이지 검토 범위 밖의 파일';continue;
      }
      if(![' M',' D','??'].includes(status)){
        file.block='이미 스테이징했거나 충돌 중인 파일';continue;
      }
      let bytes=Buffer.alloc(0);
      if(status!==' D'){
        const absolute=path.resolve(dir,name);
        const stat=await lstat(absolute);
        if(!stat.isFile() || await realpath(absolute)!==absolute || stat.size>10*1024*1024){
          file.block='연결 파일 또는 10MB 초과';continue;
        }
        bytes=await readFile(absolute);
      }
      file.size=bytes.length;
      file.version=hash(bytes);
      const image=/\.(?:png|webp|jpe?g|avif)$/i.exec(name);
      if(image){
        if(bytes.length)file.image='data:image/'+image[1].replace(/^jpg$/i,'jpeg')+';base64,'+bytes.toString('base64');
        file.diff=status===' D'?'이미지 삭제':'이미지 변경';
      }else{
        if(bytes.length>1500000||bytes.includes(0)){file.block='큰 파일 또는 바이너리';continue}
        file.diff=status==='??'?bytes.toString('utf8').split(/\r?\n/).map(s=>'+'+s).join('\n'):
          await git(['diff','--no-ext-diff','--no-textconv','--no-color','HEAD','--',name]);
        if(!file.diff)file.block='실제 내용 변경 없음';
      }
    }
    return {...info,files,canPublish:branchPattern.test(info.branch)};
  }
  async function commit(input){
    const snapshot=await review();
    if(!snapshot.branch||snapshot.branch!==input.branch||snapshot.head!==input.head)throw Error('브랜치가 변경됐습니다. 새로고침해 주세요.');
    const message=input.message?.trim();
    if(!message||message.length>200||/[\r\n\0]/.test(message))throw Error('커밋 제목을 한 줄로 입력하세요.');
    const selected=input.files;
    if(!Array.isArray(selected)||!selected.length)throw Error('커밋할 파일을 선택하세요.');
    const names=selected.map(f=>{
      const actual=snapshot.files.find(file=>file.name===f.name);
      if(!actual||actual.block||actual.version!==f.version||actual.status!==f.status)
        throw Error('선택한 파일이 변경됐습니다. 새로고침 후 다시 검토하세요.');
      return actual.name;
    });
    const branch='codex/blog-'+randomUUID().replaceAll('-','').slice(0,12);
    await git(['switch','-c',branch]);
    try {
      await git(['add','--',...names]);
      await git(['commit','--only','-m',message,'--',...names]);
    } catch {
      throw Error('커밋 실패. 새 브랜치에서 git status와 Git 사용자 설정을 확인하세요. 원격에는 전송하지 않았습니다.');
    }
    return state();
  }

  async function checkOrigin(){
    if(await line('remote','get-url','origin')!==remote || await line('remote','get-url','--push','origin')!==remote)
      throw Error('블로그 저장소의 origin 주소가 일치하지 않습니다.');
  }
  async function plan(){
    const info=await state();
    if(!branchPattern.test(info.branch))throw Error('페이지에서 만든 작업 브랜치에서만 PR을 열 수 있습니다.');
    await checkOrigin();
    const refs=(await git(['ls-remote','--heads','origin'],null,true)).trim().split('\n').map(row=>row.split('\trefs/heads/'));
    const parent=await line('rev-parse','HEAD^');
    await git(['fetch','--no-tags','origin','main'],null,true);
    const ancestor=await line('merge-base','FETCH_HEAD','HEAD');
    if(ancestor===info.head)throw Error('이미 main에 포함된 커밋입니다.');
    const base=ancestor===parent?'main':refs.find(([sha,name])=>sha===parent&&name!==info.branch)?.[1];
    if(!base)throw Error('직전 커밋과 일치하는 원격 브랜치가 없습니다. 이전 작업을 먼저 PR로 올려 주세요.');
    const names=(await git(['diff','--name-only','-z','HEAD^','HEAD'])).split('\0').filter(Boolean);
    return {...info,base,names,repository};
  }
  async function publish(input){
    const info=await plan();
    if(!['head','branch','base'].every(k=>input[k]===info[k]))throw Error('PR 범위가 달라졌습니다. 다시 확인하세요.');
    if(!input.title?.trim()||input.title.length>200||typeof input.body!=='string'||input.body.length>50000)throw Error('PR 제목과 본문을 확인하세요.');
    const credentials=await git(['credential','fill'],'url='+remote+'\n\n',true);
    const token=credentials.match(/^password=(.+)$/m)?.[1]?.trim();
    if(!token)throw Error('GitHub 로그인이 필요합니다.');
    const api=async (suffix,body)=>{
      const response=await request('https://api.github.com/repos/'+repository+'/pulls'+suffix,{
        method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(20000),
        headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},
        body:body?JSON.stringify(body):undefined
      });
      if(!response.ok)throw Error('GitHub 요청 실패 ('+response.status+'). 로그인, PR 권한 및 브랜치를 확인하세요.');
      return response.json();
    };
    const existing=await api('?state=open&head='+encodeURIComponent('twg0:'+info.branch));
    if(existing.length)return {url:existing[0].html_url,existing:true};
    await git(['push','origin',info.head+':refs/heads/'+info.branch],null,true);
    try{
      const pr=await api('',{head:info.branch,base:info.base,title:input.title.trim(),body:input.body,draft:true});
      return {url:pr.html_url};
    }catch(error){
      throw Error('작업 브랜치는 푸시됐습니다. '+error.message+' 같은 화면에서 PR 생성을 다시 시도할 수 있습니다.');
    }
  }
  return async input=>{
    if(running)throw Error('다른 Git 작업이 진행 중입니다.');
    running=true;
    try{
      switch(input.action){
        case 'review':return await review();
        case 'commit':return await commit(input);
        case 'plan':return await plan();
        case 'publish':return await publish(input);
        default:throw Error('지원하지 않는 요청입니다.');
      }
    }finally{running=false}
  };
}
