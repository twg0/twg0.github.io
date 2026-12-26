const $=id=>document.getElementById(id);
let current,plan;
const selected=new Set();
let busy=false;
async function api(action,fields={}){
  const response=await fetch('/write/git',{method:'POST',headers:{'Content-Type':'application/json','X-Local-Writer':'1'},body:JSON.stringify({action,...fields})});
  const result=await response.json();
  if(!response.ok)throw Error(result.error || '요청을 처리할 수 없습니다.');
  return result;
}
function run(message,fn){
  return async event=>{
    event?.preventDefault();
    if(busy)return;
    busy=true;
    $('status').textContent=message;
    for(const el of document.querySelectorAll('main > section'))el.inert=true;
    try{
      const result=await fn();
      $('status').textContent=result || '';
    }catch(error){$('status').textContent=error.message}
    finally{
      busy=false;
      for(const el of document.querySelectorAll('main > section'))el.inert=false;
    }
  };
}
function add(parent,tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function update(){
  $('commit').disabled=!selected.size;
  $('commit').textContent=selected.size+'개 파일 커밋';
}
function showFile(file){
  const row=add($('files'),'div','');
  row.className='file';
  const checkbox=add(row,'input','');
  checkbox.type='checkbox';
  checkbox.setAttribute('aria-label',file.name);
  checkbox.disabled=!!file.block;
  checkbox.onchange=()=>{
    if(checkbox.checked)selected.add(file);else selected.delete(file);
    update();
  };
  const details=add(row,'details','');
  const summary=add(details,'summary','');
  add(summary,'em',{'??':'신규',' M':'수정',' D':'삭제'}[file.status]||file.status);
  add(summary,'span',file.name);
  if(file.block)add(summary,'small',file.block);
  details.ontoggle=()=>{
    if(!details.open||details.childElementCount>1)return;
    if(file.image)add(details,'img','').src=file.image;
    const pre=add(details,'pre','');
    for(const line of (file.diff||file.block).split('\n')){
      const span=add(pre,'span',line);
      span.className=line.startsWith('@@')?'range':line[0]==='+'?'add':line[0]==='-'?'remove':'';
    }
  };
}
async function refresh(){
  current=await api('review');
  $('branch').textContent=(current.branch||'브랜치 없음')+' · '+current.head.slice(0,8);
  selected.clear();
  $('files').replaceChildren();
  $('count').textContent='변경 파일 '+current.files.length+'개';
  current.files.forEach(showFile);
  $('changes').hidden=false;
  $('commitForm').hidden=$('all').hidden=$('none').hidden=!current.files.some(f=>!f.block);
  $('pr').hidden=!current.canPublish;
  $('latest').textContent=current.message+' · '+current.head.slice(0,8);
  $('prForm').hidden=true;
  $('success').replaceChildren();
  update();
  if(!current.files.length)return '저장된 변경사항이 없습니다.';
}
for(const id of ['all','none'])$(id).onclick=()=>{
  for(const el of $('files').querySelectorAll('input:enabled')){
    el.checked=id==='all';el.onchange();
  }
};
$('refresh').onclick=run('변경사항을 확인하고 있습니다.',refresh);
$('commitForm').onsubmit=run('선택한 파일을 커밋하고 있습니다.',async()=>{
  const files=[...selected].map(({name,status,version})=>({name,status,version}));
  const message=$('message').value.trim();
  if(!message||!files.length)throw Error('파일을 선택하고 커밋 메시지를 입력하세요.');
  if(!confirm('새 로컬 브랜치에 다음 파일을 커밋할까요?\n\n'+message+'\n'+files.map(f=>f.name).join('\n')))return;
  const saved=await api('commit',{branch:current.branch,head:current.head,message,files});
  $('message').value='';
  await refresh();
  $('pr').scrollIntoView({block:'center'});
  return saved.head.slice(0,8)+' 커밋 완료. PR 범위를 확인한 후 GitHub에 올릴 수 있습니다.';
});
$('plan').onclick=run('원격 브랜치와 커밋을 비교하고 있습니다.',async()=>{
  plan=await api('plan');
  $('target').textContent=plan.repository+' · '+plan.branch+' → '+plan.base;
  $('names').replaceChildren();
  plan.names.forEach(name=>add($('names'),'li',name));
  $('title').value=plan.message;
  $('body').value='## 변경 내용\n\n'+plan.message+'\n\n'+plan.names.map(name=>'- '+name).join('\n');
  $('prForm').hidden=false;
  $('pr').scrollIntoView({block:'start'});
});
$('prForm').onsubmit=run('작업 브랜치와 PR을 확인하고 있습니다.',async()=>{
  const title=$('title').value.trim();
  if(!confirm(plan.repository+'에 '+plan.head.slice(0,8)+' 커밋을 푸시하고 초안 PR을 만들까요?\n'+plan.branch+' → '+plan.base+'\n'+title))return;
  const result=await api('publish',{branch:plan.branch,base:plan.base,head:plan.head,title,body:$('body').value});
  $('prForm').hidden=true;
  $('success').replaceChildren();
  const link=add($('success'),'a',result.existing?'기존 PR 열기 ↗':'생성한 초안 PR 열기 ↗');
  link.href=result.url;link.target='_blank';link.rel='noopener noreferrer';
});
$('refresh').click();
