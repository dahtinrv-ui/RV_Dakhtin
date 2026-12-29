/* Current attainment: only aggregate comparisons, no pupil names. */
(()=>{
 let data=null,promise=null;const states=new Map();
 const fmt=v=>v==null?'—':Number(v).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
 const sign=v=>v==null?'—':(v>0?'+':'')+fmt(v);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.renderEgkrCurrent=function(host,opts){
  states.set(host,opts);
  let box=host.querySelector('[data-egkr-current]');
  if(!box){box=document.createElement('section');box.className='panel';box.dataset.egkrCurrent='true';box.id=host.id==='egkr2026'?'egkrCurrent2026':'egkrCurrentHistory';const k=host.querySelector('.kpis');if(k)k.after(box);else host.prepend(box);}
  box.hidden=opts.period!=='2026-december';if(box.hidden)return;
  if(!data){
   box.innerHTML='<h2>ЕГКР и текущая успеваемость</h2><p role="status">Загрузка сравнения с журналами на 26.12.2026…</p>';
   promise??=fetch('egkr-current.json?v=20261229-1').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>{data=d;for(const [h,o] of states)window.renderEgkrCurrent(h,o);}).catch(e=>{promise=null;for(const h of states.keys()){const b=h.querySelector('[data-egkr-current]');if(b)b.innerHTML='<h2>ЕГКР и текущая успеваемость</h2><p>Данные журналов не загрузились. Повторно выберите предмет после проверки соединения.</p>';}console.error(e);});
   return;
  }
  const s=data.summary,g=data.subjects[opts.subject]?.[opts.className],partial=opts.mode!=='full';
  const method='<details><summary style="cursor:pointer">Как рассчитано сравнение</summary><ul>'+data.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></details>';
  const head='<span class="eyebrow">Декабрь 2026 · журналы на 26.12.2026</span><h2>ЕГКР и текущая успеваемость</h2><p><strong>'+esc(opts.subject)+' · '+esc(opts.className)+'</strong></p>';
  if(partial){box.innerHTML=head+'<p>Для отдельной части английского языка отметка за полный экзамен не вычисляется. Текущие показатели этого участника приведены в индивидуальной карточке; в сводное сравнение отметок включены только участники обеих частей.</p>'+method;return;}
  if(!g||g.masked){box.innerHTML=head+'<p>'+(g?'Участников: '+g.n+'. Детальные показатели группы менее пяти участников доступны в административном отчёте.':'Для выбранного класса нет декабрьских результатов этого предмета.')+'</p>'+method;return;}
  const row=(name,n,a,b)=>'<tr><td>'+name+'</td><td>'+n+'</td><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td><td>'+sign(a==null||b==null?null:a-b)+'</td></tr>';
  box.innerHTML=head+`<div class="tableWrap"><table><thead><tr><th>Текущая успеваемость</th><th>Сопоставлено результатов</th><th>Средний по текущим отметкам</th><th>Средняя отметка ЕГКР того же состава</th><th>Текущий минус ЕГКР</th></tr></thead><tbody>${row('С 01.09 по 26.12.2026',g.paired,g.currentAverage,g.egkrAverageGrade)}${row('Строго до даты ЕГКР',g.beforePaired,g.beforeAverage,g.egkrAverageBeforePairs)}</tbody></table></div><p>Текущий средний ≥4,00 при ЕГКР «2»/«3»: <b>${g.highCurrentLowEgkr}</b> пар «ученик–предмет»; по срезу до ЕГКР — <b>${g.highBeforeLowEgkr}</b>. Расхождение среднего на ≥2,00 в сторону текущего: <b>${g.currentGap2}</b>; до ЕГКР — <b>${g.beforeGap2}</b>.</p><p>П1/АП1 выше отметки ЕГКР на 2 и более: <b>${g.strongPeriodGap}</b> результатов${opts.subject.startsWith('Математика')?' (хотя бы по одному математическому курсу; общей итоговой отметкой по математике это не является)':''}.</p><p>ЕГКР «2» при среднем текущем ≥3,00: <b>${g.failedWithCurrentPass}</b>; по среднему до ЕГКР — <b>${g.failedWithBeforePass}</b>. Отсутствие отметок не заменяется нулём или двойкой.</p><details><summary style="cursor:pointer">Общий итог по всем предметам декабря</summary><p>${s.matched} из ${s.fullResults} полных результатов сопоставлены с текущими отметками (${s.pupils} ученика). При среднем ≥4,00 результат ЕГКР «2»/«3» получен в ${s.highCurrentLowEgkr} парах у ${s.highCurrentPupils} учеников; до даты экзамена — в ${s.highBeforeLowEgkr} парах у ${s.highBeforePupils} учеников. Расхождение П1/АП1 на ≥2 — в ${s.strongPeriodGaps} результатах, из них ${s.strongPeriodMath} относятся к отдельным математическим курсам.</p><p>В одном результате русского языка нет соответствующих текущих отметок. Поимённая сверка, математические компоненты, П1/АП1 и источники представлены в локальном приложении.</p></details><p>Средний рассчитан арифметически, без весов работ. Текущие отметки после ЕГКР могут уже включать сам ЕГКР; срез до экзамена показан отдельно. Расхождение требует проверки работ и критериев и не является само по себе доказательством необъективного оценивания.</p>`+method;
 };
 const run=()=>{const sub=document.getElementById('egkrSubject')?.value,cls=document.getElementById('egkrClass')?.value,host=document.getElementById('egkr2026');if(host&&sub&&cls)window.renderEgkrCurrent(host,{subject:sub,className:cls,mode:sub==='Английский язык'?document.getElementById('egkrEnglishMode').value:'full',period:'2026-december'});};
 ['egkrSubject','egkrClass','egkrEnglishMode'].forEach(id=>document.getElementById(id)?.addEventListener('change',run));run();
})();
