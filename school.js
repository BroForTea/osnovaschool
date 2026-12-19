// Interactive examples shared by the public page and the course.
const Studio = (() => {
  const prefixes = [
    ['гарний','Дуже гарний','пре','Пре- передає посилену ознаку. Можна замінити словом «дуже».'],
    ['бігти','Бігом дістатися до школи','при','При- вказує на наближення або прибуття.'],
    ['звище','Родове найменування людини','прі','Запам’ятай три слова з прі- — прізвище, прізвисько, прірва.'],
    ['сісти','Сісти на короткий час','при','При- може означати неповну або короткочасну дію.'],
    ['мудрий','Дуже мудрий','пре','Пре- підсилює ознаку. Премудрий означає дуже мудрий.']
  ];
  const presets={angle:['Види кутів','Встанови прямий кут'],prefix:['Пре-, при- чи прі-?','Добери пропущені літери'],area:['Площа прямокутника','Побудуй прямокутник площею 24 см²'],round:['Округлення','Округли число до десятків']};
  const range=(name,label,value,min,max,step=1)=>`<label class="scale"><span>${label}</span><input type="range" aria-label="${label}" data-axis="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const grid=(content,desc)=>`<svg class="plot" role="img" aria-label="${desc}" viewBox="0 0 420 182">${content}</svg>`;
  function anglePlot(deg){
    const rad=deg*Math.PI/180;
    const point=r=>`${210+Math.cos(rad)*r} ${152-Math.sin(rad)*r}`;
    const kind=deg===90?'Прямий':deg===180?'Розгорнутий':deg<90?'Гострий':'Тупий';
    const arc=deg===90?'M210 126H236V152H210Z':`M210 152 H275 A65 65 0 0 0 ${point(65)} Z`;
    return grid(`<path d="M34 152H386 M210 13V152" stroke="#acb9ca" stroke-dasharray="5 6" fill="none"/>
      <path d="${arc}" fill="#ffce76" stroke="#dd8523" stroke-width="2"/>
      <path d="M373 152H210L${point(134)}" fill="none" stroke="#234fd8" stroke-width="5" stroke-linecap="round"/>
      <circle cx="210" cy="152" r="6" fill="#142747"/>
      <circle cx="${point(134).split(' ')[0]}" cy="${point(134).split(' ')[1]}" r="7" fill="#234fd8" stroke="white" stroke-width="3"/>
      <text x="15" y="46" font-size="34" font-weight="800">${deg}°</text>
      <text x="15" y="68" font-size="15" font-weight="600">${kind} кут</text>`,kind+' кут, '+deg+'°');
  }
  function areaPlot(w,h){
    let tiles='';
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)tiles+=`<rect x="${i*19}" y="${j*19}" width="18" height="18" rx="2" fill="#4472ee"/>`;
    return grid(`<g transform="translate(26 ${91-h*9.5})">${tiles}</g><text x="225" y="75" font-size="18">${w} см × ${h} см</text><text x="225" y="112" font-size="29" font-weight="800">${w*h} см²</text>`,'Ширина '+w+', висота '+h+', площа '+w*h);
  }
  function mount(root,mode){
    const [title,task]=presets[mode];
    const controls=mode==='angle'?range('deg','Кут у градусах',55,5,180,5):
      mode==='area'?range('w','Ширина, см',5,1,9)+range('h','Висота, см',3,1,7):'';
    root.innerHTML=`<div class="studio-inner"><div class="studio-label">${title}</div>
      <h3>${task}</h3><div class="graph"></div><div class="lab-controls">${controls}</div>
      <div class="lab-bottom"><p role="status"></p><button class="lab-next" hidden>Далі →</button></div></div>`;
    const el=s=>root.querySelector(s);
    const graph=el('.graph'), hint=el('[role=status]'),next=el('.lab-next');
    let index=0;
    function draw(){
      const v=k=>Number(el('[data-axis="'+k+'"]').value);
      if(mode==='angle'||mode==='area'){
        const isAngle=mode==='angle',deg=isAngle?v('deg'):0;
        graph.innerHTML=isAngle?anglePlot(deg):areaPlot(v('w'),v('h'));
        const solved=isAngle?deg===90:v('w')*v('h')===24;
        hint.classList.toggle('solved',solved);
        hint.textContent=isAngle?(solved?'Саме так! Сторони прямого кута перпендикулярні.':deg<90?'Збільш кут до 90°. Посунь повзунок праворуч.':'Зменш кут до 90°. Посунь повзунок ліворуч.'):
          solved?'Є 24 см²! Знайди іншу пару сторін із такою самою площею.':'Помнож ширину на висоту. Одна клітинка дорівнює 1 см².';
        return;
      }
      const prefix=mode==='prefix',n=[43,65,78,101,198][index];
      const [stem,meaning,key,why]=prefix?prefixes[index]:[n,'Найближчий десяток',Math.round(n/10)*10,n%10>=5?'Цифра одиниць не менша за 5, тому збільшуємо десятки на один.':'Цифра одиниць менша за 5, тому десятки залишаються без змін.'];
      const options=prefix?['пре','при','прі']:[Math.floor(n/10)*10,Math.ceil(n/10)*10];
      graph.innerHTML=`<div class="word"><small>${meaning}</small><div>${prefix?'<b>…</b>'+stem:stem+' ≈ <b>?</b>'}</div></div>`;
      el('.lab-controls').innerHTML=options.map(x=>`<button data-pick="${x}">${x}</button>`).join('');
      hint.textContent=`Вправа ${index+1} із 5. Обери варіант.`;
      hint.classList.remove('solved');next.hidden=true;
      for(const btn of root.querySelectorAll('[data-pick]'))btn.onclick=()=>{
        const ok=btn.dataset.pick===String(key);
        if(ok){
          el('.word b').textContent=key;
          for(const b of root.querySelectorAll('[data-pick]'))b.disabled=true;
          next.hidden=false;next.textContent=index===4?'Ще раз ↻':'Далі →';
          next.focus({preventScroll:true});
        }
        hint.classList.toggle('solved',ok);
        hint.textContent=ok?'Так! '+why:'Спробуй ще раз. '+why;
        btn.className=ok?'right':'wrong';
      };
    }
    root.oninput=draw;
    next.onclick=()=>{index=(index+1)%5;draw();el('[data-pick]').focus({preventScroll:true})};
    draw();
  }
  const topics={'w8-ua-2':'prefix','w2-math-1':'round','w10-math-2':'angle','w11-math-1':'angle','w12-math-2':'area'};
  return {mount,topics};
})();
if(document.querySelector('#weeks')){
  const list=document.querySelector('#weeks');
  list.innerHTML=window.curriculum.map((_,i)=>{
    const n=i*4+1;
    const rows=['math','ua','math','ua'].map((s,j)=>window.bookCurriculum['w'+(i+1)+'-'+s+'-'+(1+Math.floor(j/2))].title);
    return `<details ${i===0?'open':''}><summary><span>${String(i+1).padStart(2,'0')}</span>Уроки ${n}–${n+3}<i>+</i></summary>
      <div class="topic-pair">${[0,1].map(j=>`<div><b>${j?'Українська мова':'Математика'}</b><ul>${[j,j+2].map(k=>`<li>Урок ${n+k} · ${rows[k]}</li>`).join('')}</ul></div>`).join('')}</div></details>`;
  }).join('');
  const more=document.querySelector('#showWeeks');
  more.onclick=()=>{
    const all=list.classList.toggle('all');
    more.setAttribute('aria-expanded',all);
    more.textContent=all?'Згорнути програму ↑':'Усі 144 уроки ↓';
    if(!all)list.scrollIntoView({block:'start'});
  };
}

