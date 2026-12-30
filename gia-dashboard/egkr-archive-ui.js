/* Архив декабрьской ЕГКР 2025 и сопоставление двух выпусков.
   На публичной странице только агрегаты. */
function buildEgkrArchive(current) {
  const historical=egkrDecember2025;
  const order=['Русский язык','Математика (базовый уровень)','Математика (профильный уровень)','Информатика','Физика','Химия','Биология','История','Обществознание','География','Литература','Английский язык'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=v=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1});
  const tone=v=>v<50?'bad':v<70?'mid':'good';
  const diff=v=>v==null?'—':(Math.abs(v)<.05?'0,0':(v>0?'+':v<0?'−':'')+fmt(Math.abs(v)));
  const diffClass=v=>v==null?'':v>.05?'good':v<-.05?'bad':'';
  const taskName=(n,d)=>d.english&&n>=39?'Устное №'+(n-38):'№ '+n;
  const archive=document.createElement('section');archive.hidden=true;archive.id='egkr2025';
  archive.innerHTML=`<section class="giaHero"><div><span class="eyebrow">11 классы · декабрь 2025</span><h1>ЕГКР декабрь 2025</h1><p>Архив результатов, поэлементный анализ и зоны внимания по предметам.</p></div><div class="controls"><label>Предмет<select id="egkr25Subject">${Object.keys(historical).map(s=>'<option>'+esc(s)+'</option>').join('')}</select></label><label id="egkr25ModeLabel" hidden>Часть экзамена<select id="egkr25Mode"><option value="full">Полный экзамен</option><option value="written">Письменная часть</option><option value="oral">Устная часть</option></select></label><label>Класс<select id="egkr25Class"></select></label></div></section><div class="kpis" id="egkr25Kpis"></div>
  <section class="taskAnalysis" id="egkr25Analysis"><div class="taskHead"><div><span class="eyebrow">Анализ заданий</span><h2 id="egkr25Title"></h2></div><span class="topicSource" id="egkr25Source"></span></div>
  <p class="taskNote">Процент выполнения — сумма полученных первичных баллов / сумма максимальных. Для однобалльных заданий это процент верных ответов. Типовое содержание и КЭС указаны по модели <a id="egkr25Spec" target="_blank" rel="noopener">ФИПИ ЕГЭ-2026</a>; паспорт варианта не предоставлен, поэтому точная привязка к КЭС варианта не подтверждена.</p>
  <div class="taskGrid"><div class="taskColumn weak"><h3>Задания с наименьшим процентом выполнения</h3><div id="egkr25Weak"></div></div><div class="taskColumn all"><h3>Все задания</h3><div id="egkr25All"></div></div></div><div id="egkr25Criteria" class="criteriaSection"></div>
  <details><summary style="cursor:pointer;padding:20px;font-weight:700">Полная таблица элементов</summary><div class="tableWrap"><table><thead><tr><th>Элемент</th><th>Проверяемое содержание и КЭС</th><th>Уровень</th><th>Максимум</th><th>Выполнение</th><th>Ноль</th><th>Полностью</th></tr></thead><tbody id="egkr25Elements"></tbody></table></div></details><div class="taskConclusion" id="egkr25Conclusion"></div></section>
  <section class="note"><p>Источник: 13 предоставленных протоколов ЕГКР школы №1273 за 9–23 декабря 2025. Для сопоставимости первичные баллы пересчитаны по <a href="https://vpr-ege.ru/z/shkala-ege.pdf" target="_blank" rel="noopener">шкале ЕГЭ-2026 (решения комиссии Рособрнадзора)</a>; отдельной шкалы ЕГКР нет. Для базовой математики — отметки 2–5. Федеральный минимум Рособрнадзора по английскому — 22; в среднем тестовом балле учитываются только участники обеих частей. Группы менее 5 объединены или не детализируются, персональные данные отсутствуют.</p><p>Русский язык, информатика и остальные предметы восстановлены по исходным протоколам. Все суммы первичных баллов по заданиям проверены.</p></section>`;
  const q=id=>archive.querySelector('#'+id),sub=q('egkr25Subject'),mode=q('egkr25Mode'),cls=q('egkr25Class');
  function gmap(){const d=historical[sub.value];return d.english?d.modes[mode.value]:d.groups;}
  function render(){
    const d=historical[sub.value],g=gmap()[cls.value];
    const part=d.english?mode.value:'full';
    q('egkr25Source').textContent=d.date+' · '+cls.value+' · участников: '+g.n;
    q('egkr25Title').textContent='Выполнение заданий: '+sub.value;
    q('egkr25Spec').href=d.spec;
    q('egkr25Analysis').hidden=!!g.masked;
    const minLabel=d.measure==='grade'?'Ниже отметки 3':'Ниже федерального порога ЕГЭ '+d.threshold;
    const cards=g.masked?[['Участники',g.n],['Показатели','Не публикуются для группы менее 5']]:[['Участники',g.n],[part==='full'?(d.measure==='grade'?'Средняя отметка (из 5)':'Средний тестовый балл'):'Средний первичный балл',fmt(g.average)+(part!=='full'?' / '+g.max:'')],['Среднее выполнение',fmt(g.percent)+'%'],[part==='full'?minLabel:'Максимум первичных баллов',part==='full'?(g.failed==null?'—':g.failed+' / '+fmt(100*g.failed/g.n)+'%'):g.max]];
    q('egkr25Kpis').innerHTML=cards.map(([l,v])=>`<article class="panel"><span>${esc(l)}</span><h2>${esc(v)}</h2></article>`).join('');
    if(g.masked){q('egkr25Criteria').innerHTML=egkrPolicyPanel(sub.value,g,false,g.policyRecountUnavailable);return;}
    const tasks=g.tasks,weak=[...tasks].sort((a,b)=>a.percent-b.percent).slice(0,8);
    q('egkr25Weak').innerHTML=weak.map(t=>`<div class="taskRow"><span class="taskNumber">${taskName(t.number,d)}</span><span class="taskFormat"><b class="taskEssence">${esc(t.content)}</b><br>КЭС ${esc(t.kes)}<br>${esc(t.difficulty)}</span><strong class="taskPercent ${tone(t.percent)}">${fmt(t.percent)}%</strong></div>`).join('');
    q('egkr25All').innerHTML=['базовый','повышенный','высокий'].map(level=>{const a=tasks.filter(t=>t.difficulty===level);return a.length?`<div class="partGroup"><h4>${level}</h4><div class="taskChips">${a.map(t=>`<button type="button" class="taskChip ${tone(t.percent)}" data-archive-task="${t.number}" title="${esc(t.content)} · КЭС ${esc(t.kes)}"><b>${taskName(t.number,d)}</b><small>${fmt(t.percent)}%</small></button>`).join('')}</div></div>`:''}).join('')+'<div class="taskConclusion" id="egkr25Selected" aria-live="polite">Нажмите на номер для подробного пояснения.</div>';
    archive.querySelectorAll('[data-archive-task]').forEach(b=>b.onclick=()=>{const t=tasks.find(t=>t.number===Number(b.dataset.archiveTask));q('egkr25Selected').innerHTML=`<strong>${taskName(t.number,d)}. ${esc(t.content)}</strong><p>КЭС ${esc(t.kes)} · ${esc(t.difficulty)} уровень</p><p>Максимум: ${t.max}. Выполнение: ${fmt(t.percent)}%; дефицит: ${fmt(100-t.percent)}%.</p>`;});
    const cs=tasks.filter(t=>t.criteria?.length);
    q('egkr25Criteria').innerHTML=cs.length?`<h3>Результаты по критериям развёрнутых заданий</h3><div class="criteriaGrid">${cs.map(t=>`<article class="criteriaCard"><div class="criteriaTitle"><b>${taskName(t.number,d)} — ${esc(t.content)}</b><strong>${fmt(t.percent)}%</strong></div>${t.criteria.map((c,i)=>`<div class="criterionRow"><span><b>К${i+1}.</b> ${esc(c.label)}<br><small>Максимум ${c.max}</small></span><span class="criterionValues"><em class="done">${fmt(c.percent)}% выполнено</em><em class="lost">${fmt(100-c.percent)}% дефицит</em></span></div>`).join('')}</article>`).join('')}</div>`:g.grades?`<h3>Распределение отметок</h3><p>${[2,3,4,5].map(k=>'«'+k+'»: '+g.grades[k]).join(' · ')}</p>`:'<h3>Развёрнутые ответы</h3><p>Показаны баллы за задания. Отдельные критерии не выделены в протоколе.</p>';
    q('egkr25Criteria').innerHTML+=egkrPolicyPanel(sub.value,g,part!=='full',part==='full'&&g.policyRecountUnavailable);
    q('egkr25Elements').innerHTML=tasks.map(t=>`<tr><td>${taskName(t.number,d)}</td><td><strong>${esc(t.content)}</strong><br>КЭС ${esc(t.kes)}</td><td>${esc(t.difficulty)}</td><td>${t.max}</td><td class="${tone(t.percent)}">${fmt(t.percent)}%</td><td>${t.zero}</td><td>${t.full}</td></tr>`).join('');
    const counts=d.english?d.counts:null;
    q('egkr25Conclusion').innerHTML=`<strong>Вывод · ${esc(cls.value)}</strong><p>Средний первичный балл: ${fmt(g.primaryAverage)} из ${g.max}; выполнение — ${fmt(g.percent)}%. Не менее 70% — ${tasks.filter(t=>t.percent>=70).length} из ${tasks.length} заданий; менее 50% — ${tasks.filter(t=>t.percent<50).length}. Приоритет отработки: ${weak.slice(0,3).map(t=>taskName(t.number,d)+' ('+fmt(t.percent)+'%)').join(', ')}.</p>${part==='full'&&g.failed!=null?'<p>Индивидуальная отработка результатов ниже порога: '+g.failed+' участникам.</p>':''}${counts?'<p>По школе: обе части — '+counts.full+', письменная — '+counts.written+', устная — '+counts.oral+'. Только письменную сдавали '+counts.onlyWritten+', только устную — '+counts.onlyOral+'. Неполные экзамены исключены из показателей полного экзамена.</p>':''}`;
  }
  function change(){const d=historical[sub.value];q('egkr25ModeLabel').hidden=!d.english;cls.innerHTML=Object.keys(gmap()).map(g=>'<option>'+esc(g)+'</option>').join('');render();}
  sub.addEventListener('change',change);mode.addEventListener('change',change);cls.addEventListener('change',render);change();

  const comparison=document.createElement('section');comparison.hidden=true;comparison.id='egkrComparison';
  function nowStats(name){
    const d=current[name];if(!d)return null;
    const g=d.groups['Все классы'];if(d.english){const a=g.full;const mx=a.tasks.reduce((s,t)=>s+t.max,0);const pct=a.tasks.reduce((s,t)=>s+t.percent*t.max,0)/mx;return {n:a.n,average:a.average,percent:pct,failed:a.failed,threshold:d.threshold,measure:'test'};}
    const mx=d.tasks.reduce((s,t)=>s+t.max,0),pct=d.tasks.reduce((s,t,i)=>s+t.max*g.elements[i].percent,0)/mx;
    return {n:g.n,average:g.average,percent:pct,failed:g.failed,threshold:d.threshold,measure:d.measure||'test'};
  }
  function oldStats(name){const d=historical[name];if(!d)return null;const g=d.english?d.modes.full['Все классы']:d.groups['Все классы'];return {...g,threshold:d.threshold,measure:d.measure};}
  const rows=order.map(name=>({name,a:oldStats(name),b:nowStats(name)}));
  const pctCell=g=>g?.percent==null?'—':fmt(g.percent)+'%';
  const failCell=g=>g?.failed==null?'—':fmt(100*g.failed/g.n)+'%';
  const average=g=>g?.average==null?'—':fmt(g.average);
  const delta=(a,b,k)=>a?.[k]!=null&&b?.[k]!=null?b[k]-a[k]:null;
  const splitRows=rows.map(({name,a,b})=>{
    const d=delta(a,b,'average'),p=delta(a,b,'percent'),df=a?.failed!=null&&b?.failed!=null&&a.threshold===b.threshold?100*(b.failed/b.n-a.failed/a.n):null;
    const tag=name==='Математика (базовый уровень)'?' (отметки 2–5)':name==='История'?' *':'';
    return `<tr><td><strong>${esc(name)}</strong>${tag}</td><td>${a?.n??'—'}</td><td>${b?.n??'—'}</td><td>${average(a)}</td><td>${average(b)}</td><td class="${diffClass(d)}">${diff(d)}</td><td>${pctCell(a)}</td><td>${pctCell(b)}</td><td class="${diffClass(p)}">${diff(p)}</td><td>${failCell(a)}</td><td>${failCell(b)}</td><td class="${diffClass(df==null?null:-df)}">${diff(df)}</td></tr>`;
  }).join('');
  const comparable=rows.filter(({a,b})=>a?.percent!=null&&b?.percent!=null);
  comparison.innerHTML=`<section class="giaHero"><div><span class="eyebrow">Сравнение двух выпусков · декабрь 2025 и 2026</span><h1>Сравнение результатов ЕГКР</h1><p>Предметные результаты школы в двух декабрьских срезах. Изменение — 2026 минус 2025.</p></div></section><div class="kpis">${[['Предметов в обоих периодах',comparable.length],['Рост среднего выполнения',comparable.filter(({a,b})=>b.percent-a.percent>.05).length],['Снижение среднего выполнения',comparable.filter(({a,b})=>a.percent-b.percent>.05).length]].map(([l,v])=>`<article class="panel"><span>${l}</span><h2>${v}</h2></article>`).join('')}</div><article class="panel span2"><div class="panelHead"><div><span class="eyebrow">Сопоставление по предметам</span><h2>Декабрь 2025 / декабрь 2026</h2></div></div><div class="tableWrap"><table><thead><tr><th rowspan="2">Предмет</th><th colspan="2">Участники</th><th colspan="3">Средний тестовый балл / отметка</th><th colspan="3">Среднее выполнение</th><th colspan="3">Ниже порога</th></tr><tr><th>2025</th><th>2026</th><th>2025</th><th>2026</th><th>Δ</th><th>2025</th><th>2026</th><th>Δ, п.п.</th><th>2025</th><th>2026</th><th>Δ, п.п.</th></tr></thead><tbody>${splitRows}</tbody></table></div><p class="taskNote">«—» — данные не предоставлены или скрыты для малой группы, не нулевое значение. Средние значения по разным выпускам не являются индивидуальной динамикой. Математика базового уровня представлена отметками, профильная — тестовыми баллами. Для английского учитывается только полный экзамен (обе части), минимум — 22 тестовых балла. Для всех предметов применяются шкалы приложения 5 обновлённого положения; для базовой математики — минимум отметка 3. По английскому языку 2025 число результатов ниже федерального порога пересчитано по индивидуальным полным экзаменам.</p><p class="taskNote">Тестовые баллы — по шкале ЕГЭ-2026 (не официальные тестовые баллы ЕГКР); процент выполнения рассчитывается по первичным баллам и позволяет сопоставить работы с разным максимумом. * История: в 2025 году максимум 42 первичных балла, в 2026 — 43, поэтому тестовые баллы 2026 и сравнение по ним предварительные. Проценты отражают разные модели заданий.</p></article><section class="note"><strong>Интерпретация</strong><p>Сравниваются все полученные результаты двух выпусков, а не одни и те же дети. Число участников отличается; по малым группам выводы особенно осторожны. Данные всех 12 предметов/уровней декабря 2025 восстановлены по исходным протоколам. По географии 2025 — 2 ученика, показатели малой группы скрыты на публичной странице.</p></section>`;
  return {archive,comparison};
}



