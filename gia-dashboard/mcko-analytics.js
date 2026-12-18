const mckoData2026={
  classes:[
    {id:'5А',n:26,mean:62,quality:50,success:88.5},{id:'5Б',n:30,mean:77.2,quality:80,success:100},
    {id:'5Г',n:28,mean:70.2,quality:75,success:85.7},{id:'5Д',n:21,mean:61.1,quality:57.1,success:95.2},
    {id:'5Ж',n:29,mean:68.2,quality:72.4,success:86.2},{id:'5И',n:29,mean:83.3,quality:93.1,success:100},
    {id:'5П',n:29,mean:90.9,quality:96.6,success:100},{id:'5Т',n:24,mean:60.7,quality:62.5,success:75}
  ],
  school:{id:'Все классы',n:216,mean:72.5,quality:74.5,success:91.7},
  kes:[
    {code:'1.1',name:'Координатный луч',school:87,city:75,values:[92,93,82,76,86,97,93,71]},
    {code:'1.5',name:'Нахождение неизвестного компонента',school:89,city:82,values:[85,97,86,81,86,100,100,71]},
    {code:'1.6',name:'Делимость натуральных чисел',school:50.4,city:45,values:[42,53,43,24,48,59,90,33]},
    {code:'2.2',name:'Сравнение обыкновенных дробей',school:66.7,city:54,values:[42,70,61,48,69,79,97,58]},
    {code:'2.3',name:'Сложение и вычитание дробей',school:81.7,city:77,values:[77,77,75,76,83,90,97,75]},
    {code:'3.1',name:'Решение текстовых задач',school:57.3,city:50,values:[38,59,58,48,38,80,91,39]},
    {code:'3.2',name:'Таблицы, схемы и зависимости',school:73.6,city:62,values:[33,90,67,63,80,80,100,67]},
    {code:'3.3',name:'Скорость, время, расстояние',school:29.2,city:29,values:[25,25,33,17,0,50,75,0]},
    {code:'3.4',name:'Основные задачи на дроби',school:67.5,city:55,values:[58,67,72,48,62,78,87,61]},
    {code:'3.5.1',name:'Столбчатые диаграммы',school:90.2,city:87,values:[88,95,91,93,90,93,93,77]},
    {code:'4.5.1',name:'Площадь прямоугольника',school:50.4,city:42,values:[17,100,67,33,22,80,33,40]},
    {code:'4.5.2',name:'Площадь фигуры по клеткам',school:94.5,city:83,values:[100,93,100,90,100,97,97,75]},
    {code:'4.7',name:'Объём прямоугольного параллелепипеда',school:52.3,city:43,values:[23,57,36,29,55,72,86,50]}
  ],
  elements:[
    {code:'1',name:'Вычитание десятичных дробей'},{code:'2',name:'Основные задачи на дроби'},
    {code:'3',name:'Неизвестный компонент'},{code:'4.К1',name:'Чтение столбчатой диаграммы'},
    {code:'4.К2',name:'Расчёт по данным диаграммы'},{code:'5',name:'Площадь фигуры по клеткам'},
    {code:'6',name:'Координатный луч'},{code:'7',name:'Зависимости между величинами'},
    {code:'8',name:'Объём параллелепипеда'},{code:'9',name:'Делимость чисел'},
    {code:'10',name:'Сравнение дробей'},{code:'11',name:'Составная практическая задача'}
  ],
  strata:[
    {id:'Высокий',n:75,mean:83.9,quality:93.3,success:98.7,values:[93.3,86.7,92,98.7,92,100,97.3,78.7,72,58.7,86.7,67.3]},
    {id:'Повышенный',n:76,mean:61.1,quality:60.5,success:82.9,values:[72.4,59.2,85.5,96.1,72.4,88.2,72.4,52.6,28.9,39.5,48.7,38.8]},
    {id:'Базовый',n:23,mean:53.7,quality:30.4,success:87,values:[60.9,43.5,73.9,100,87,91.3,87,43.5,17.4,17.4,17.4,30.4]},
    {id:'Не сопоставлен',n:42,mean:83.1,quality:90.5,success:97.6,values:[88.1,73.8,97.6,100,81,97.6,95.2,81,78.6,73.8,90.5,61.9]}
  ]
};
const mckoDataByYear={
  '2025/26':{
    ...mckoData2026,
    meta:{subject:'Математика',grade:5,schoolYear:'2025/26',participants:216,matchedTo2026:216},
    mode:'kes'
  }
};
let mckoData=mckoDataByYear['2025/26'];

(function(){
  const $=id=>document.getElementById(id),fmt=v=>Number.isInteger(v)?String(v):Number(v).toFixed(1).replace('.',','),
    tone=v=>v<50?'bad':v<70?'mid':'good',cell=v=>`<td><span class="heat ${tone(v)}">${fmt(v)}%</span></td>`;

  function setMainView(view){
    document.querySelectorAll('.mainTab').forEach(button=>{const on=button.dataset.mainView===view;button.classList.toggle('active',on);button.setAttribute('aria-selected',String(on))});
    $('giaView').hidden=view!=='gia';$('mckoView').hidden=view!=='mcko';
    document.querySelector('.actions').hidden=view==='mcko';
    if(view==='mcko')renderMcko();
  }

  function adaptGrade4(raw){
    return {...raw,mode:'elements'};
  }

  function syncYear(){
    mckoData=mckoDataByYear[$('mckoYear').value]||mckoDataByYear['2025/26'];
    const {grade,schoolYear,participants}=mckoData.meta;
    $('mckoClass').innerHTML=`<option>${grade} класс</option>`;
    $('mckoKicker').textContent=`Диагностика МЦКО · ${schoolYear} учебный год`;
    $('mckoHeroTitle').textContent=`Математика · ${grade} класс`;
    $('mckoHeroText').textContent=`Поэлементный анализ общего результата ${participants} участников. Основной и резервный дни объединены; повторное улучшение не заменяет первоначальный результат.`;
  }

  function groups(){return $('mckoBreakdown').value==='classes'?[mckoData.school,...mckoData.classes]:mckoData.strata}
  function current(){return groups().find(x=>x.id===$('mckoGroup').value)||groups()[0]}

  function syncGroups(){
    const previous=$('mckoGroup').value,items=groups();
    $('mckoGroup').innerHTML=items.map(x=>`<option value="${x.id}">${x.id}</option>`).join('');
    if(items.some(x=>x.id===previous))$('mckoGroup').value=previous;
  }

  function classElements(group){
    if(mckoData.mode==='elements')return mckoData.elements.map((x,i)=>({...x,value:group.values[i]}));
    const index=mckoData.classes.findIndex(x=>x.id===group.id);
    return mckoData.kes.map(x=>({code:x.code,name:x.name,value:index<0?x.school:x.values[index],city:x.city}));
  }
  function strataElements(group){return mckoData.elements.map((x,i)=>({...x,value:group.values[i]}))}

  function renderKpis(group){
    const coverage=$('mckoBreakdown').value==='strata'&&group.id!=='Не сопоставлен'?`${group.n} учеников`:`${group.n} участников`;
    $('mckoKpis').innerHTML=[['Средний результат',`${fmt(group.mean)}%`,'доля набранных баллов'],['Качество',`${fmt(group.quality)}%`,'отметки «4» и «5»'],['Успеваемость',`${fmt(group.success)}%`,'отметки «3»–«5»'],['Объём группы',coverage,$('mckoBreakdown').value==='strata'?'по сопоставлению со списком страт':'по отчёту МЦКО']].map(([a,b,c])=>`<div class="mckoKpi"><span>${a}</span><strong>${b}</strong><small>${c}</small></div>`).join('')
  }

  function renderChart(rows,group){
    $('mckoChartTitle').textContent=`${group.id}: выполнение элементов`;
    const W=900,H=Math.max(360,rows.length*31),left=285,right=55,top=8,barW=W-left-right;
    const body=rows.map((x,i)=>{const y=top+i*31,w=barW*x.value/100;return `<text class="label" text-anchor="end" x="${left-10}" y="${y+19}">${x.code} · ${x.name.length>35?x.name.slice(0,34)+'…':x.name}</text><rect class="mckoBarBg" x="${left}" y="${y+5}" width="${barW}" height="19" rx="5"/><rect class="mckoBar ${tone(x.value)}" x="${left}" y="${y+5}" width="${Math.max(2,w)}" height="19" rx="5"/><text class="value" x="${left+w+7}" y="${y+19}">${fmt(x.value)}%</text>`}).join('');
    $('mckoElementChart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Выполнение элементов группой ${group.id}">${body}</svg>`;
  }

  function renderWeak(rows){
    $('mckoWeak').innerHTML=[...rows].sort((a,b)=>a.value-b.value).slice(0,5).map((x,i)=>`<div class="mckoWeakRow"><span>${i+1}</span><div><b>${x.code} · ${x.name}</b><small>${x.value<50?'требует адресной отработки':x.value<70?'зона развития':'результат выше 70%'}</small></div><strong class="${tone(x.value)}">${fmt(x.value)}%</strong></div>`).join('')
  }

  function renderClassMatrix(){
    if(mckoData.mode==='elements'){
      $('mckoMatrixTitle').textContent='Матрица элементов работы по классам';
      $('mckoMatrix').innerHTML=`<thead><tr><th>№</th><th>Элемент работы</th>${mckoData.classes.map(x=>`<th>${x.id}</th>`).join('')}<th>Все классы</th></tr></thead><tbody>${mckoData.elements.map((row,i)=>`<tr><td><b>${row.code}</b></td><td class="matrixName">${row.name}</td>${mckoData.classes.map(x=>cell(x.values[i])).join('')}${cell(mckoData.school.values[i])}</tr>`).join('')}</tbody>`;
      $('mckoMethodText').innerHTML='Показан единый результат по математике за 4 класс: основной и резервный дни объединены. Если у ребёнка были две попытки, сохранён первоначальный результат; более высокий повторный результат не учитывается. Индивидуальные фамилии на сайте не публикуются.';
      return;
    }
    $('mckoMatrixTitle').textContent='Матрица КЭС по классам';
    $('mckoMatrix').innerHTML=`<thead><tr><th>КЭС</th><th>Проверяемое содержание</th>${mckoData.classes.map(x=>`<th>${x.id}</th>`).join('')}<th>Школа</th><th>Москва</th></tr></thead><tbody>${mckoData.kes.map(row=>`<tr><td><b>${row.code}</b></td><td class="matrixName">${row.name}</td>${row.values.map(cell).join('')}${cell(row.school)}${cell(row.city)}</tr>`).join('')}</tbody>`;
    $('mckoMethodText').innerHTML='Матрица по классам использует официальные показатели КЭС из отчётов МЦКО. Процент показывает долю выполнения от максимального балла. Индивидуальные фамилии на сайте не публикуются.';
  }

  function renderStrataMatrix(){
    $('mckoMatrixTitle').textContent='Матрица элементов работы по стратам';
    const stratumCount=mckoData.strata.reduce((s,x)=>s+x.n,0);
    const overall=mckoData.elements.map((_,i)=>{const total=mckoData.strata.reduce((s,x)=>s+x.values[i]*x.n,0);return total/stratumCount});
    $('mckoMatrix').innerHTML=`<thead><tr><th>№</th><th>Элемент работы</th>${mckoData.strata.map(x=>`<th>${x.id}</th>`).join('')}<th>Все участники</th></tr></thead><tbody>${mckoData.elements.map((row,i)=>`<tr><td><b>${row.code}</b></td><td class="matrixName">${row.name}</td>${mckoData.strata.map(x=>cell(x.values[i])).join('')}${cell(overall[i])}</tr>`).join('')}</tbody>`;
    $('mckoMethodText').innerHTML=mckoData.meta.grade===4
      ?`Разбивка по стратам построена для ${mckoData.meta.matchedTo2026} детей, надёжно сопоставленных с участниками проекта в 5 классе. Общий результат за 4 класс включает всех ${mckoData.meta.participants} участников; основной и резервный дни отдельно не показываются.`
      :'К стратам однозначно сопоставлены 174 из 216 участников. Ещё 42 результата сохранены отдельной группой «Не сопоставлен», чтобы итог школы оставался полным. Поскольку в классных отчётах не указан вариант работы каждого ученика, по стратам показаны точные элементы заданий, а не расчётные КЭС.';
  }

  function renderMcko(){
    syncYear();syncGroups();const group=current(),rows=$('mckoBreakdown').value==='classes'?classElements(group):strataElements(group);
    renderKpis(group);renderChart(rows,group);renderWeak(rows);
    if($('mckoBreakdown').value==='classes')renderClassMatrix();else renderStrataMatrix();
  }

  window.initMckoDashboard=async function(){
    try{const response=await fetch('mcko-grade4.json?v=1');if(response.ok)mckoDataByYear['2024/25']=adaptGrade4(await response.json())}catch(error){console.warn('Данные МЦКО 4 класса недоступны',error)}
    document.querySelectorAll('.mainTab').forEach(button=>button.addEventListener('click',()=>setMainView(button.dataset.mainView)));
    $('mckoYear').addEventListener('change',()=>{syncYear();syncGroups();renderMcko()});
    $('mckoBreakdown').addEventListener('change',()=>{syncGroups();renderMcko()});$('mckoGroup').addEventListener('change',renderMcko);
    renderMcko();
  };
})();
