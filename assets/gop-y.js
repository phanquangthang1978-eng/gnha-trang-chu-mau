/* Góp ý / Bình luận trực tiếp trên bản mẫu trang chủ Gnhà (BCLM-247, 23/12/2026)
   Lưu chung trên kho JSON HTTPS MantleDB (không cần đăng nhập). Mỗi bình luận = 1 mục riêng c/<id>,
   mỗi phản hồi = 1 mục riêng r/<id bình luận>/<id phản hồi> để không ghi đè nhau. */
(function(){
  if (window.__gyLoaded) return; window.__gyLoaded = true;
  var NS = 'gnha-trang-chu-mau-gopy-2026';
  var API = 'https://mantledb.sh/v2/';
  var PAGE = document.body.getAttribute('data-gy-page') || 'index';
  var MAX_TEXT = 2000, MAX_NAME = 40;
  var SECTIONS = PAGE === 'hero' ? [
    ['chung','Chung toàn trang'],['pa1','Phương án 1 · Flycam + video'],['pa2','Phương án 2 · 2 cột bản đồ thật'],['pa3','Phương án 3 · Nền sáng']
  ] : PAGE === 'cu-nang-cap' ? [
    ['chung','Chung toàn trang'],['hero','Đầu trang & 6 Trụ'],['tru-1','Tra cứu 6 công cụ'],['tru-3','Dịch vụ Pháp lý & Mua bán an toàn'],
    ['tru-2','Gói Hội viên Môi giới'],['tru-4','Tin đăng chính chủ'],['tru-6','Tra cứu miễn phí & Kho bản đồ'],['cuoi','Báo chí, Đội ngũ, Tin tức, Footer']
  ] : [
    ['chung','Chung toàn trang'],['hero','Đầu trang & 6 Trụ'],['tru-1','Trụ 1 · Tra cứu 6 công cụ'],['tru-2','Trụ 2 · Gói Hội viên'],
    ['tru-3','Trụ 3 · Dịch vụ Pháp lý'],['tru-4','Trụ 4 · Tin đăng chính chủ'],['tru-5','Trụ 5 · Vay vốn & Ngân hàng'],
    ['tru-6','Trụ 6 · Kho bản đồ & Tin tức'],['cuoi','Cuối trang (Mới cập nhật, Báo chí, Footer)'],['ux','Sơ đồ UX Web (bàn giao kỹ thuật)'],['chi-ngan','Bản đặc tả #chi-ngan']
  ];
  var SEC_LABEL = {}; SECTIONS.forEach(function(s){ SEC_LABEL[s[0]] = s[1]; });
  var NAMES = ['Anh Nam','Chị Ngân','Anh Thắng'];

  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  function mine(){ try { return JSON.parse(ls('gyMine') || '[]'); } catch(e){ return []; } }
  function addMine(id){ var m = mine(); m.push(id); ls('gyMine', JSON.stringify(m.slice(-300))); }
  function clean(s, max){ s = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim(); return s.slice(0, max); }
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmtTime(iso){ try { return new Intl.DateTimeFormat('vi-VN', { timeZone:'Asia/Ho_Chi_Minh', hour:'2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric', hour12:false }).format(new Date(iso)).replace(',', ''); } catch(e){ return iso || ''; } }

  // ---------- dữ liệu ----------
  var comments = [], replies = {}, lastJson = '';
  function api(method, path, body){
    var opt = { method: method, cache: 'no-store' };
    if (body !== undefined) { opt.headers = { 'Content-Type': 'application/json' }; opt.body = JSON.stringify(body); }
    return fetch(API + path, opt).then(function(r){
      if (r.status === 404 && method === 'GET') return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function load(){
    return api('GET', 'export/' + NS).then(function(d){
      var cs = [], rs = {};
      var ents = (d && d.entries) || {};
      Object.keys(ents).forEach(function(p){
        var v = ents[p]; if (!v || typeof v !== 'object') return;
        if (p.indexOf('c/') === 0) { cs.push({ id: p.slice(2), name: clean(v.name, MAX_NAME) || 'Ẩn danh', section: String(v.section || 'chung'), text: clean(v.text, MAX_TEXT), page: String(v.page || ''), created: String(v.created || ''), pin: v.pin && typeof v.pin === 'object' ? v.pin : null }); }
        else if (p.indexOf('r/') === 0) { var parts = p.split('/'); if (parts.length >= 3) { (rs[parts[1]] = rs[parts[1]] || []).push({ id: parts.slice(2).join('/'), name: clean(v.name, MAX_NAME) || 'Ẩn danh', text: clean(v.text, MAX_TEXT), created: String(v.created || '') }); } }
      });
      cs.sort(function(a, b){ return (b.created || '').localeCompare(a.created || ''); });
      Object.keys(rs).forEach(function(k){ rs[k].sort(function(a, b){ return (a.created || '').localeCompare(b.created || ''); }); });
      var j = JSON.stringify([cs, rs]);
      if (j !== lastJson) { lastJson = j; comments = cs; replies = rs; renderAll(); }
      setStatus('');
    }).catch(function(e){ setStatus('Không tải được bình luận (' + e.message + '). Đang thử lại…', 'err'); });
  }

  // ---------- giao diện ----------
  var lists = [], forms = [];
  var state = { name: ls('gyName') || '', pin: null };
  var picking = null; // form đang chờ chấm vị trí

  function buildForm(compact){
    var f = el('div', 'gy-form');
    f.appendChild(el('div', 'gy-lbl', 'Người góp ý'));
    var names = el('div', 'gy-names');
    NAMES.forEach(function(n){ var b = el('button', '', n); b.type = 'button'; b.dataset.name = n; b.addEventListener('click', function(){ setName(n); }); names.appendChild(b); });
    var other = el('input'); other.type = 'text'; other.placeholder = 'Tên khác…'; other.maxLength = MAX_NAME; other.setAttribute('aria-label', 'Tên khác');
    other.addEventListener('input', function(){ setName(other.value, true); });
    names.appendChild(other); f.appendChild(names);
    f.appendChild(el('div', 'gy-lbl', 'Mục đang góp ý'));
    var row = el('div', 'gy-row');
    var sel = el('select'); sel.setAttribute('aria-label', 'Mục đang góp ý');
    SECTIONS.forEach(function(s){ var o = el('option', '', s[1]); o.value = s[0]; sel.appendChild(o); });
    row.appendChild(sel);
    if (PAGE !== 'hero') { var pick = el('button', 'gy-pick', '📍 Chấm vị trí trên trang'); pick.type = 'button'; pick.addEventListener('click', function(){ startPick(F); }); row.appendChild(pick); }
    f.appendChild(row);
    var pininfo = el('div', 'gy-pininfo'); pininfo.hidden = true; f.appendChild(pininfo);
    var ta = el('textarea'); ta.placeholder = 'Ghi góp ý của anh/chị tại đây… (Ctrl+Enter để gửi)'; ta.maxLength = MAX_TEXT; ta.setAttribute('aria-label', 'Nội dung bình luận');
    f.appendChild(ta);
    var send = el('button', 'gy-send', 'Gửi bình luận'); send.type = 'button'; f.appendChild(send);
    var msg = el('div', 'gy-msg'); f.appendChild(msg);
    var F = { root: f, names: names, other: other, sel: sel, ta: ta, send: send, msg: msg, pininfo: pininfo, pin: null, compact: compact };
    send.addEventListener('click', function(){ submit(F); });
    ta.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit(F); } });
    forms.push(F);
    return F;
  }
  function setName(n, fromInput){
    state.name = n; if (!fromInput || n.trim()) ls('gyName', n.trim());
    forms.forEach(function(F){
      F.names.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', b.dataset.name === n.trim()); });
      var known = NAMES.indexOf(n.trim()) >= 0;
      if (!(fromInput && F.other === document.activeElement)) F.other.value = known ? '' : n;
    });
  }
  function detectSection(){
    if (PAGE === 'hero') { var pa = document.body.getAttribute('data-pa'); return SEC_LABEL[pa] ? pa : 'chung'; }
    if (document.body.classList.contains('wx-ngan')) return 'chi-ngan';
    if (document.body.classList.contains('wx-ux')) return 'ux';
    var best = 'chung', bestTop = -Infinity;
    (PAGE === 'cu-nang-cap' ? ['hero','tru-1','tru-3','tru-2','tru-4','tru-6','bao-chi','doi-ngu','tin-tuc'] : ['hero','tru-1','tru-2','tru-3','tru-4','tru-5','tru-6','moi-cap-nhat','bao-chi']).forEach(function(id){
      var s = document.getElementById(id); if (!s) return;
      var r = s.getBoundingClientRect(); if (r.height === 0) return;
      if (r.top <= window.innerHeight * 0.4 && r.top > bestTop) { bestTop = r.top; best = (id === 'moi-cap-nhat' || id === 'bao-chi' || (PAGE === 'cu-nang-cap' && (id === 'doi-ngu' || id === 'tin-tuc'))) ? 'cuoi' : id; }
    });
    return best;
  }
  function showPin(F){
    F.pininfo.textContent = '';
    if (!F.pin) { F.pininfo.hidden = true; return; }
    F.pininfo.hidden = false;
    F.pininfo.appendChild(el('span', '', '📍 Đã chấm: ' + (F.pin.label || SEC_LABEL[F.pin.section] || '')));
    var x = el('button', '', 'Bỏ chấm'); x.type = 'button'; x.addEventListener('click', function(){ F.pin = null; showPin(F); }); F.pininfo.appendChild(x);
  }
  function msgOf(F, t, cls){ F.msg.textContent = t || ''; F.msg.className = 'gy-msg' + (cls ? ' ' + cls : ''); }

  function submit(F){
    var name = clean(state.name, MAX_NAME), text = clean(F.ta.value, MAX_TEXT);
    if (!name) { msgOf(F, 'Anh/chị chọn hoặc gõ tên người góp ý trước nhé.', 'err'); return; }
    if (!text) { msgOf(F, 'Anh/chị chưa nhập nội dung góp ý.', 'err'); F.ta.focus(); return; }
    var id = uid();
    var c = { name: name, section: F.sel.value, text: text, page: PAGE + (location.hash || ''), created: new Date().toISOString() };
    if (F.pin) c.pin = F.pin;
    F.send.disabled = true; msgOf(F, 'Đang gửi…');
    api('POST', NS + '/c/' + id, c).then(function(){
      addMine(id); F.ta.value = ''; F.pin = null; showPin(F);
      msgOf(F, '✓ Đã gửi góp ý. Mọi người mở link đều thấy.', 'ok');
      comments.unshift({ id: id, name: name, section: c.section, text: text, page: c.page, created: c.created, pin: c.pin || null });
      lastJson = ''; renderAll(); load();
    }).catch(function(e){ msgOf(F, 'Gửi chưa được (' + e.message + '). Anh/chị thử lại giúp.', 'err'); })
      .then(function(){ F.send.disabled = false; });
  }

  function renderList(box){
    var open = {}; box.querySelectorAll('.gy-repbox').forEach(function(b){ if (!b.hidden) open[b.dataset.for] = b.querySelector('input').value; });
    box.textContent = '';
    if (!comments.length) { box.appendChild(el('div', 'gy-empty', 'Chưa có góp ý nào. Anh/chị là người góp ý đầu tiên nhé!')); return; }
    var m = mine();
    comments.forEach(function(c){
      var it = el('div', 'gy-item'); it.dataset.id = c.id;
      var meta = el('div', 'gy-meta');
      meta.appendChild(el('b', '', c.name));
      meta.appendChild(el('span', 'gy-tag', SEC_LABEL[c.section] || c.section));
      meta.appendChild(el('span', '', fmtTime(c.created)));
      it.appendChild(meta);
      it.appendChild(el('div', 'gy-text', c.text));
      var acts = el('div', 'gy-acts');
      if (c.pin && isFinite(c.pin.x) && isFinite(c.pin.y) && (c.pin.page || 'index') === PAGE) {
        var pl = el('button', '', '📍 Xem vị trí đã chấm'); pl.type = 'button'; pl.addEventListener('click', function(){ gotoPin(c); }); acts.appendChild(pl);
      }
      var rb = el('button', '', '↩ Trả lời'); rb.type = 'button'; acts.appendChild(rb);
      if (m.indexOf(c.id) >= 0) { var del = el('button', '', '🗑 Xoá bình luận này'); del.type = 'button'; del.addEventListener('click', function(){ removeComment(c); }); acts.appendChild(del); }
      it.appendChild(acts);
      var reps = replies[c.id] || [];
      if (reps.length) {
        var rw = el('div', 'gy-reps');
        reps.forEach(function(r){ var d = el('div', 'gy-rep'); d.appendChild(el('b', '', r.name)); d.appendChild(el('small', '', fmtTime(r.created))); d.appendChild(el('div', 'gy-text', r.text)); rw.appendChild(d); });
        it.appendChild(rw);
      }
      var box2 = el('div', 'gy-repbox'); box2.dataset.for = c.id; box2.hidden = !(c.id in open);
      var inp = el('input'); inp.type = 'text'; inp.placeholder = 'Trả lời với tên ' + (clean(state.name, MAX_NAME) || '(chọn tên ở trên)') + '…'; inp.maxLength = MAX_TEXT; if (c.id in open) inp.value = open[c.id];
      var sb = el('button', '', 'Gửi'); sb.type = 'button';
      box2.appendChild(inp); box2.appendChild(sb); it.appendChild(box2);
      rb.addEventListener('click', function(){ box2.hidden = !box2.hidden; if (!box2.hidden) inp.focus(); });
      function sendRep(){
        var name = clean(state.name, MAX_NAME), text = clean(inp.value, MAX_TEXT);
        if (!name) { alert('Anh/chị chọn hoặc gõ tên người góp ý trước nhé.'); return; }
        if (!text) return;
        sb.disabled = true;
        var rid = uid();
        api('POST', NS + '/r/' + c.id + '/' + rid, { name: name, text: text, created: new Date().toISOString() }).then(function(){ addMine('r/' + c.id + '/' + rid); inp.value = ''; box2.hidden = true; load(); })
          .catch(function(e){ alert('Gửi trả lời chưa được (' + e.message + ').'); }).then(function(){ sb.disabled = false; });
      }
      sb.addEventListener('click', sendRep);
      inp.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); sendRep(); } });
      box.appendChild(it);
    });
  }
  function removeComment(c){
    if (!confirm('Xoá bình luận này?')) return;
    var jobs = [api('DELETE', NS + '/c/' + c.id)];
    (replies[c.id] || []).forEach(function(r){ jobs.push(api('DELETE', NS + '/r/' + c.id + '/' + r.id).catch(function(){})); });
    Promise.all(jobs).then(load).catch(function(e){ alert('Xoá chưa được (' + e.message + ').'); });
  }
  function renderAll(){
    lists.forEach(renderList);
    document.querySelectorAll('.gy-count').forEach(function(n){ n.textContent = comments.length; });
    drawPins();
  }
  var statusEls = [];
  function setStatus(t, cls){ statusEls.forEach(function(s){ if (s.dataset.keep && !t) return; }); }

  // ---------- ghim vị trí ----------
  function drawPins(){
    document.querySelectorAll('.gy-pin').forEach(function(p){ p.remove(); });
    if (PAGE === 'hero') return;
    var i = 0;
    comments.slice().reverse().forEach(function(c){
      i++;
      if (!c.pin || !isFinite(c.pin.x) || !isFinite(c.pin.y) || (c.pin.page || 'index') !== PAGE) return;
      if (document.body.classList.contains('wx-ngan') || document.body.classList.contains('wx-ux')) return;
      var p = el('div', 'gy-pin', '💬 ' + i); p.title = c.name + ': ' + c.text; p.dataset.id = c.id;
      var W = document.documentElement.scrollWidth, H = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      p.style.left = (c.pin.x / 100 * W) + 'px'; p.style.top = (c.pin.y / 100 * H) + 'px';
      p.addEventListener('click', function(){ openDrawer(); flash(c.id); });
      document.body.appendChild(p);
    });
  }
  function flash(id){ document.querySelectorAll('#gyDrawer .gy-item').forEach(function(it){ if (it.dataset.id === id) { it.classList.add('gy-flash'); it.scrollIntoView({ block: 'center' }); setTimeout(function(){ it.classList.remove('gy-flash'); }, 2500); } }); }
  function gotoPin(c){
    closeDrawer();
    if (document.body.classList.contains('wx-ngan') || document.body.classList.contains('wx-ux')) { if (window.wxMode) try { wxMode('ui'); } catch(e){} }
    setTimeout(function(){
      drawPins();
      var H = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      window.scrollTo({ top: Math.max(0, c.pin.y / 100 * H - window.innerHeight / 2), behavior: 'smooth' });
    }, 150);
  }
  var pickBar;
  function startPick(F){
    picking = F; closeDrawer(); document.body.classList.add('gy-picking');
  }
  function endPick(){ picking = null; document.body.classList.remove('gy-picking'); }
  document.addEventListener('click', function(e){
    if (!picking) return;
    if (pickBar && pickBar.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var W = document.documentElement.scrollWidth, H = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    var px = e.pageX, py = e.pageY;
    var t = e.target, label = '';
    var host = t.closest && t.closest('section[id],footer,header,#hero');
    var sec = detectSection();
    if (host && host.id && SEC_LABEL[host.id]) sec = host.id;
    var near = t.closest && t.closest('h1,h2,h3,button,a,b');
    label = (SEC_LABEL[sec] || sec) + (near && near.textContent.trim() ? ' › ' + near.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) : '');
    var F = picking; endPick();
    F.pin = { x: Math.round(px / W * 1000) / 10, y: Math.round(py / H * 1000) / 10, section: sec, label: label, page: PAGE };
    F.sel.value = sec; showPin(F);
    openDrawer();
  }, true);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { if (picking) { endPick(); openDrawer(); } else if (document.body.classList.contains('gy-open')) closeDrawer(); } });

  // ---------- khung ----------
  var drawer;
  function openDrawer(){
    document.body.classList.add('gy-open'); drawer.setAttribute('aria-hidden', 'false'); load();
    forms.forEach(function(F){ if (F.compact && !F.pin) { var d = detectSection(); if (SEC_LABEL[d]) F.sel.value = d; } });
  }
  function closeDrawer(){ document.body.classList.remove('gy-open'); drawer.setAttribute('aria-hidden', 'true'); }
  function init(){
    var fab = el('button', '', ''); fab.id = 'gyFab'; fab.type = 'button'; fab.setAttribute('aria-label', 'Mở góp ý / bình luận');
    fab.appendChild(el('span', '', '💬 Góp ý / Bình luận')); var n = el('span', 'gy-n gy-count', '0'); fab.appendChild(n);
    fab.addEventListener('click', openDrawer);
    var back = el('div'); back.id = 'gyBack'; back.addEventListener('click', closeDrawer);
    drawer = el('aside'); drawer.id = 'gyDrawer'; drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('aria-label', 'Góp ý / Bình luận');
    var head = el('div', 'gy-head'); var ht = el('div'); ht.appendChild(el('b', '', '💬 Góp ý / Bình luận bản mẫu')); ht.appendChild(el('small', '', 'Không cần đăng nhập · lưu chung, ai mở link cũng thấy')); head.appendChild(ht);
    var x = el('button', 'gy-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.addEventListener('click', closeDrawer); head.appendChild(x);
    drawer.appendChild(head);
    var list = el('div', 'gy-list'); lists.push(list); drawer.appendChild(list);
    var F = buildForm(true); drawer.appendChild(F.root);
    pickBar = el('div'); pickBar.id = 'gyPickBar'; pickBar.appendChild(el('span', '', '📍 Bấm vào vị trí muốn góp ý trên trang'));
    var pc = el('button', '', 'Huỷ'); pc.type = 'button'; pc.addEventListener('click', function(){ endPick(); openDrawer(); }); pickBar.appendChild(pc);
    document.body.appendChild(fab); document.body.appendChild(back); document.body.appendChild(drawer); document.body.appendChild(pickBar);

    // khối cuối trang (trước footer)
    var foot = document.querySelector('#webUiRoot > footer') || document.querySelector('body > footer');
    if (foot) {
      var sec = el('section'); sec.id = 'gyInline'; sec.setAttribute('aria-label', 'Bình luận và góp ý trực tiếp');
      var w = el('div', 'gy-inwrap');
      var left = el('div'); left.appendChild(el('h2', '', '💬 Bình luận & Góp ý trực tiếp'));
      left.appendChild(el('p', 'gy-sub', 'Anh Nam, chị Ngân và anh Thắng góp ý thẳng tại đây, không cần đăng nhập. Góp ý được lưu chung nên mọi người mở link từ máy khác đều thấy. Có '));
      var sub = left.querySelector('p.gy-sub'); sub.appendChild(el('b', 'gy-count', '0')); sub.appendChild(document.createTextNode(' góp ý.'));
      var F2 = buildForm(false); left.appendChild(F2.root);
      var list2 = el('div', 'gy-list'); lists.push(list2);
      w.appendChild(left); w.appendChild(list2); sec.appendChild(w);
      foot.parentNode.insertBefore(sec, foot);
    }
    setName(state.name);
    forms.forEach(function(F){ var d = detectSection(); if (SEC_LABEL[d]) F.sel.value = d; });
    renderAll(); load();
    setInterval(function(){ if (!document.hidden) load(); }, 20000);
    window.addEventListener('resize', drawPins);
    if (location.hash === '#gop-y') openDrawer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
