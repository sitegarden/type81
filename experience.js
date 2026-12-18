/* TYPE 81 v4 — additive UI. Depends on the existing app.js; no scoring changes. */
(() => {
  'use strict';
  const root = document.querySelector('#app');
  if (!root || typeof axes === 'undefined' || typeof types === 'undefined' || typeof name !== 'function') return;
  const scaleNames = ['左端','やや左','中間','やや右','右端'];
  const examples = {
    E:'話し合いや共同作業からアイデアが生まれることがある。',B:'人と相談する時間と、一人で集中する時間を使い分ける。',I:'一人で整理してから考えを共有する方が取り組みやすいことがある。',
    S:'手元の資料や実際の経験を使って、具体的な手順を考える。',A:'実際に試しながら、新しいアイデアや改善案も考える。',N:'まだ形になっていない企画や、別の可能性を考えることを楽しむ。',
    T:'複数の案を比較し、理由や条件を整理して判断する。',C:'合理的な条件と、関わる人の価値観の両方を考える。',F:'自分や相手が大切にしていることを判断の材料にする。',
    J:'先に目標や手順を決め、進捗を確認しながら取り組む。',D:'大まかな方針を決め、必要に応じてやり方を変える。',P:'複数の選択肢を残し、試しながら進め方を見つける。'
  };
  const make = (tag,cls,html) => {const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el;};
  const typeLink = t => '#type/'+t;
  const card = (t,extra='') => `<a class="typecard" href="${typeLink(t)}"><strong>${t}</strong><small>${name(t)}</small>${extra?`<small class="muted">${extra}</small>`:''}</a>`;
  function homeExtras(){
    if(root.querySelector('.t81-intro')) return;
    const hero=root.querySelector('.hero');if(!hero)return;
    const sample=last&&types.includes(last.type)?last.type:'EATD';
    const panel=make('section','section panel t81-intro',`<div><div class="t81-kicker">MY PERSONALITY</div><h2>自分のタイプを、4文字で。</h2><p>人と話すと元気になる。でも、考えは一人でまとめたい。そんな場面ごとの違いも、結果の内訳から読み取れます。</p><a href="#atlas" class="btn secondary">タイプを探す</a></div><a class="t81-sample" href="${typeLink(sample)}"><span>${last?'前回のタイプ':'タイプの一例'}</span><strong>${sample}</strong><span>${name(sample)}</span></a>`);
    hero.after(panel);
    const start=root.querySelector('#start');if(start){start.setAttribute('aria-describedby','t81-quiz-note');const note=hero.querySelector('.muted');if(note)note.id='t81-quiz-note';}
  }
  function quizExtras(){
    const quiz=root.querySelector('.quiz');if(!quiz)return;
    quiz.querySelectorAll('.circle-choice').forEach((btn,i)=>{btn.dataset.scale=scaleNames[i];});
    const progress=quiz.querySelector('.progress');if(progress){progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','診断の進行状況');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(items.length));progress.setAttribute('aria-valuenow',String(answers.filter(v=>v!==null).length));}
  }
  function atlasExtras(){
    if(root.querySelector('.t81-axis-filters'))return;
    const filters=root.querySelector('.filters'),cards=root.querySelector('#cards'),count=root.querySelector('#count'),search=root.querySelector('#search'),filter=root.querySelector('#filter');
    if(!filters||!cards||!count||!search||!filter)return;
    const group=make('div','t81-filter-group',`<div class="t81-filter-head"><h2>4つの軸で絞り込む</h2><button type="button" class="secondary" id="t81-reset-filters">すべて解除</button></div><div class="t81-axis-filters">${axes.map((a,i)=>`<label>${a.name}<select data-axis="${i}"><option value="">指定なし</option>${a.letters.map((l,j)=>`<option value="${l}">${l} · ${a.labels[j]}</option>`).join('')}</select></label>`).join('')}</div>`);
    filters.after(group);const selects=[...group.querySelectorAll('[data-axis]')];
    const empty=make('p','muted t81-no-match','この条件に一致するタイプはありません。');empty.hidden=true;cards.after(empty);
    function apply(){let n=0;const list=cards.querySelectorAll('.typecard');list.forEach(el=>{const t=el.getAttribute('href').split('/').pop();el.hidden=!selects.every((s,i)=>!s.value||t[i]===s.value);if(!el.hidden)n++;});count.textContent=`${n} / 81 タイプ`;empty.hidden=n>0||list.length===0;}
    selects.forEach(s=>s.addEventListener('change',apply));search.addEventListener('input',apply);filter.addEventListener('change',apply);
    group.querySelector('#t81-reset-filters').addEventListener('click',()=>{selects.forEach(s=>s.value='');search.value='';filter.value='all';search.dispatchEvent(new Event('input'));});
    count.setAttribute('role','status');apply();
  }
  function profileExtras(t){
    if(!types.includes(t)||root.querySelector('.t81-share'))return;
    const result=root.querySelector('.result');if(!result)return;
    const scale=make('section','section panel t81-scale-panel',`<h2>${t} の4文字を読み解く</h2><div class="t81-scale">${axes.map((a,i)=>`<article><strong>${t[i]}</strong><h3>${a.name} · ${a.labels[a.letters.indexOf(t[i])]}</h3><p>${examples[t[i]]}</p></article>`).join('')}</div><p class="muted">日常の行動をイメージするための例です。すべての人に当てはまるとは限りません。</p>`);
    result.after(scale);
    const url='https://type81.yuruori.com/'+typeLink(t);
    const plain=`${t}｜${name(t)}\n#TYPE81 ${url}`;
    const share=make('section','section panel t81-share',`<div class="t81-kicker">SHARE YOUR TYPE</div><h2>タイプをシェアする</h2><p>プロフィールに入れたり、友達に送ったりしてみよう。</p><div class="t81-share-preview"></div><div class="actions"><button type="button" data-copy="profile">タイプ名をコピー</button><button type="button" class="secondary" data-copy="full">リンク付きでコピー</button><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(`${t}｜${name(t)}\n#TYPE81`)}&amp;url=${encodeURIComponent(url)}">Xでシェア</a></div><p class="muted t81-share-status" role="status"></p>`);
    share.querySelector('.t81-share-preview').textContent=`${t}｜${name(t)}\nTYPE 81`;
    scale.after(share);result.nextElementSibling.nextElementSibling.nextElementSibling?.classList.contains("grid")&&share.nextElementSibling.remove();
    const status=share.querySelector('.t81-share-status');
    share.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{const value=btn.dataset.copy==='profile'?`${t}｜${name(t)} / TYPE 81`:plain;const existing=share.querySelector('textarea');if(existing)existing.remove();try{if(!navigator.clipboard)throw Error('clipboard unavailable');await navigator.clipboard.writeText(value);status.textContent='コピーしました。';}catch{const field=document.createElement('textarea');field.className='t81-manual-copy';field.value=value;field.readOnly=true;field.rows=3;field.setAttribute('aria-label','コピー用テキスト');status.after(field);field.focus();field.select();status.textContent='自動コピーできなかったため、下の文章を手動でコピーしてください。';}}));
    const related=make('section','section panel',`<h2>1文字違いのタイプ</h2><p>4つの軸のうち、1つだけ違う8タイプ。どの文字で印象が変わるか比べてみよう。</p><div class="t81-related">${axes.flatMap((a,i)=>a.letters.filter(l=>l!==t[i]).map(l=>card(t.slice(0,i)+l+t.slice(i+1),`${a.name} ${t[i]} → ${l}`))).join('')}</div>`);
    root.append(related);
  }
  function enhance(){
    const h=location.hash.slice(1)||'home';
    document.querySelectorAll('header nav a').forEach(el=>{const active=el.hash==='#atlas'?(h==='atlas'||h.startsWith('type/')):h==='home';if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    if(h==='quiz')quizExtras();else if(h==='atlas')atlasExtras();else if(h==='result'&&last)profileExtras(last.type);else if(h.startsWith('type/'))profileExtras(h.slice(5));else if(root.querySelector('.hero'))homeExtras();
  }
  // Original route listener runs first. Quiz questions are also redrawn without a hash change.
  window.addEventListener('hashchange',enhance);
  new MutationObserver(()=>{if(location.hash==='#quiz')quizExtras();}).observe(root,{childList:true});
  enhance();
})();


