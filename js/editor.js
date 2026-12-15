// 화면에서 문구를 고치고 지운다. ‘edit-workbook.command’(편집 서버)로 열었을 때만 쓰인다
(async () => {
  let raw = await (await fetch('index.html', {cache: 'no-store'})).text(), sec = null, on = false;
  const dirty = new Set(), titles = new Map(), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const source = (id) => raw.match(new RegExp(`<section[^>]*\\bid="${id}"[^]*?</section>`))[0];
  document.head.append(Object.assign(document.createElement('style'), {textContent: `
    body.editing { padding-right:400px; } #edit { position:fixed; inset:0 0 0 auto; width:400px; display:flex; flex-direction:column; background:#fff; border-left:2px solid var(--line); font-size:17px; } #edit[hidden] { display:none; }
    #edit .list { flex:1; overflow:auto; padding:18px 20px; } #edit h3 { margin:20px 0 6px; font-size:15px; color:var(--sub); font-weight:600; display:flex; justify-content:space-between; align-items:center; } #edit h3:first-child { margin-top:0; }
    #edit .f { display:flex; gap:6px; margin-bottom:6px; } #edit [contenteditable] { flex:1; min-width:0; padding:8px 11px; border:2px solid var(--line); border-radius:8px; line-height:1.5; overflow-wrap:anywhere; } #edit [contenteditable]:focus { border-color:var(--orange); outline:0; } #edit .f.ch [contenteditable] { background:#FFF6F1; }
    #edit button { border:2px solid var(--line); border-radius:8px; background:#fff; padding:6px 12px; font-size:15px; white-space:nowrap; } #edit button:hover { border-color:var(--ink); } #edit .x { color:#B4552B; align-self:flex-start; } #edit .bar { display:flex; gap:8px; padding:14px 20px; border-top:2px solid var(--line); } #edit .save { flex:1; background:var(--ink); color:#fff; border-color:var(--ink); font-size:17px; } #edit .save:disabled { opacity:.35; }
    body.editing #stage, body.editing #title, body.editing #order { cursor:text; }`}));
  const panel = document.createElement('aside'); panel.id = 'edit'; panel.hidden = true; panel.innerHTML = '<div class="list"></div><div class="bar"><button class="undo">되돌리기</button><button class="x page">이 장 삭제</button><button class="save" disabled>저장</button></div>'; document.body.append(panel);
  const list = panel.querySelector('.list'), save = panel.querySelector('.save'), toggle = Object.assign(document.createElement('button'), {textContent: '수정', id: 'fix'}); $('#pace').after(toggle);
  const mark = () => { save.disabled = !dirty.size && !titles.size; };
  const redraw = () => { show(cur, null); playing = false; t = T.end; render(); };
  const head = (text, del) => { const h = document.createElement('h3'); h.textContent = text; if (del) h.append(Object.assign(document.createElement('button'), {className: 'x', textContent: '삭제', onclick: del})); list.append(h); };
  function field(html, set, del, act) {   // 한 칸: 고치면 화면에 바로 보인다
    const f = document.createElement('div'), e = document.createElement('div'); f.className = 'f'; e.contentEditable = 'true'; e.spellcheck = false; e.innerHTML = html;
    const put = () => { const c = e.cloneNode(true); $$('br', c).forEach((x) => x.remove()); $$('span[style],font', c).forEach((x) => x.replaceWith(...x.childNodes)); set(c.innerHTML.replaceAll('&nbsp;', ' ').trim(), c.textContent.replaceAll(' ', ' ').trim()); f.classList.add('ch'); mark(); redraw(); };
    e.oninput = put; e.onfocus = () => { if (act && cur !== act) { show(act, null); playing = false; t = T.end; render(); } };
    e.onkeydown = (k) => { if (k.key === 'Enter') k.preventDefault(); }; e.onpaste = (k) => { k.preventDefault(); document.execCommand('insertText', false, k.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); };
    f.append(e); if (del) f.append(Object.assign(document.createElement('button'), {className: 'x', textContent: '삭제', onclick: () => { del(); f.remove(); mark(); redraw(); }})); list.append(f);
  }
  function fields() {
    sec = cur.s; list.replaceChildren(); const s = sec, art = s.parentElement, hit = () => dirty.add(s), h = s.querySelector('h2'), esc = (v) => Object.assign(document.createElement('i'), {textContent: v}).innerHTML;
    const attr = (e, k) => field(esc(e.dataset[k]), (_, v) => { e.dataset[k] = v; hit(); }, () => { if (k === 'ex') delete e.dataset.ex; else e.dataset[k] = ''; hit(); }, acts.find((a) => a.p === e));
    head('왼쪽 탭'); const old = art.dataset.title; field(esc(old), (_, v) => { if (!v) return; const now = art.dataset.title; for (const a of arts) { if (a.dataset.group === now) a.dataset.group = v; if (a.dataset.title === now) a.dataset.title = v; } const first = [...titles].find(([, n]) => n === now)?.[0] ?? now; titles.set(first, v); });
    head('제목'); field(esc(h.firstChild.textContent), (_, v) => { h.firstChild.textContent = v; hit(); }); const sub = h.querySelector('span'); if (sub) field(sub.innerHTML, (v) => { sub.innerHTML = v; hit(); }, () => { sub.remove(); hit(); });
    const own = steps(art), stop = stops(own).find((x) => x.pages.includes(s));
    if (stop?.e.dataset.stop) { head('단계 이름'); field(esc(stop.e.dataset.stop.split('|')[0]), (_, v) => { if (v) { stop.e.dataset.stop = v; dirty.add(stop.e); } }); }
    if ('list' in s.dataset && own.length) {
      const items = 'pick' in s.dataset ? own.map((e) => ({e, stop: false})) : stops(own).map((x) => ({e: x.e, stop: !!x.e.dataset.stop}));
      head('pick' in s.dataset ? '항목 이름' : '로드맵 단계');
      for (const it of items) {
        const eh = it.e.querySelector('h2'), val = it.stop ? it.e.dataset.stop.split('|')[0] : eh.firstChild.textContent;
        field(esc(val), (_, v) => { if (!v) return; if (it.stop) it.e.dataset.stop = v; else eh.firstChild.textContent = v; dirty.add(it.e); });
      }
    }
    if ('cover' in s.dataset && !$$('li', s).length) {
      const parts = arts.filter((a) => a.dataset.group === art.dataset.group && !('head' in a.dataset) && (!a.dataset.tab || a.dataset.tab === 'Mac'));
      if (parts.length) {
        head('하위 탭');
        for (const a of parts) field(esc(a.dataset.title), (_, v) => { if (!v) return; const now = a.dataset.title; for (const x of arts) if (x.dataset.title === now) x.dataset.title = v; const first = [...titles].find(([, n]) => n === now)?.[0] ?? now; titles.set(first, v); });
      } else if (own.length) {
        head('목록');
        for (const e of own) { const eh = e.querySelector('h2'); field(esc(eh.firstChild.textContent), (_, v) => { if (!v) return; eh.firstChild.textContent = v; dirty.add(e); }); }
      }
    }
    const mine = acts.filter((a) => a.s === s && a.do !== 'menu'), free = !('cards' in s.dataset) || ['list', 'range', 'prompts'].includes(s.dataset.scene);
    mine.forEach((a, i) => {
      const drop = free && mine.length > 1 && (() => { a.more.filter((e) => !('words' in e.dataset)).forEach((e) => e.remove()); a.p.remove(); hit(); commit(true); });
      head(a.do === 'card' ? `${s.dataset.scene === 'prompts' ? '프롬프트' : s.dataset.scene === 'range' ? '방식' : '용어'} ${i + 1}` : `동작 ${i + 1}`, drop);
      if (a.do === 'card') { attr(a.p, 'term'); field(a.p.innerHTML, (v) => { a.p.innerHTML = v; hit(); }, () => { a.p.innerHTML = ''; hit(); }, a); if (a.p.dataset.ex) attr(a.p, 'ex'); return; }
      field(a.p.innerHTML, (v) => { a.p.innerHTML = v; hit(); }, null, a);
      for (const e of a.more) {
        const gone = () => { e.remove(); a.more.splice(a.more.indexOf(e), 1); hit(); };
        if (e.tagName === 'ASIDE') { const q = e.querySelector('b'), rest = () => e.innerHTML.slice(q.outerHTML.length); head('캐릭터 설명', () => { gone(); fields(); mark(); redraw(); }); field(q.innerHTML, (v) => { q.innerHTML = v; hit(); }, null, a); field(rest(), (v) => { const k = q.cloneNode(true); e.innerHTML = v; e.prepend(q); hit(); }, null, a); }
        else if (['SMALL', 'KBD'].includes(e.tagName)) field(e.innerHTML, (v) => { e.innerHTML = v; hit(); }, gone, a);
      }
    });
    if (s.dataset.scene === 'prompts') list.append(Object.assign(document.createElement('button'), {className: 'add', textContent: '프롬프트 추가', onclick: () => { const p = mine.at(-1).p.cloneNode(true); p.dataset.term = '[용도]'; p.textContent = '[프롬프트]'; mine.at(-1).p.after('\n  ', p); hit(); commit(true); }}));
    const li = $$('li', s); if (li.length) { head('words' in li[0].parentElement.dataset ? '그림 속 글' : '목록'); for (const e of li) { const tail = e.querySelector('span'), word = 'words' in e.parentElement.dataset; field(esc(word ? e.textContent : e.firstChild.textContent), (_, v) => { if (word) e.textContent = v; else e.firstChild.textContent = v || ' '; hit(); }, () => { if (word) e.textContent = ''; else e.remove(); hit(); }); } }
    panel.querySelector('.page').disabled = kids(art).length < 2 || 'cover' in s.dataset || 'list' in s.dataset;
  }
  async function post(path, body) { const r = await fetch(path, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}), m = await r.text(); if (!r.ok) { toast(m, false); throw new Error(m); } return m; }
  const leave = (e) => { if (dirty.size || titles.size) e.preventDefault(); }; addEventListener('beforeunload', leave);
  async function commit(reload, cut) {
    const changes = [...dirty].filter((s) => s !== cut).map((s) => ({before: source(s.id), after: s.outerHTML})); if (cut) changes.push({before: source(cut.id), after: `<!-- 삭제: ${cut.id} -->`});
    await post('save', {changes, titles: [...titles]}); raw = await (await fetch('index.html', {cache: 'no-store'})).text(); dirty.clear(); titles.clear(); mark(); $$('.f.ch', list).forEach((e) => e.classList.remove('ch')); toast('저장 완료!');
    if (reload) { keep('edit', 1); setTimeout(() => location.reload(), 500); }
  }
  save.onclick = () => commit();
  panel.querySelector('.undo').onclick = async () => { if (dirty.size || titles.size) { dirty.clear(); titles.clear(); } else await post('undo', {}); keep('edit', 1); location.reload(); };
  panel.querySelector('.page').onclick = () => {
    const s = cur.s, next = s.nextElementSibling, to = next ?? s.previousElementSibling;
    if (s.dataset.stop && next && !next.dataset.stop) { next.dataset.stop = s.dataset.stop; if (!next.dataset.pic && s.dataset.pic) next.dataset.pic = s.dataset.pic; dirty.add(next); }   // 단계의 첫 장을 지우면 이름을 다음 장에 넘긴다
    for (const e of $$(`#src li[data-to="${s.id}"]`)) { if (next) e.dataset.to = next.id; else e.remove(); dirty.add(e.closest('section') ?? next); }
    commit(true, s).then(() => history.replaceState(null, '', '#' + to.id));
  };
  const flip = async (v) => { on = v; panel.hidden = !v; document.body.classList.toggle('editing', v); toggle.textContent = v ? '수정 닫기' : '수정'; if (v) { if (!dirty.size && !titles.size) raw = await (await fetch('index.html', {cache: 'no-store'})).text(); fields(); } dispatchEvent(new Event('resize')); };
  toggle.onclick = () => flip(!on);
  const draw0 = show; show = (...a) => { draw0(...a); if (on && cur.s !== sec) fields(); stick(); };
  addEventListener('keydown', (e) => { if (on && (e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (!save.disabled) commit(); } });
  document.addEventListener('click', (e) => {   // 화면의 글을 누르면 그 칸으로 간다
    if (!on || !e.target.closest('#stage, #title, #order, #way')) return; e.preventDefault(); e.stopPropagation();
    const flat = (x) => x.replace(/복사|\s+|[❯⏺]/g, ''), all = $$('[contenteditable]', list); let n = e.target, hit;
    for (let k = 0; k < 4 && n && n.id !== 'stage' && !hit; k++, n = n.parentElement) { const v = flat(n.textContent); if (v) hit = all.find((x) => flat(x.textContent) === v) ?? all.find((x) => v.length > 1 && flat(x.textContent).includes(v)); }
    if (hit) { hit.focus(); hit.scrollIntoView({block: 'center'}); getSelection().selectAllChildren(hit); getSelection().collapseToEnd(); }
  }, true);
  // 메모: 화면을 누르면 그 자리에 붙고 ‘edits/memos.json’에 저장된다. Claude가 읽어 고친 뒤 지운다
  document.head.append(Object.assign(document.createElement('style'), {textContent: `
    body.memoing :is(#stage, #title, #order), body.memoing :is(#stage, #title, #order) * { cursor:crosshair !important; } #memo.on { background:#FFE27A; }
    .memo { position:fixed; z-index:50; width:230px; border-radius:8px; background:#FFE27A; box-shadow:0 3px 10px #0003; font-size:17px; line-height:1.45; } .memo div { display:flex; justify-content:flex-end; cursor:grab; touch-action:none; } .memo button { border:0; background:none; padding:4px 10px; font-size:15px; } .memo p { margin:0; padding:0 14px 14px; min-height:38px; outline:0; white-space:pre-wrap; overflow-wrap:anywhere; cursor:text; } .memo p:empty::before { content:'메모 입력'; color:#8A7430; }`}));
  const memos = new Map(Object.entries(await fetch('edits/memos.json', {cache: 'no-store'}).then((r) => r.ok ? r.json() : {}))), tag = Object.assign(document.createElement('button'), {id: 'memo'}); toggle.after(tag);
  let memoing = false;
  const label = () => { tag.textContent = (memoing ? '메모 닫기' : '메모') + (memos.size ? ` (${memos.size})` : ''); tag.classList.toggle('on', memoing); document.body.classList.toggle('memoing', memoing); };
  const store = (id) => post('memo', {id, memo: memos.get(id) ?? null});
  const spot = (el, m) => { const b = $(m.area).getBoundingClientRect(); el.style.left = Math.max(4, Math.min(innerWidth - 234, b.left + m.x * b.width)) + 'px'; el.style.top = Math.max(4, Math.min(innerHeight - el.offsetHeight - 4, b.top + m.y * b.height)) + 'px'; };
  function stick(focus) {
    const here = new Set([...memos].filter(([, m]) => m.page === cur.s.id).map(([id]) => id));
    for (const el of $$('.memo')) if (!here.has(el.dataset.id)) el.remove();
    for (const id of here) {
      const m = memos.get(id); let el = document.querySelector(`.memo[data-id="${id}"]`);
      if (!el) {
        el = document.createElement('section'); el.className = 'memo'; el.dataset.id = id; el.innerHTML = '<div><button>삭제</button></div><p contenteditable="plaintext-only"></p>'; document.body.append(el);
        const p = el.querySelector('p'), bar = el.querySelector('div'); let wait; p.textContent = m.text;
        p.oninput = () => { m.text = p.innerText.trim(); clearTimeout(wait); wait = setTimeout(() => store(id), 400); };
        p.onblur = () => { clearTimeout(wait); if (!memos.has(id)) return; if (m.text) store(id); else { memos.delete(id); el.remove(); label(); } };
        el.querySelector('button').onclick = () => { clearTimeout(wait); memos.delete(id); store(id); el.remove(); label(); };
        bar.onpointerdown = (d) => { if (d.target !== bar) return; bar.setPointerCapture(d.pointerId); const b = $(m.area).getBoundingClientRect(), at = el.getBoundingClientRect(), dx = d.clientX - at.left, dy = d.clientY - at.top; bar.onpointermove = (v) => { m.x = (v.clientX - dx - b.left) / b.width; m.y = (v.clientY - dy - b.top) / b.height; spot(el, m); }; bar.onpointerup = () => { bar.onpointermove = bar.onpointerup = null; if (m.text) store(id); }; };
      }
      spot(el, m); if (focus === id) el.querySelector('p').focus();
    }
  }
  tag.onclick = () => { memoing = !memoing; if (memoing) { if (on) flip(false); playing = false; render(); } label(); };
  toggle.addEventListener('click', () => { if (on) { memoing = false; label(); } });
  addEventListener('click', (v) => {
    const area = memoing && !v.target.closest('.memo') && v.target.closest('#stage, #title, #order'); if (!area) return; v.preventDefault(); v.stopImmediatePropagation();
    const b = area.getBoundingClientRect(), id = crypto.randomUUID();
    memos.set(id, {page: cur.s.id, title: cur.s.querySelector('h2').firstChild.textContent, act: mates(cur).indexOf(cur) + 1, on: v.target.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), area: '#' + area.id, x: (v.clientX - b.left) / b.width, y: (v.clientY - b.top) / b.height, text: ''}); stick(id); label();
  }, true);
  new ResizeObserver(() => stick()).observe($('#stage')); addEventListener('resize', () => stick()); label(); stick();
  if (keep('edit') === '1') { keep('edit', ''); flip(true); }
})();
