import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from '@tiptap/markdown';
import Placeholder from '@tiptap/extension-placeholder';
import { site } from '../src/profiles/active/site.ts';

const $ = id => document.getElementById(id);
const embedded = window.parent !== window && new URLSearchParams(location.search).get('edit');
const key = embedded ? 'blog:edit:'+embedded : 'blog:writer:v1';
const fields = ['title','description','category','pubDate','tags','slug'];
let draft = JSON.parse(localStorage.getItem(key) || '{}');
if (embedded) {
  $('open').hidden=$('fresh').hidden=true;
  document.querySelectorAll('header a').forEach(link=>link.hidden=true);
  $('post').hidden=true;
  try {
    const item=await getPosts('?slug='+encodeURIComponent(embedded));
    if (!draft.dirty || draft.saved?.revision !== item.revision) {
      draft={...item,tags:item.tags?.join(', ') || '',original:item.body,isDraft:item.draft,
        manual:true,saved:{slug:item.slug,revision:item.revision}};
    }
    $('post').hidden=false;
  } catch (error) {
    $('status').textContent=error.message;
    throw error;
  }
}
for (const name of Object.keys(site.categoryMeta)) $('category').add(new Option(name,name));
$('category').value = '공부';
$('pubDate').value = new Date().toLocaleDateString('sv-SE');
for (const id of fields) if (draft[id] != null) $(id).value = draft[id];
let saved = draft.saved;
let manual = draft.manual || false;
let dirty = draft.dirty || false;
const editor = new Editor({
  element: $('editor'),
  extensions: [StarterKit, Markdown, Placeholder.configure({placeholder:'본문을 작성하세요. # 제목, ## 소제목, - 목록, > 인용'})],
  content: draft.doc,
  editorProps: {attributes:{'aria-label':'본문',role:'textbox'}},
});
let original = draft.original;
let rawMode = draft.rawMode || false;
let initial = draft.initial;
if (original != null) {
  $('slug').readOnly = true;
  $('save').textContent = '수정 저장';
  $('note').hidden = false;
  $('note').textContent = draft.isDraft ? '비공개 초안 수정 중' : '기존 글 수정 중';
  if (!draft.doc && !rawMode) {
    try {
      editor.commands.setContent(original.trim(), {contentType:'markdown',emitUpdate:false});
      initial = editor.getMarkdown();
      rawMode = initial.trim() !== original.trim();
    } catch { rawMode=true; }
  }
  if (rawMode) {
    $('raw').hidden=false;
    $('raw').value=draft.raw ?? original;
    for (const el of document.querySelectorAll('nav,#editor,details')) el.hidden=true;
    $('note').textContent+=' · 기존 서식을 보존하기 위해 Markdown 원문으로 열었습니다.';
  }
}
function markdown() {
  if (rawMode) return $('raw').value;
  const current=editor.getMarkdown();
  return current===initial ? original : current;
}
const actions = [
  ...[1,2,3].map(level => ['H'+level, '제목 '+level, c => c.toggleHeading({level}), 'heading', {level}]),
  ['B','굵게',c=>c.toggleBold(),'bold'],
  ['I','기울임',c=>c.toggleItalic(),'italic'],
  ['• 목록','글머리 목록',c=>c.toggleBulletList(),'bulletList'],
  ['1. 목록','번호 목록',c=>c.toggleOrderedList(),'orderedList'],
  ['❝ 인용','인용',c=>c.toggleBlockquote(),'blockquote'],
  ['</>','코드 블록',c=>c.toggleCodeBlock(),'codeBlock'],
  ['↶','실행 취소',c=>c.undo()],['↷','다시 실행',c=>c.redo()],
];
for (const [label,title,run,type,attrs] of actions) {
  const button = document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.title=title;
  button.setAttribute('aria-label',title);
  button.onclick=()=>run(editor.chain().focus()).run();
  if (type) {
    const refresh=()=>button.classList.toggle('on',editor.isActive(type,attrs));
    editor.on('transaction',refresh);
    refresh();
  }
  document.querySelector('nav').append(button);
}
function values() {
  return Object.fromEntries(fields.map(id=>[id,$(id).value.trim()]));
}
function render() {
  $('source').textContent=markdown();
  $('count').textContent=(rawMode ? $('raw').value : editor.getText()).length.toLocaleString()+'자';
}
function persist() {
  try {
    localStorage.setItem(key,JSON.stringify({...values(),doc:editor.getJSON(),manual,saved,dirty,original,initial,rawMode,raw:rawMode?markdown():undefined,isDraft:draft.isDraft}));
    return true;
  } catch {
    $('status').textContent='임시 저장 실패 · 파일로 저장하세요';
    return false;
  }
}
function changed() {
  if (embedded) parent.postMessage('writer-dirty',location.origin);
  dirty=true;
  render();
  if (persist()) $('status').textContent='브라우저에 임시 저장됨';
}
$('slug').oninput=()=>{manual=!!$('slug').value};
$('title').oninput=()=>{
  if (!manual && !saved) $('slug').value=$('title').value.toLowerCase().replace(/[^가-힣a-z0-9]+/g,'-').slice(0,80).replace(/^-|-$/g,'');
};
editor.on('update',changed);
$('raw').oninput=changed;
$('post').addEventListener('input',event=>{if(fields.includes(event.target.id)) changed()});
$('fresh').onclick=()=>{
  if (dirty && !confirm('파일로 저장하지 않은 임시 내용을 지우고 새 글을 작성할까요?')) return;
  localStorage.removeItem(key);
  location.reload();
};
$('post').onsubmit=async event=>{
  event.preventDefault();
  if (!markdown().trim()) { $('status').textContent='본문을 작성하세요'; return; }
  const post=values();
  post.tags=[...new Set(post.tags.split(',').map(s=>s.trim()).filter(Boolean))];
  post.body=markdown();
  if (saved?.slug===post.slug) post.revision=saved.revision;
  $('open').disabled=$('save').disabled=$('fresh').disabled=true;
  $('status').textContent='저장 중…';
  dirty=false;
  try {
    const response=await fetch('/write/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(post)});
    const result=await response.json();
    if (!response.ok) throw new Error(result.error);
    saved={slug:post.slug,revision:result.revision};
    if (embedded && !dirty) {
      localStorage.removeItem(key);
      parent.postMessage('writer-saved', location.origin);
      return;
    }
    if (persist()) $('status').textContent=dirty?'추가 변경 사항이 있습니다':post.slug+'.md 저장 완료';
  } catch (error) {
    dirty=true;
    $('status').textContent=error.message;
  } finally {
    $('open').disabled=$('save').disabled=$('fresh').disabled=false;
  }
};
document.addEventListener('keydown',event=>{
  if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='s') {
    event.preventDefault();
    if (!$('save').disabled) $('post').requestSubmit();
  }
});
render();
if (draft.doc || original != null) $('status').textContent=dirty?'이전 작업을 복원했습니다':$('slug').value+'.md';
$('save').disabled=false;
if (embedded && dirty) parent.postMessage('writer-dirty',location.origin);
let items=[];
async function getPosts(suffix='') {
  const response=await fetch('/write/posts'+suffix,{headers:{'X-Local-Writer':'1'}});
  const result=await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
async function openPost(slug) {
  if (dirty && !confirm('파일에 저장하지 않은 작업을 버리고 선택한 글을 열까요?')) return;
  $('results').inert=true;
  try {
    const post=await getPosts('?slug='+encodeURIComponent(slug));
    localStorage.setItem(key,JSON.stringify({
      title:post.title,description:post.description,category:post.category,pubDate:post.pubDate,
      tags:(post.tags || []).join(', '),slug,manual:true,isDraft:post.draft,
      original:post.body,saved:{slug,revision:post.revision},
    }));
    location.reload();
  } catch (error) {
    $('results').inert=false;
    $('results').textContent=error.message;
  }
}
function filterPosts() {
  const q=$('query').value.trim().toLowerCase();
  const matches=items.filter(p=>[p.title,p.slug+'.md',p.category].join(' ').toLowerCase().includes(q));
  $('results').replaceChildren();
  if (!matches.length) $('results').textContent='검색 결과가 없습니다.';
  for (const item of matches) {
    const button=document.createElement('button');
    button.textContent=item.title;
    const info=document.createElement('small');
    info.textContent=item.error?'불러올 수 없는 파일':[item.draft?'초안':'',item.category,item.pubDate,item.slug+'.md'].filter(Boolean).join(' · ');
    button.append(info);
    button.disabled=!!item.error;
    button.onclick=()=>openPost(item.slug);
    $('results').append(button);
  }
  $('results').scrollTop=0;
}
$('query').oninput=filterPosts;
$('close').onclick=()=>$('picker').close();
$('open').onclick=async()=>{
  $('query').value='';
  $('results').textContent='글 목록을 불러오는 중…';
  $('picker').showModal();
  try {
    items=await getPosts();
    filterPosts();
  } catch (error) { $('results').textContent=error.message; }
};
