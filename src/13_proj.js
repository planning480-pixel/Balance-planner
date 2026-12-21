/* ===================== รายละเอียดโครงการ (อ่านง่าย ข้อความเต็ม) ===================== */
const pjTxt = (v) => { v = String(v || '').trim(); return v ? `<p class="pd-tx">${esc(v)}</p>` : '<p class="pd-tx pd-none">ยังไม่ได้กรอก</p>'; };
function pjStatus(p) {
  const R = rowFor(p, curFm());
  const k = R.status === 'done' ? 'done' : R.late ? 'late' : (R.status === 'doing' || (R.act || 0) > 0) ? 'ontrack' : 'todo';
  return Object.assign(R, { k, st: SO_ST.find((x) => x.k === k) });
}
function pjBar(R) {
  const a = R.act == null ? 0 : R.act, pl = R.plan == null ? null : R.plan;
  return `<div class="pd-bar" title="ความคืบหน้า ${R.act == null ? 'ยังไม่รายงาน' : a + '%'}${pl != null ? ' · แผน ' + pl + '%' : ''}"><i style="width:${a}%;background:${R.st.c}"></i>${pl != null ? `<em style="left:${pl}%"></em>` : ''}</div>`;
}
function soOpenPanel(code, year) {
  const s = stratOf(code); if (!s) return '';
  const g = soGroups(year).find((x) => x.s.code === code) || { rs: [], budget: 0 };
  const col = PCOL[s.pillar] || '#1A5BD6';
  const tiles = g.rs.map((r) => {
    const R = Object.assign(r, { st: SO_ST.find((x) => x.k === r.k) });
    return `<a class="pd-tile" href="#proj-${esc(r.p.id)}" style="--pc:${col}">
      <b>${esc(r.p.name)}</b><span class="muted small">${esc(unitName(r.p.unitId))} · งบ ${bahtFull(r.budget)} บาท</span>
      ${pjBar(R)}
      <span class="pd-tl"><span class="so-chip" style="--sc:${R.st.c}">${R.st.t}</span><span class="small">${R.act == null ? 'ยังไม่รายงาน' : 'ทำแล้ว ' + R.act + '%'}${R.plan != null ? ` · แผน ${R.plan}%` : ''}</span><span class="pd-go">ดูรายละเอียด ${ic('chevron', 'ic-sm')}</span></span></a>`;
  }).join('');
  return `<div class="so-open" style="--pc:${col}">
    <div class="so-oh"><span class="so-dot">${esc(s.code)}</span><div><b>${esc(s.name)}</b><p class="muted small">${esc(s.desc || '')}</p></div>
      ${!S.publicMode ? `<button type="button" class="btn btn-sm" data-act="go" data-v="p-${esc(s.pillar)}">หน้าเสา ${esc(s.pillar)}</button>` : ''}
      <button type="button" class="icon-btn" data-so-open="" aria-label="ปิด">${ic('x')}</button></div>
    ${g.rs.length ? `<div class="pd-tiles">${tiles}</div>` : `<p class="zempty">ยังไม่มีโครงการที่กรอกข้อมูลครบในปี ${year}</p>`}</div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-so-open]'); if (!b) return;
  const o = soState(); o.open = o.open === b.dataset.soOpen ? '' : b.dataset.soOpen; soRerender();
  if (o.open) setTimeout(() => { const el = document.querySelector('.so-open'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30);
});

function viewProject() {
  const g = needCfg(); if (g) return g;
  const raw = S.plans.find((x) => x.id === S.param);
  if (!raw) return S.plansLoaded ? `<div class="empty">${ic('alert')}<b>ไม่พบโครงการนี้</b><button class="btn" data-act="go" data-v="kpis">กลับ KPI Scoreboard</button></div>` : `<div class="skel" style="height:300px"></div>`;
  const p = Object.assign(newPlan(raw.type, raw.category), raw);
  const C = cfg(), pil = pillarOf(p.pillar), st = stratOf(p.strategy), col = PCOL[p.pillar] || '#1A5BD6', isK = p.type === 'kpi';
  const R = pjStatus(p), last = R.last;
  const kpis = (p.kpis || []).map(kpiOf).filter(Boolean);
  const chals = st ? (st.challenges || []).map(chalOf).filter(Boolean) : [];
  const drisks = (p.risks || []).map(riskOf).filter(Boolean);
  const links = st ? (st.links || []).map(levelItem).filter(Boolean) : [];

  /* เส้นทางความเชื่อมโยง: แผนระดับชาติ → เสา → กลยุทธ์ → KPI → โครงการ */
  const lv = C.planLevels.map((L, i) => {
    const it = links.filter((x) => x.level.id === L.id).map((x) => x.item.name);
    return `<li class="${it.length ? '' : 'off'}"><span class="pd-n">${i + 1}</span><div><small>${esc(L.name)}</small>${it.length ? it.map((t) => `<b>${esc(t)}</b>`).join('') : '<span class="muted small">ไม่ได้เชื่อมโยงโดยตรง</span>'}</div></li>`;
  }).join('');
  const n0 = C.planLevels.length;
  const chain = `<ol class="pd-chain">${lv}
    <li class="pd-me"><span class="pd-n">${n0 + 1}</span><div><small>แผนยุทธศาสตร์กรมสรรพสามิต · เสา BALANCE</small><b>${pil ? `<span class="pill-p" style="background:${col}">${esc(pil.code)}</span> ยุทธศาสตร์ที่ ${pil.num} ${esc(pil.name_en)}` : '—'}</b>${pil?.goal ? `<span class="muted small">เป้าหมาย: ${esc(pil.goal)}</span>` : ''}</div></li>
    <li class="pd-me"><span class="pd-n">${n0 + 2}</span><div><small>กลยุทธ์</small><b>${st ? `${esc(st.code)} ${esc(st.name)}` : '—'}</b>${st?.desc ? `<span class="muted small">${esc(st.desc)}</span>` : ''}</div></li>
    <li class="pd-me"><span class="pd-n">${n0 + 3}</span><div><small>ตัวชี้วัดระดับกรม (KPI)</small>${kpis.length ? kpis.map((k) => `<b>KPI ${esc(kno(k))} ${esc(k.name_en || k.name)} <span class="muted small">เป้า ${esc(k.target)}</span></b>`).join('') : '<span class="muted small">—</span>'}</div></li>
    <li class="pd-me pd-self"><span class="pd-n">${ic('check', 'ic-sm')}</span><div><small>โครงการนี้</small><b>${esc(p.name)}</b></div></li></ol>`;

  const done = last?.steps || [];
  const steps = (p.steps || []).filter((s) => s && String(s.name || '').trim());
  const stepRows = steps.map((s, i) => {
    const has = s.from >= 0, ok = !!done[i];
    return `<li class="${ok ? 'ok' : ''}"><span class="pd-sn">${ok ? ic('check', 'ic-sm') : i + 1}</span><div class="pd-sm"><b>${esc(String(s.name).trim())}</b><span class="muted small">${has ? `${MONTHS[s.from]}${s.to > s.from ? ' – ' + MONTHS[s.to] : ''}` : 'ยังไม่กำหนดเดือน'} · สะสม ${(i + 1) * 20}%${ok ? ' · เสร็จแล้ว' : ''}</span></div>
      <div class="pd-gt" aria-hidden="true">${MONTHS.map((_, j) => `<i class="${has && j >= s.from && j <= s.to ? 'on' : ''}"></i>`).join('')}</div></li>`;
  }).join('');

  const L = p.erm1.l, I = p.erm1.i, sc = riskScore(L, I), lvl = riskLevel(sc);
  const reps = Object.values(S.reports || {}).filter((r) => (r.planId || '') === p.id).sort((a, b) => (a.m || 0) - (b.m || 0));
  const kv = (t, v) => `<div class="pd-kv"><small>${t}</small>${pjTxt(v)}</div>`;

  return `<div class="pd" style="--pc:${col}">
  <div class="pd-tools"><button type="button" class="btn btn-sm" data-act="go" data-v="kpis">${ic('collapse', 'ic-sm')}ภาพรวมยุทธศาสตร์</button>
    <button type="button" class="btn btn-sm" data-act="go" data-v="report-${esc(p.id)}">${ic('file', 'ic-sm')}ดูแบบฟอร์ม A4</button></div>
  <header class="pd-hero">
    <span class="eyebrow">${pil ? `ยุทธศาสตร์ที่ ${pil.num} ${esc(pil.name_en)}` : ''}${st ? ` · กลยุทธ์ ${esc(st.code)} ${esc(st.name)}` : ''}</span>
    <h1>${esc(p.name)}</h1>
    <div class="pd-facts">
      <div><small>หน่วยงาน</small><b>${esc(unitName(p.unitId))}</b></div>
      <div><small>ระยะเวลา (พ.ศ.)</small><b>${periodText(p)}</b></div>
      <div><small>งบประมาณ</small><b>${p.budget != null && p.budget !== '' ? money(p.budget) + ' บาท' : '—'}</b></div>
      <div><small>ประเภท</small><b>${esc(CAT[p.type]?.[p.category] || '—')}</b></div>
      <div class="pd-prog"><small>ความคืบหน้า ณ ${MONTHS[curFm()]}</small><span class="pd-pl"><span class="so-chip" style="--sc:${R.st.c}">${R.st.t}</span><b>${R.act == null ? 'ยังไม่รายงาน' : R.act + '%'}</b>${R.plan != null ? `<span class="muted small">แผน ${R.plan}%</span>` : ''}${R.disb != null ? `<span class="muted small">เบิกจ่าย ${(R.disb * 100).toFixed(0)}%</span>` : ''}</span>${pjBar(R)}</div>
    </div>
  </header>

  <div class="pd-grid">
    <section class="pd-c"><h2><span class="pd-i">1</span>วัตถุประสงค์</h2>${pjTxt(p.objective)}</section>
    <section class="pd-c"><h2><span class="pd-i">2</span>ทำไมต้องทำ: ความท้าทายที่ตอบโจทย์</h2>${chals.length ? `<ul class="pd-ul">${chals.map((c) => `<li>${esc(c.name)}</li>`).join('')}</ul>` : '<p class="pd-tx pd-none">—</p>'}
      ${drisks.length ? `<h3>ช่วยลดความเสี่ยงระดับกรม</h3><ul class="pd-ul">${drisks.map((r) => `<li><b>${esc(r.id)}</b> ${esc(r.name)}</li>`).join('')}</ul>` : ''}</section>
    <section class="pd-c pd-w"><h2><span class="pd-i">3</span>ความเชื่อมโยงแผนระดับต่างๆ <span class="muted small">อ่านจากบนลงล่าง: แผนระดับชาติ → แผนกรม → โครงการนี้</span></h2>${chain}</section>
    ${isK ? `<section class="pd-c pd-w"><h2><span class="pd-i">4</span>ขั้นตอนดำเนินงาน ปีงบประมาณ 2570 <span class="muted small">แต่ละขั้น = 20% ของความคืบหน้า</span></h2>
      <div class="pd-mh" aria-hidden="true"><span></span><div class="pd-gt">${MONTHS.map((m) => `<span>${m.split(' ')[0]}</span>`).join('')}</div></div>
      ${steps.length ? `<ol class="pd-steps">${stepRows}</ol>` : '<p class="pd-tx pd-none">ยังไม่ได้กรอก</p>'}</section>
    <section class="pd-c pd-w"><h2><span class="pd-i">5</span>ผลผลิตและผลลัพธ์</h2><div class="pd-3">
      <div class="pd-box"><small>OUTPUT 6 เดือน (มี.ค. 70)</small>${pjTxt(p.output6)}</div>
      <div class="pd-box"><small>OUTPUT 12 เดือน (ก.ย. 70)</small>${pjTxt(p.output12)}</div>
      <div class="pd-box pd-oc"><small>OUTCOME 12 เดือน</small>${pjTxt(p.outcome12)}</div></div></section>
    <section class="pd-c pd-w"><h2><span class="pd-i">6</span>การบริหารความเสี่ยงโครงการ (ERM)</h2>
      <div class="pd-erm"><div class="pd-sc ${lvl ? 'rs-' + lvl.c : ''}">${lvl ? `<small>คะแนนความเสี่ยง</small><b>${sc}</b><span>ระดับ${lvl.t}</span><small>โอกาส ${L} × ผลกระทบ ${I}</small>` : '<small>ยังไม่ประเมิน</small>'}</div>
      <div class="pd-kvs">${kv('ERM1 ความเสี่ยงของโครงการ', p.erm1.risk)}${p.erm1.cause ? kv('สาเหตุ', p.erm1.cause) : ''}${kv('การจัดการในปัจจุบัน', p.erm1.current)}${kv('ERM2 แผนสำรอง (Plan B)', p.erm2.planB)}${kv('ตัวชี้วัดความเสี่ยง (KRI)', p.erm2.kri)}
        <div class="pd-kv"><small>เดือนที่ติดตาม KRI</small><p class="pd-tx">${p.erm2.months?.length ? [...p.erm2.months].sort((a, b) => a - b).map((m) => MONTHS[m]).join(', ') : '—'}</p></div></div></div></section>`
    : `<section class="pd-c pd-w"><h2><span class="pd-i">4</span>ขอบเขตโครงการ</h2><p class="pd-tx pd-none">โครงการประเภทไม่ผูกตัวชี้วัด ไม่ต้องระบุขั้นตอน ผลผลิต และ ERM ระดับโครงการ</p></section>`}
    <section class="pd-c pd-w"><h2><span class="pd-i">${isK ? 7 : 5}</span>รายงานผลรายเดือน</h2>
      ${reps.length ? `<div class="so-tw"><table class="tbl pd-rt"><thead><tr><th>เดือน</th><th>สถานะ</th><th>ความคืบหน้า</th><th>ปัญหา / อุปสรรค</th><th class="num">เบิกจ่าย (บาท)</th></tr></thead><tbody>${reps.map((r) => { const a = actualPct(p, r); const s2 = r.status === 'done' ? 'เสร็จแล้ว' : r.status === 'doing' ? 'กำลังดำเนินการ' : 'ยังไม่เริ่ม';
        return `<tr><td><b>${MONTHS[r.m] || '—'}</b>${a != null ? `<small class="muted"> · ${a}%</small>` : ''}</td><td>${s2}</td><td class="pd-pre">${esc(r.progress || '—')}</td><td class="pd-pre">${esc(r.problems || '—')}</td><td class="num">${r.spent != null && r.spent !== '' ? bahtFull(r.spent) : '—'}</td></tr>`; }).join('')}</tbody></table></div>`
      : '<p class="pd-tx pd-none">ยังไม่มีรายงานผลรายเดือน</p>'}</section>
  </div></div>`;
}
