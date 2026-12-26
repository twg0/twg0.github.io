const labels={
  hero:'홈 제목과 배경',profile:'프로필',stack:'기술 스택',connect:'연락처와 링크',
  career:'경력',about:'소개 글',skills:'보유 기술',timeline:'타임라인',cards:'홈 프로젝트 카드',projects:'프로젝트 목록'
};
const fields={
  name:'이름',profileImage:'프로필 사진',bio:'한 줄 소개',boj:'Solved.ac 아이디',titleEn:'영문 이름',tagline:'직무',
  intro:'소개',background:'배경 사진',mode:'상태',text:'표시 문구',icon:'아이콘',href:'연결 주소',company:'회사명',
  period:'표시 기간',role:'직무와 직급',summary:'상세 설명',highlights:'주요 성과',description:'설명',subtitle:'상단 소개',
  items:'기술 목록',date:'정렬 기준 날짜',category:'구분',title:'제목',url:'상세 페이지 주소',details:'세부 내용',status:'연도'
};
const choices={mode:['building','writing','available','offline'],category:['학교','경력','군복무','자격','교육'],
  icon:['code','layers','database','cpu','rocket','github','mail','rss','link','file-text','book-open','globe','radio','messages-square']};
const key='blog:editMode';
let active=sessionStorage.getItem(key)==='1';
let dirty=false, busy=false, frame, upload;
const host=document.createElement('div');
const root=host.attachShadow({mode:'open'});
root.innerHTML=`
<style>
  *{box-sizing:border-box}
  :host{font:15px/1.55 system-ui,sans-serif;color:#243830}
  button,select,input,textarea{font:inherit;color:inherit}
  button,select{cursor:pointer}
  button{border:none;border-radius:9px;background:#edf2ee;padding:8px 13px;font-weight:600}
  button:hover{filter:brightness(.94)}
  button:disabled{opacity:.5;cursor:default}
  .main{background:#215843;color:white}
  aside{position:fixed;right:18px;top:18px;z-index:1000;display:flex;gap:6px;padding:5px;border-radius:15px;background:white;box-shadow:0 3px 22px #14251b26}
  aside{max-width:calc(100vw - 24px);flex-wrap:wrap;justify-content:flex-end}
  aside a{color:#215843;text-decoration:none;align-self:center;padding:6px 10px;font-weight:600}
  aside select{background:white;border:0;width:140px}
  dialog{color:#243830;background:#fafbf9;border:0;border-radius:18px;width:min(620px,96vw);max-height:90dvh;padding:0;box-shadow:0 18px 100px #0003}
  dialog::backdrop{background:#101d1c80;backdrop-filter:blur(4px)}
  form{display:flex;flex-direction:column;max-height:90dvh}
  header,footer,.tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  header,footer{padding:16px 22px;background:white}
  header{border-bottom:1px solid #dde6df}
  footer{border-top:1px solid #dde6df;justify-content:flex-end}
  strong{font-size:19px;margin-right:auto}
  section{padding:18px 22px;overflow:auto;overscroll-behavior:contain}
  fieldset{padding:16px;border:1px solid #dbe3dc;background:white;border-radius:14px;margin:0 0 14px;min-width:0}
  label{display:block;font-size:13px;font-weight:600;margin:0 0 13px}
  input,textarea,section select{display:block;width:100%;padding:9px 12px;margin-top:6px;background:white;border:1px solid #cdd9d0;border-radius:8px;font-size:15px;font-weight:400}
  textarea{resize:vertical;line-height:1.65}
  img{display:block;max-height:128px;max-width:100%;margin:9px 0;border-radius:8px}
  small{color:#607568;font-size:13px;margin-right:auto}
  .tools{margin-bottom:12px}.tools button{font-size:13px;padding:5px 10px}
  output{color:#a03023;margin-right:auto;flex:1;font-size:13px}
  dialog.article{width:min(1050px,97vw)}
  .article section{padding:0;overflow:hidden}
  iframe{display:block;width:100%;height:77dvh;border:none}
  [hidden]{display:none!important}
  @media(max-width:1050px){aside{top:auto;bottom:18px;right:10px;font-size:13px}}
</style>
<aside><a href="/write/review" data-astro-reload target="_blank" rel="noopener">변경사항 · PR</a><button id="article" hidden>✎ 글 수정</button><select aria-label="편집할 영역" hidden><option value="">편집할 영역</option></select><button class="main" id="mode"></button></aside>
<dialog><form><header><strong></strong><button id="close" type="button">취소</button></header>
<section></section><footer><output role="alert"></output><button class="main" id="save">저장</button></footer></form></dialog>`;
const $=s=>root.querySelector(s);
const dialog=$('dialog'),form=$('form'),body=$('section'),menu=$('aside select');
const outline=document.createElement('style');
outline.textContent=`
[data-blog-edit]{outline:2px dashed #32866eaa!important;outline-offset:5px;cursor:pointer!important;border-radius:10px}
[data-blog-edit]:hover{outline:3px solid #34876f!important}
[data-blog-edit]::before{content:'✎ ' attr(data-blog-edit);position:absolute;right:4px;top:3px;z-index:30;color:white;background:#215843;border-radius:7px;padding:3px 9px;font:600 12px/1.6 system-ui;pointer-events:none}
[data-blog-edit]:not(.hero-group){position:relative}
`;
const targets=new Map();
const slug=href=>decodeURIComponent(href.split('/posts/')[1].split(/[?#/]/)[0]);
function setup(){
  document.body.append(host);
  document.head.append(outline);
  targets.forEach((_,el)=>el.removeAttribute('data-blog-edit'));
  targets.clear();
  menu.length=1;
  menu.hidden=!active;
  $('#mode').textContent=active?'편집 종료':'✎ 편집 모드';
  $('#article').hidden=!location.pathname.startsWith('/posts/');
  if(!active)return;
  function mark(el,id,title=labels[id]){
    if(!el)return;
    el.dataset.blogEdit=title;
    targets.set(el,id);
  }
  const path=location.pathname.replace(/\/$/,'');
  if(path.startsWith('/posts/')){
    menu.add(new Option('현재 글 수정','post:'+slug(path)));
    mark(document.querySelector('main .prose'),'post:'+slug(path),'본문 수정');
  }
  for(const [id,title] of Object.entries(labels))menu.add(new Option(title,id));
  for(const [selector,id] of Object.entries({
    '.hero-group':'hero','.home-intro':'profile','.home-career':'career','.home-contact':'connect',
    '.home-intro .flip-row':'stack','.featured-links':'cards','.about .intro':'about',
    '.about .career':'career','.about .timeline':'timeline','.about .skills':'skills','.about .contact':'connect',
    '.projects .project':'projects'
  }))document.querySelectorAll(selector).forEach(el=>mark(el,id));
  document.querySelectorAll('main .post-item,main .featured-posts a,main a.project-link,main .featured-links a').forEach(el=>{
    const link=el.matches('a')?el:el.querySelector('a.title-link');
    if(link?.pathname.startsWith('/posts/'))mark(el,'post:'+slug(link.pathname),'글 수정');
  });
}
function button(parent,title,action){
  const b=document.createElement('button');
  b.type='button';b.textContent=title;b.onclick=action;parent.append(b);return b;
}
function cancel(){
  if(busy || (dirty && !confirm('저장하지 않은 변경을 취소할까요?')))return;
  if(frame) localStorage.removeItem('blog:edit:'+frame.dataset.slug);
  dialog.close();body.replaceChildren();frame=null;dirty=false;
}
function begin(title,isPost){
  dirty=false;upload=null;frame=null;
  $('output').textContent='';$('strong').textContent=title;
  dialog.classList.toggle('article',isPost);
  $('footer').hidden=isPost;
  body.replaceChildren();
  dialog.showModal();
}
function openArticle(id){
  begin('글 수정',true);
  frame=document.createElement('iframe');
  frame.title='글 편집기';
  frame.dataset.slug=id;
  frame.src='/write?edit='+encodeURIComponent(id);
  body.append(frame);
}
window.addEventListener('message',e=>{
  if(!frame || e.source!==frame.contentWindow || e.origin!==location.origin)return;
  if(e.data==='writer-dirty')dirty=true;
  if(e.data==='writer-saved'){dirty=false;location.reload()}
});
function drawFields(parent,item,section){
  for(const [k,v] of Object.entries(item)){
    if(!fields[k])continue;
    const label=document.createElement('label');
    const multiple=Array.isArray(v);
    label.textContent=fields[k]+(multiple?' · 한 줄에 하나씩':'');
    parent.append(label);
    if(k==='profileImage'||k==='background'){
      const preview=document.createElement('img');
      preview.src=v;
      const picker=document.createElement('input');
      picker.type='file';picker.accept='image/png,image/jpeg,image/webp';
      picker.onchange=()=>{
        const file=picker.files[0];
        picker.setCustomValidity('');
        upload=null;preview.src=v;
        if(!file)return;
        if(file.size>8*1024*1024){
          picker.setCustomValidity('8MB 이하의 사진을 선택하세요.');
          picker.reportValidity();return;
        }
        preview.src=URL.createObjectURL(file);
        upload=file;
      };
      label.append(preview,picker);
      continue;
    }
    const options=choices[k];
    const input=document.createElement(options?'select':multiple||['summary','bio','intro','description'].includes(k)?'textarea':'input');
    if(options)for(const option of new Set([...options,v]))input.add(new Option(option,option));
    if(k==='date'){input.placeholder='YYYY-MM 또는 YYYY-MM-DD';input.pattern='[0-9]{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12][0-9]|3[01]))?'}
    if(k==='boj')input.pattern='[a-zA-Z0-9_]{1,30}';
    if(input.tagName==='TEXTAREA')input.rows=multiple?Math.min(12,v.length+3):3;
    input.value=multiple?v.join('\n'):v;
    input.required=true;
    input.oninput=()=>{item[k]=multiple?input.value.split('\n').map(x=>x.trim()).filter(Boolean):input.value};
    label.append(input);
  }
}
async function edit(id){
  if(!id || dialog.open)return;
  if(id.startsWith('post:'))return openArticle(id.slice(5));
  form.onsubmit=event=>event.preventDefault();
  begin(labels[id]+' 수정',false);
  $('#save').disabled=true;
  body.textContent='불러오는 중…';
  try{
    const response=await fetch('/write/home',{headers:{'X-Local-Writer':'1'}});
    if(!response.ok)throw Error('편집 정보를 불러올 수 없습니다.');
    const {data,revision}=await response.json();
    if(!dialog.open)return;
    const value=data[id];
    function render(){
      body.replaceChildren();
      if(!Array.isArray(value))return drawFields(body,value,id);
      function move(index,to){
        value.splice(to,0,...value.splice(index,1));
        dirty=true;render();body.children[to].scrollIntoView({block:'nearest'});
      }
      value.forEach((item,index)=>{
        const group=document.createElement('fieldset');
        const controls=document.createElement('div');
        controls.className='tools';
        const title=document.createElement('small');
        title.textContent=labels[id]+' '+(index+1);
        controls.append(title);
        if(id!=='timeline'){
          button(controls,'↑ 위로',()=>move(index,index-1)).disabled=index===0;
          button(controls,'↓ 아래로',()=>move(index,index+1)).disabled=index===value.length-1;
        }
        button(controls,'삭제',()=>{value.splice(index,1);dirty=true;render()}).disabled=value.length===1;
        group.append(controls);body.append(group);
        drawFields(group,item,id);
      });
      if(id==='cards'&&value.length>=3)return;
      button(body,'＋ 항목 추가',()=>{
        const item={...value[0]};
        for(const k of Object.keys(item))if(fields[k])item[k]=Array.isArray(item[k])?[]:'';
        if('icon' in item)item.icon=id==='stack'?'code':'link';
        if('category' in item)item.category='교육';
        if('id' in item)item.id=crypto.randomUUID();
        value.push(item);dirty=true;render();
        body.scrollTop=body.scrollHeight;
      });
    }
    render();body.scrollTop=0;
    $('#save').disabled=false;
    form.onsubmit=async event=>{
      event.preventDefault();
      if(busy)return;
      busy=true;$('#save').disabled=true;body.inert=true;
      $('output').textContent='저장 중…';
      try{
        const payload={section:id,value,revision};
        if(upload)payload.upload=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.onerror=()=>reject(Error('사진을 읽을 수 없습니다.'));
          reader.readAsDataURL(upload);
        });
        const saved=await fetch('/write/home',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        const result=await saved.json();
        if(!saved.ok)throw Error(result.error);
        dirty=false;
        location.reload();
      }catch(error){$('output').textContent=error.message}
      finally{busy=false;$('#save').disabled=false;body.inert=false}
    };
  }catch(error){body.textContent=error.message}
}
form.oninput=()=>{dirty=true};
dialog.oncancel=e=>{e.preventDefault();cancel()};
$('#close').onclick=cancel;
$('#article').onclick=()=>openArticle(slug(location.pathname));
$('#mode').onclick=()=>{
  active=!active;
  sessionStorage.setItem(key,active?'1':'0');
  setup();
};
menu.onchange=()=>{const id=menu.value;menu.value='';edit(id)};
document.addEventListener('click',e=>{
  if(!active||dialog.open)return;
  const target=e.target.closest('[data-blog-edit]');
  if(!target)return;
  e.preventDefault();e.stopImmediatePropagation();
  const id=targets.get(target);
  if(id==='stack' && target.querySelector('[data-active="true"] .panel-label')?.textContent==='CONNECT')edit('connect');
  else edit(id);
},true);
document.addEventListener('keydown',e=>{
  if(dialog.open&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
    e.preventDefault();
    if(frame)frame.contentDocument?.querySelector('#save:not(:disabled)')?.click();
    else if(!$('#save').disabled)form.requestSubmit();
  }
});
document.addEventListener('astro:page-load',setup);
setup();
