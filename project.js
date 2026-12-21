// GitHub Pages buildless project. All interactive examples run in the browser.
'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const sections = all('nav a').map(link => [link, one(link.hash)]);
const menu = one('.menu');
const setMenu = open => {
  menu.setAttribute('aria-expanded', String(open));
  one('nav').classList.toggle('open', open);
  one('.menu use').setAttribute('href', open ? '#close' : '#menu');
};
menu.onclick = e => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open && e.detail === 0) sections[0][0].focus();
};
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
one('header').addEventListener('focusout', e => {
  if (!one('header').contains(e.relatedTarget)) setMenu(false);
});
let current = one('nav a[aria-current]');
function highlightSection() {
  const threshold = one('header').offsetHeight + Math.min(170, innerHeight * .23);
  let active = sections[0][0];
  sections.forEach(([link, section]) => {
    if (section.getBoundingClientRect().top <= threshold) active = link;
  });
  if (innerHeight + scrollY >= root.scrollHeight - 2) active = sections[sections.length-1][0];
  if (current !== active) {
    if (current) current.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'location');
    current = active;
  }
}
addEventListener('scroll', highlightSection, {passive:true});
addEventListener('resize', highlightSection);
addEventListener('load', highlightSection);

// Equations (5)–(9). These illustrative mixtures use a fixed initial discount grid.
const perspectives = {
  early: {
    alpha:[.4,.3,.2,.1], color:'#d8433c', ink:'#bd322b',
    explanation:'Rewards in the next few steps carry the most weight. A driver might slow down as the gap to the car ahead narrows.'
  },
  reference: {
    alpha:[.25,.25,.25,.25], color:'#da990d', ink:'#915b04',
    explanation:'Equal mixing weights recover standard exponential discounting. TPL uses this policy to collect experience and evaluate performance.'
  },
  late: {
    alpha:[0,.05,.15,.8], color:'#2069d4', ink:'#1b55ae',
    explanation:'The weight starts at zero and peaks later. A driver might change lanes now to prepare for the turn ahead.'
  }
};
const discount = [8,4,2,1].map(power => .99 ** power);
function kernel(alpha, t) {
  return 4 * alpha.reduce((sum, a, i) =>
    sum + a * (discount[i] ** t - (i ? discount[i-1] ** t : 0)), 0);
}
const ns = 'http://www.w3.org/2000/svg';
const plot = one('#plot');
const delay = one('#delay');
const sx = t => 42 + 456 * t/200;
const sy = w => 220 - 120*w;
function draw(tag, attributes, label='') {
  const node = document.createElementNS(ns,tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key,value);
  node.textContent = label;
  plot.append(node);
  return node;
}
for (const w of [0, .5, 1, 1.5]) {
  draw('line',{x1:42,y1:sy(w),x2:498,y2:sy(w),stroke:'#dce4f1','stroke-dasharray': w?'4 5':'none'});
  draw('text',{x:30,y:sy(w)+5,'text-anchor':'end'},w.toFixed(1));
}
for (let t=0; t<=200; t+=50) {
  draw('text',{x:sx(t),y:248,'text-anchor':'middle'}, String(t));
}
for (const p of Object.values(perspectives)) {
  const dots = Array.from({length:201}, (_,t) => sx(t)+','+sy(kernel(p.alpha,t))).join(' ');
  p.curve = draw('polyline',{points:dots,stroke:p.color,'stroke-linejoin':'round',fill:'none',class:'curve','vector-effect':'non-scaling-stroke'});
}
const cursor = draw('line',{y1:20,y2:220,stroke:'#7588a4','stroke-dasharray':'4 4','stroke-width':1.5});
const point = draw('circle',{r:7,stroke:'white','stroke-width':3});
let preset='reference';
function markWeight() {
  const t = Number(delay.value);
  const p = perspectives[preset];
  const w = kernel(p.alpha,t);
  one('#weight').textContent = w.toFixed(3);
  one('#step').textContent = t;
  delay.setAttribute('aria-valuetext', 'Step '+t+', weight '+w.toFixed(3));
  cursor.setAttribute('x1',sx(t));
  cursor.setAttribute('x2',sx(t));
  point.setAttribute('cx',sx(t));
  point.setAttribute('cy',sy(w));
  point.setAttribute('fill',p.color);
}
function showPreset(key) {
  preset = key;
  const p = perspectives[key];
  all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===key)));
  for (const [name, item] of Object.entries(perspectives)) {
    item.curve.setAttribute('stroke-width',name===key?'3.5':'1.6');
    item.curve.setAttribute('opacity',name===key?'1':'.45');
  }
  plot.insertBefore(p.curve,cursor);
  one('.explorer').style.setProperty('--active',p.color);
  one('.explorer').style.setProperty('--readout',p.ink);
  one('#interpretation').textContent=p.explanation;
  all('.mixture').forEach(b=>b.textContent='α = ('+p.alpha.map(a=>a.toFixed(2)).join(', ')+')');
  markWeight();
}
delay.addEventListener('input',markWeight);
all('[data-preset]').forEach(b=>b.onclick=()=>showPreset(b.dataset.preset));
function setFromPointer(e) {
  const box = plot.getBoundingClientRect();
  const x = (e.clientX - box.left) * 520/box.width;
  delay.value = Math.round((x - 42)*200/456);
  markWeight();
}
plot.style.cursor = 'crosshair';
plot.style.touchAction = 'pan-y';
plot.addEventListener('pointerdown',e=>{
  if (e.button !== 0) return;
  plot.setPointerCapture(e.pointerId);
  setFromPointer(e);
});
plot.addEventListener('pointermove',e=>{if (plot.hasPointerCapture(e.pointerId)) setFromPointer(e)});

// Columns are the base algorithm and its TPL integration, in the paper's suite order.
const scores = {
  SAC:[[.76,.90],[.54,.69],[.38,.79]], // Figure 9, critic width 512
  Simba:[[.85,.91],[.62,.76],[.65,.87]], // Figure 7a
  'TD-MPC2':[[.78,.81],[.56,.75],[.74,.86]] // Figure 7b
};
let model='SAC';
function compare(key) {
  model=key;
  all('[data-model]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===model)));
  const names = [model, model+' + TPL'];
  one('#base-label').textContent=names[0];
  one('#tpl-label').textContent=names[1];
  all('.result').forEach((row,i)=>{
    row.querySelectorAll('.bars>div').forEach((bar,j)=>{
      const value=scores[model][i][j];
      bar.querySelector('i').style.width=value*100+'%';
      bar.querySelector('b').textContent=value.toFixed(2);
      bar.setAttribute('role','img');
      bar.setAttribute('aria-label',names[j]+' '+value.toFixed(2));
    });
  });
  const base=model==='SAC';
  const link = document.createElement('a');
  link.href='https://openreview.net/pdf?id=j1kInfIGjy#page='+(base?17:9);
  link.target='_blank';
  link.rel='noopener';
  link.textContent=base?'Paper, Fig. 9':'Paper, Fig. 7';
  const detail=(base?' · Both critics use a hidden width of 512.':' · '+model+' with and without TPL.')+' Each task contributes equally to its suite mean.';
  one('#result-note').replaceChildren(link,detail);
}
all('[data-model]').forEach(b=>b.onclick=()=>compare(b.dataset.model));
const copy = one('#copy-btn');
let copyTimer;
function resetCopy() {
  clearTimeout(copyTimer);
  one('#copy-btn use').setAttribute('href','#copy');
  one('#copy-btn span').textContent = 'Copy';
  one('#copy-status').textContent='';
}
copy.addEventListener('click',async()=>{
  const block=one('#bib');
  let success=false;
  try {
    await navigator.clipboard.writeText(block.textContent);
    success=true;
  } catch {
    const range=document.createRange();
    range.selectNodeContents(block);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try {success=document.execCommand('copy')} catch {}
    if (success) selection.removeAllRanges();
  }
  const label = success ? 'Copied' : 'Selected · Copy manually';
  one('#copy-status').textContent=label;
  one('#copy-btn span').textContent=label;
  if(success) one('#copy-btn use').setAttribute('href','#check');
  clearTimeout(copyTimer);
  copyTimer=setTimeout(resetCopy,2500);
});
showPreset(preset);
compare(model);
resetCopy();
highlightSection();
