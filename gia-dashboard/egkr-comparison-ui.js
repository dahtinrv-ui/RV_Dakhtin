/* Public aggregate comparisons. Missing stages stay missing; no personal records. */
(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=v=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1});
 const delta=v=>v==null?'—':(v>0?'+':'')+fmt(v),pct=v=>v==null?'—':fmt(v)+'%';
 const table=(headers,rows)=>'<div class="tableWrap"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const available=g=>g&&!g.masked&&g.average!=null;
 const n=g=>g?.n??'Не указано';
 const norm=k=>String(k||'').replace(/\s/g,'');
 const cycles=['2023/24','2024/25','2025/26','2026/27'];
 function stage(g){return !g?'Нет данных':g.masked?'N='+g.n+' · малая группа':fmt(g.average)+'<br><small>N: '+n(g)+'</small>';}
 function gain(a,b){return available(a)&&available(b)?delta(b.average-a.average):'—';}
 function graph(ps,get,label,max){
  const points=ps.map((p,i)=>{const g=get(p);return available(g)?{x:80+i*240,y:160-125*g.average/max,v:g.average}:null;});
  return '<svg viewBox="0 0 '+Math.max(500,ps.length*240)+' 220" role="img" aria-label="Средние баллы выбранных периодов; пропуски не соединены" style="width:100%;max-height:270px">'+points.map((v,i)=>{const prev=points[i-1];return (v&&prev?`<line x1="${prev.x}" y1="${prev.y}" x2="${v.x}" y2="${v.y}" stroke="#17487a" stroke-width="3"/>`:'')+(v?`<circle cx="${v.x}" cy="${v.y}" r="5" fill="#17487a"/><text x="${v.x}" y="${v.y-12}" text-anchor="middle" font-size="16">${fmt(v.v)}</text>`:'')+`<text x="${80+i*240}" y="190" text-anchor="middle" font-size="14">${esc(label(ps[i]))}</text>`+(!v?`<text x="${80+i*240}" y="210" text-anchor="middle" font-size="13">Нет данных / малая группа</text>`:'');}).join('')+'</svg>';
 }
 window.renderEgkrComparison=function(o){
  const {DB,host,subject:s,examMode,mode,academic,before:p,after:pp,labels,stat,kesGroups}=o;
  const q=id=>host.querySelector('#'+id),get=p=>stat(p,s,examMode),gia=p=>p.endsWith('-gia');
  const metric=examMode!=='full'?'первичный балл части':s.includes('базовый')?'отметка 2–5':'тестовый балл';
  const year=Number(academic.slice(0,4));
  const ps=mode==='december'?['2024-december','2025-december','2026-december']:mode==='spring'?['2024-spring','2025-spring','2026-spring']:mode==='cycle'?[year+'-december',(year+1)+'-spring',(year+1)+'-gia']:[p,pp];
  const short=p=>p.endsWith('december')?'Декабрь '+p.slice(0,4):p.endsWith('spring')?'Весна '+p.slice(0,4):'ГИА '+p.slice(0,4);
  let overview='<h3>'+esc(s)+' · '+esc(metric)+'</h3>'+graph(ps,get,short,examMode==='full'?(s.includes('базовый')?5:100):examMode==='oral'?20:62);
  let exportRows;
  if(mode==='cycle'){
   const headers=['Учебный год / выпуск','Декабрь · средний / N','Весна · средний / N','ГИА · средний / N','Δ декабрь–весна','Δ весна–ГИА','Δ декабрь–ГИА'];
   const rows=cycles.map(c=>{const y=Number(c.slice(0,4)),a=get(y+'-december'),b=get((y+1)+'-spring'),d=get((y+1)+'-gia');return [esc(c)+' / '+(y+1),stage(a),stage(b),stage(d),gain(a,b),gain(b,d),gain(a,d)];});
   overview+='<h3>Декабрь — весна — итоговая ГИА по выпускам</h3>'+table(headers,rows)+'<p>График показывает выбранный учебный год; таблица — все доступные выпуски. Декабрь 2026 относится к выпуску 2027, а не к ГИА-2026. Весна и ГИА-2027 ещё не проведены. Декабрь 2023 отсутствует в архиве.</p>';
   exportRows=[headers,...rows];
  }else{
   const headers=['Период','Участники','Средний балл','Δ к предыдущему срезу','Выполнение ЕГКР','Ниже школьного минимума ЕГКР'];
   const rows=ps.map((p,i)=>{const g=get(p),prev=i?get(ps[i-1]):null;return [esc(labels[p]||short(p)),g?n(g):'—',!g?'Нет данных':g.masked?'Малая группа':fmt(g.average),i?gain(prev,g):'—',pct(g?.percent),gia(p)?'Не пересчитано':g?.failed??'—'];});
   overview+=table(headers,rows);exportRows=[headers,...rows];
  }
  overview+='<p class="taskNote">ЕГКР пересчитаны по единой шкале ЕГЭ-2026, ГИА — опубликованные итоговые средние. Это изменение показателя школы, не доказанная личная динамика: состав, варианты и правила перевода могут различаться. N указан для каждого этапа. Пропуски не заменяются нулём. Показатели групп менее пяти участников скрыты. Средний балл базового ЕГЭ в сводке не предоставлен.</p><button class="button secondary" id="ehDownloadComparison">Скачать сравнение CSV</button>';
  q('ehOverview').innerHTML=overview;
  q('ehDownloadComparison').onclick=()=>{
   const plain=s=>String(s??'').replace(/<br\s*\/?\s*>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
   const csv='\ufeff'+exportRows.map(r=>r.map(v=>'"'+plain(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='Сравнение_ЕГКР_ГИА_'+s+'.csv';a.click();URL.revokeObjectURL(a.href);
  };
  const a=get(p),b=get(pp),caption='<p><b>'+esc(labels[p]||short(p))+' → '+esc(labels[pp]||short(pp))+'</b></p>';
  q('ehTaskCompare').innerHTML='';q('ehKesCompare').innerHTML='';
  if(!a||!b||a.masked||b.masked){
   q('ehComparison').innerHTML=caption+'<p>Нет доступного сопоставления: отсутствует один из срезов, работа ещё не проведена, выбрана отдельная часть английского вместо полного экзамена ГИА или группа меньше пяти участников. Доступные этапы сохранены в таблице выше.</p>';return;
  }
  let paired=null;
  if(examMode==='full'&&p.endsWith('december')&&pp===String(Number(p.slice(0,4))+1)+'-spring')paired=DB.paired[p.slice(0,4)+'/'+String(Number(p.slice(0,4))+1).slice(2)]?.[s];
  q('ehComparison').innerHTML=caption+'<p>Средний ('+esc(metric)+'): <b>'+fmt(a.average)+' → '+fmt(b.average)+'</b>; изменение '+gain(a,b)+'. Участников: '+n(a)+' → '+n(b)+'.</p>'+(a.percent!=null&&b.percent!=null?'<p>Выполнение ЕГКР: '+pct(a.percent)+' → '+pct(b.percent)+' ('+delta(b.percent-a.percent)+' п.п.).</p>':'')+(paired&&!paired.masked?'<p><b>Совпадающий состав декабрь–весна: '+paired.n+' учеников.</b> Средний '+fmt(paired.before)+' → '+fmt(paired.after)+' ('+delta(paired.after-paired.before)+'); выполнение '+pct(paired.beforePercent)+' → '+pct(paired.afterPercent)+'.</p>':'<p>Совпадающий состав этих двух этапов не установлен. Это сравнение общих результатов школы; число участников и набор детей могут различаться.</p>');
  if(gia(p)||gia(pp))q('ehComparison').insertAdjacentHTML('beforeend','<p class="taskNote">Итоговые средние взяты из действующего раздела ГИА (ЕГЭ) за 2024–2026 годы. Детализация заданий доступна только для ЕГЭ-2026: ДОНМ, 11 классы; её состав может отличаться от сводки средних. '+[a,b].filter(g=>g.taskN).map(g=>'В поэлементном анализе: N='+g.taskN+'.').join(' ')+' Для базовой математики есть выполнение заданий ЕГЭ-2026, но среднего итогового балла в сводке нет. Школьные пороги ЕГКР к агрегатам ГИА не применяются.</p>');
  if(!a.tasks?.length||!b.tasks?.length){q('ehTaskCompare').innerHTML='<p>Поэлементные данные одного из этапов не предоставлены. Средние баллы сравниваются отдельно; задания и КЭС не восстанавливаются по среднему.</p>';q('ehKesCompare').innerHTML='<p>Для сопоставления КЭС нужны поэлементные данные обоих этапов.</p>';return;}
  const ta=new Map(a.tasks.map(t=>[t.number,t])),tb=new Map(b.tasks.map(t=>[t.number,t]));const nums=[...new Set([...ta.keys(),...tb.keys()])].sort((a,b)=>a-b);
  const modelSame=DB.periods[p]?.[s]?.modelYear===DB.periods[pp]?.[s]?.modelYear;
  q('ehTaskCompare').innerHTML=table(['Задание','Содержание первого / второго этапа','КЭС первого / второго этапа','До','После','Δ, п.п.','Сопоставимость'],nums.map(n=>{
   const x=ta.get(n),y=tb.get(n),same=x&&y&&x.kes&&y.kes&&x.max===y.max&&norm(x.kes)===norm(y.kes);
   return ['№'+n,esc(x?.content||'—')+'<hr>'+esc(y?.content||'—'),esc(x?.kes||'Не указан')+'<hr>'+esc(y?.kes||'Не указан'),pct(x?.percent),pct(y?.percent),same?delta(y.percent-x.percent):'—',!x||!y?'Нет задания':same?(modelSame?'Совпали КЭС и максимум, одна типовая модель':'Совпали КЭС и максимум; межгодовая проверка обязательна'):'Максимум / КЭС различаются; разница не рассчитана'];
  }));
  const ka=kesGroups(a),kb=kesGroups(b),keys=[...new Set([...ka.keys(),...kb.keys()])].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
  q('ehKesCompare').innerHTML=table(['КЭС / блок кодов','Задания до','До','Задания после','После','Δ, п.п.','Охват'],keys.map(k=>{
   const x=ka.get(k),y=kb.get(k),v=x?x.earned/x.max:null,w=y?y.earned/y.max:null,same=x&&y&&x.tasks.join(',')===y.tasks.join(',')&&x.max===y.max;
   return [esc(k),x?.tasks.join(', ')||'—',pct(v),y?.tasks.join(', ')||'—',pct(w),v!=null&&w!=null&&k!=='Не указан'?delta(w-v):'—',!x||!y?'Блок есть в одном этапе':same?'Совпали номера и суммарный максимум':'Набор / максимум заданий различаются'];
  }));
 };
})();
