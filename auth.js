const accountKey='osnova-local-accounts',sessionKey='osnova-session';let role='student',mode='login';const $=s=>document.querySelector(s);
function accounts(){try{return JSON.parse(localStorage.getItem(accountKey)||'[]')}catch{return []}}
function setMessage(s){$('#authMessage').textContent=s}
function escapeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setRole(next){role=next;document.querySelectorAll('[data-role]').forEach(b=>b.classList.toggle('active',b.dataset.role===role));const createTab=$('[data-mode="register"]');createTab.hidden=role==='teacher';if(role==='teacher'&&mode==='register')setMode('login');$('#authTitle').textContent=mode==='login'?'Раді бачити':'Профіль учня'}
function setMode(next){if(role==='teacher'&&next==='register')return;mode=next;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('#authSubmit').textContent=mode==='login'?'Увійти':'Створити профіль';$('#authTitle').textContent=mode==='login'?'Раді бачити':'Профіль учня';$('#authPassword').autocomplete=mode==='login'?'current-password':'new-password';setMessage('')}
function bytesToBase64(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes)))}function base64ToBytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
function makeSalt(){const bytes=new Uint8Array(16);if(crypto?.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);return bytes}
function newId(){return crypto?.randomUUID?crypto.randomUUID():`local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}
function localPasswordHash(password,salt){const bytes=[...salt,...new TextEncoder().encode(password)];let a=2166136261,b=2246822519,c=3266489917,d=668265263;for(let round=0;round<2048;round++){for(let i=0;i<bytes.length;i++){const x=bytes[i]+round+i;a=Math.imul(a^x,16777619);b=Math.imul(b^(x+a),2246822519);c=Math.imul(c^(x+b),3266489917);d=Math.imul(d^(x+c),668265263)}}return[a,b,c,d].map(n=>(n>>>0).toString(16).padStart(8,'0')).join('')}
async function passwordHash(password,salt){if(!crypto?.subtle)return `fallback:${localPasswordHash(password,salt)}`;const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},key,256);return bytesToBase64(bits)}
async function verifyPassword(password,account){const salt=base64ToBytes(account.salt);if(crypto?.subtle)return await passwordHash(password,salt)===account.passwordHash;const fallback=localPasswordHash(password,salt);return account.fallbackHash===fallback||account.passwordHash===`fallback:${fallback}`}
async function seedDemoAccounts(){const list=accounts();let changed=false;for(const demo of [{username:'тест1',password:'тесттест',role:'student',subjects:['math','ua']},{username:'тест2',password:'тесттест',role:'teacher',subjects:undefined}]){const index=list.findIndex(x=>x.username.toLocaleLowerCase('uk-UA')===demo.username&&x.role===demo.role);if(index>=0&&list[index].demo)continue;const salt=makeSalt(),account={...(index>=0?list[index]:{}),id:index>=0?list[index].id:newId(),username:demo.username,role:demo.role,subject:null,subjects:demo.subjects,salt:bytesToBase64(salt),passwordHash:await passwordHash(demo.password,salt),fallbackHash:localPasswordHash(demo.password,salt),demo:true};if(index>=0)list[index]=account;else list.push(account);changed=true}if(changed)localStorage.setItem(accountKey,JSON.stringify(list))}
const ready=seedDemoAccounts();
function roster(){}
let authOpener;
function openAuth(event){
  authOpener=event?.currentTarget||document.activeElement;
  if(event){setRole(authOpener.hasAttribute('data-teacher')?'teacher':'student');setMode(authOpener.hasAttribute('data-signup')?'register':'login')}
  $('.public-site').inert=true;
  const modal=$('#authModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('#authUsername').focus()}function closeAuth(){
  $('.public-site').inert=false;
  $('#authPassword').value='';
  setMessage('');
  authOpener?.focus();
  const modal=$('#authModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
document.querySelectorAll('[data-open-auth]').forEach(b=>b.addEventListener('click',openAuth));document.querySelectorAll('[data-close-auth]').forEach(b=>b.addEventListener('click',closeAuth));document.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));$('#authModal').addEventListener('click',e=>{if(e.target===$('#authModal'))closeAuth()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#authModal').classList.contains('open'))closeAuth()});
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();await ready;setMessage('Перевіряю дані…');const username=$('#authUsername').value.trim(),password=$('#authPassword').value;if(username.length<2){setMessage('Введи ім’я користувача (щонайменше 2 символи).');return}if(password.length<8){setMessage('Пароль має містити щонайменше 8 символів.');return}try{const list=accounts(),key=username.toLocaleLowerCase('uk-UA'),existing=list.find(x=>x.username.toLocaleLowerCase('uk-UA')===key&&x.role===role);if(mode==='register'){if(role==='teacher'){setMessage('Профілі вчителів створює адміністрація школи.');return}if(existing){setMessage('Профіль із таким ім’ям уже є. Увійди або обери інше ім’я.');return}const salt=makeSalt(),account={id:newId(),username,role,subject:null,subjects:['math','ua'],salt:bytesToBase64(salt),passwordHash:await passwordHash(password,salt),fallbackHash:localPasswordHash(password,salt)};list.push(account);localStorage.setItem(accountKey,JSON.stringify(list));localStorage.setItem(sessionKey,JSON.stringify({id:account.id,username:account.username,role:account.role,subject:null,subjects:account.subjects,loggedAt:new Date().toISOString()}));location.href='student.html';return}if(!existing){setMessage('Профілю з таким ім’ям і роллю немає. Перевір дані або створи профіль учня.');return}const valid=await verifyPassword(password,existing);if(!valid){setMessage('Пароль не збігається. Перевір розкладку й спробуй ще раз.');return}if(crypto?.subtle&&!existing.fallbackHash){existing.fallbackHash=localPasswordHash(password,base64ToBytes(existing.salt));localStorage.setItem(accountKey,JSON.stringify(list))}localStorage.setItem(sessionKey,JSON.stringify({id:existing.id,username:existing.username,role:existing.role,subject:existing.subject,subjects:existing.subjects||['math','ua'],loggedAt:new Date().toISOString()}));location.href=role==='teacher'?'teacher.html':'student.html'}catch{setMessage('Не вдалося виконати вхід. Відкрий сайт через HTTPS або localhost.')}});
const requested=new URLSearchParams(location.search);if(requested.has('signin')){setRole(requested.get('signin')==='teacher'?'teacher':'student');setMode('login');openAuth()}ready.then(roster).catch(()=>setMessage('Не вдалося підготувати тестові профілі. Відкрий сторінку через localhost або HTTPS.'));

// No account, grades or stored state for this short preview.
const examples=[
  ['Математика','Скільки зошитів по 8 грн можна купити за 56 грн?',['6','7','8'],1,'Розділи всю суму на ціну одного зошита.','56 ÷ 8 = 7. Перевірка — 7 × 8 = 56 грн.'],
  ['Українська мова','Обери синонім до слова «сміливий».',['Хоробрий','Обережний','Веселий'],0,'Знайди близьке за значенням слово.','Сміливий і хоробрий — так кажуть про людину, яка не боїться труднощів.'],
  ['Математика','Сторона квадрата дорівнює 6 см. Який його периметр?',['12 см','36 см','24 см'],2,'Додай довжини всіх чотирьох сторін.','У квадрата чотири рівні сторони. 4 × 6 = 24 см.'],
  ['Українська мова','У якому слові три склади?',['Місто','Веселка','Школа'],1,'Кількість складів дорівнює кількості голосних звуків.','Ве-се́л-ка. Чуємо три голосні звуки, отже, маємо три склади.']
];
let example=0;
function renderExample(){
  const [subject,title,options,key,hint,why]=examples[example];
  $('#sampleSubject').textContent=subject;
  $('#sampleNumber').textContent=(example+1)+' / '+examples.length;
  $('#sampleTitle').textContent=title;
  $('#sampleFeedback').textContent='Обери відповідь, щоб перевірити себе.';
  $('#sampleOptions').replaceChildren();
  $('#sampleNext').hidden=true;
  $('#sampleNext').textContent=example===examples.length-1?'Пройти знову ↻':'Наступне завдання →';
  options.forEach((text,i)=>{
    const button=document.createElement('button');
    button.textContent=text;
    button.onclick=()=>{
      const ok=i===key;
      button.className=ok?'right':'wrong';
      $('#sampleFeedback').textContent=ok?'Правильно! '+why:'Спробуй ще раз. '+hint;
      if(ok){
        for(const b of $('#sampleOptions').children)b.disabled=true;
        $('#sampleNext').hidden=false;
        $('#sampleNext').focus({preventScroll:true});
      }
    };
    $('#sampleOptions').append(button);
  });
}
$('#sampleNext').onclick=()=>{
  example=(example+1)%examples.length;renderExample();$('#sampleTitle').focus({preventScroll:true});
};
$('[data-signup]').onclick=()=>{setRole('student');setMode('register');setMessage('')};
renderExample();
