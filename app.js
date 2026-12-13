const SB_URL='https://vwptotuilrywzprkhggv.supabase.co',SB_KEY='sb_publishable_W3mOSzQ-pbxYEXBaaFQCGQ_a14ljfLs';
const sb=(window.supabase&&!SB_URL.startsWith('PASTE'))?supabase.createClient(SB_URL,SB_KEY):null;
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CLASSES=['Baby Class','Reception','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7'];
const SUBJECTS=['English','Mathematics','Integrated Science','Social Studies','Creative and Technology Studies'];
const TERMS=['End of Term 1','End of Term 2','End of Year'];
const opts=(a,sel,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>`<option${x===sel?' selected':''}>${esc(x)}</option>`).join('');
const grade=m=>m>=80?'Distinction':m>=70?'Merit':m>=50?'Credit':m>=40?'Pass':'Fail';
const selFix=(id,arr,fixed,fn)=>fixed&&me&&me.role!=='admin'?`<select id="${id}" disabled><option>${esc(fixed)}</option></select>`:`<select id="${id}" onchange="${fn}">${opts(arr)}</select>`;
const notReady='<div class="hint"><b>Not connected yet.</b> The school database has not been linked to this page.</div>';
const TABS={marks:'Enter marks',learners:'Learners & codes',cards:'Report cards',library:'Library',teachers:'Teachers',publish:'Publish results'};
let me=null,tab='',LIB=[];
$('year').textContent=new Date().getFullYear();
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',3200)}
function show(title,desc,html,wide){$('modal').classList.add('open');$('modalTitle').textContent=title;$('modalDesc').textContent=desc;$('modalBody').innerHTML=html;document.querySelector('.dialog').classList.toggle('wide',!!wide)}
function closeModal(){$('modal').classList.remove('open')}
function togglePassword(i,b){const e=$(i),k=$(b),s=e.type==='password';e.type=s?'text':'password';k.textContent=s?'Hide':'Show'}
const pw=(id,b,l)=>`<div class="field"><label>${l}</label><div class="pw-wrap"><input id="${id}" type="password"><button type="button" class="pw-toggle" id="${b}" onclick="togglePassword('${id}','${b}')">Show</button></div></div>`;
function openPortal(r){r==='student'?studentUI():staffStart()}
function studentUI(){show('Learner results','Enter the 5-digit code you received from your school.',`<div class="field"><label>Learner code</label><input id="code" inputmode="numeric" maxlength="5" placeholder="e.g. 48213"></div><button class="btn btn-primary full" onclick="findResults()">Show my results</button><div id="out"></div>`)}
async function findResults(){
 const o=$('out');if(!sb)return o.innerHTML=notReady;const c=$('code').value.trim();
 if(!/^\d{5}$/.test(c))return o.innerHTML='<div class="hint">Enter the 5-digit code.</div>';
 const {data,error}=await sb.rpc('results_by_code',{p_code:c});
 if(error)return o.innerHTML='<div class="hint">Something went wrong. Please try again.</div>';
 if(!data)return o.innerHTML='<div class="hint">Code not found. Check it and try again.</div>';
 if(!data.rows.length)return o.innerHTML='<div class="hint">No published results for this learner yet.</div>';
 const T=[...new Set(data.rows.map(r=>r.term))];
 o.innerHTML=`<div class="result-card"><h4>${esc(data.name)}</h4><div class="muted" style="font-size:12px">${esc(data.class_name)}</div>`+T.map(t=>`<h4 style="margin-top:14px">${esc(t)}</h4><table class="result-table"><thead><tr><th>Subject</th><th>Mark</th><th>Grade</th></tr></thead><tbody>${data.rows.filter(r=>r.term===t).map(r=>`<tr><td>${esc(r.subject)}</td><td>${r.mark}%</td><td>${grade(r.mark)}</td></tr>`).join('')}</tbody></table>`).join('')+'</div>';
}
async function staffStart(){if(!sb)return show('Staff portal','Teachers and administrators.',notReady);const {data:{session}}=await sb.auth.getSession();session?loadMe():authUI('login')}
function authUI(mode,msg){const su=mode==='signup';
 show(su?'Create teacher account':'Staff sign in',su?'The administrator must approve your account before you can enter results.':'Teachers and administrators.',
 `<small class="muted">app version 2</small>${msg?`<div class="hint">${msg}</div>`:''}${su?'<div class="field"><label>Full name</label><input id="aName"></div>':''}<div class="field"><label>Email</label><input id="aEmail" type="email" autocomplete="email"></div>${pw('aPass','t1','Password')}${su?pw('aPass2','t2','Confirm password'):''}<button class="btn btn-primary full" onclick="${su?'doSignup()':'doLogin()'}">${su?'Create account':'Sign in'}</button><button class="btn btn-light full" onclick="authUI('${su?'login':'signup'}')">${su?'I already have an account':'Create a teacher account'}</button>`)}
async function doLogin(){const {error}=await sb.auth.signInWithPassword({email:$('aEmail').value.trim(),password:$('aPass').value});error?authUI('login','Sign in failed: '+esc(error.message)):loadMe()}
async function doSignup(){const n=$('aName').value.trim(),e=$('aEmail').value.trim(),p=$('aPass').value;
 if(!n||!e)return toast('Enter your name and email');if(p.length<6)return toast('Password needs at least 6 characters');if(p!==$('aPass2').value)return toast('Passwords do not match');
 const {data,error}=await sb.auth.signUp({email:e,password:p,options:{data:{full_name:n}}});
 if(error)return toast('Sign up failed: '+error.message);data.session?loadMe():authUI('login','Account created. Confirm your email if asked, then sign in.')}
async function loadMe(){
 const {data:{session}}=await sb.auth.getSession();if(!session)return authUI('login');
 const {data,error}=await sb.from('profiles').select('*').eq('id',session.user.id).single();
 if(!data)return authUI('login','Account profile not found.'+(error?' Details: '+esc(error.message)+' ['+esc(error.code||'')+']':' (no details)'));me=data;
 if(me.status!=='approved')return show('Account not active','',`<div class="hint">Hello ${esc(me.full_name)}. ${me.status==='pending'?'Your account is waiting for the administrator to approve it.':'Your account is suspended. Please contact the administrator.'}</div><button class="btn btn-light full" onclick="logout()">Sign out</button>`);
 tab=me.role==='admin'?'teachers':'marks';dash()}
async function logout(){await sb.auth.signOut();me=null;closeModal()}
function dash(){const L=me.role==='admin'?['teachers','publish','learners','cards','library']:['marks','learners','cards','library'];
 show(me.role==='admin'?'Administrator':'Teacher workspace',`${me.full_name} · ${me.role==='admin'?'all classes':(me.class_name||'all classes')+' · '+(me.subject||'all subjects')}`,
 `<div class="tabs">${L.map(t=>`<button class="tab${t===tab?' on':''}" onclick="tab='${t}';dash()">${TABS[t]}</button>`).join('')}<button class="tab" onclick="logout()">Sign out</button></div><div id="pane"></div>`,true);
 ({marks:pMarks,learners:pLearners,cards:pCards,library:pLibrary,teachers:pTeachers,publish:pPublish})[tab]()}
function pMarks(){$('pane').innerHTML=`<div class="row3"><div class="field"><label>Term</label><select id="mt" onchange="loadMarks()">${opts(TERMS)}</select></div><div class="field"><label>Class</label>${selFix('mc',CLASSES,me.class_name,'loadMarks()')}</div><div class="field"><label>Subject</label>${selFix('ms',SUBJECTS,me.subject,'loadMarks()')}</div></div><div id="mlist"></div>`;loadMarks()}
async function loadMarks(){const c=$('mc').value,s=$('ms').value,t=$('mt').value;
 const {data:L}=await sb.from('learners').select('id,full_name,code').eq('class_name',c).order('full_name');
 if(!L||!L.length)return $('mlist').innerHTML='<div class="hint">No learners in this class yet. Add them under "Learners & codes".</div>';
 const {data:R}=await sb.from('results').select('learner_id,mark').eq('subject',s).eq('term',t).in('learner_id',L.map(l=>l.id));
 const m=Object.fromEntries((R||[]).map(r=>[r.learner_id,r.mark]));
 $('mlist').innerHTML=`<table class="result-table"><thead><tr><th>Learner</th><th>Code</th><th>Mark</th></tr></thead><tbody>${L.map(l=>`<tr><td>${esc(l.full_name)}</td><td>${l.code}</td><td><input class="mk" data-id="${l.id}" type="number" min="0" max="100" value="${m[l.id]??''}"></td></tr>`).join('')}</tbody></table><button class="btn btn-primary full" onclick="saveMarks()">Save marks</button>`}
async function saveMarks(){const c=$('mc').value,s=$('ms').value,t=$('mt').value,rows=[];
 for(const i of document.querySelectorAll('.mk')){if(i.value==='')continue;const v=Number(i.value);if(!(v>=0&&v<=100))return toast('Marks must be from 0 to 100');rows.push({learner_id:i.dataset.id,class_name:c,subject:s,term:t,mark:Math.round(v)})}
 if(!rows.length)return toast('No marks entered');
 const {error}=await sb.from('results').upsert(rows,{onConflict:'learner_id,subject,term'});toast(error?'Could not save: '+error.message:'Marks saved')}
function pLearners(){$('pane').innerHTML=`<div class="row3"><div class="field"><label>Class</label>${selFix('lc',CLASSES,me.class_name,'loadLearners()')}</div><div class="field" style="grid-column:span 2"><label>Add learners (one full name per line)</label><textarea id="ln" rows="3"></textarea></div></div><button class="btn btn-primary full" onclick="addLearners()">Add and generate codes</button><div id="llist"></div>`;loadLearners()}
async function addLearners(){const c=$('lc').value,rows=$('ln').value.split('\n').map(x=>x.trim()).filter(Boolean).map(full_name=>({full_name,class_name:c}));
 if(!rows.length)return toast('Type at least one name');const {error}=await sb.from('learners').insert(rows);
 if(error)return toast(error.message);$('ln').value='';toast(rows.length+' learner(s) added');loadLearners()}
async function loadLearners(){const c=$('lc').value;const {data:L}=await sb.from('learners').select('full_name,code').eq('class_name',c).order('full_name');
 $('llist').innerHTML=L&&L.length?`<table class="result-table"><thead><tr><th>Learner</th><th>Code</th></tr></thead><tbody>${L.map(l=>`<tr><td>${esc(l.full_name)}</td><td><b>${l.code}</b></td></tr>`).join('')}</tbody></table><button class="btn btn-gold full" onclick="printCodes()">Print code list</button>`:'<div class="hint">No learners yet.</div>'}
async function printCodes(){const c=$('lc').value;const {data:L}=await sb.from('learners').select('full_name,code').eq('class_name',c).order('full_name');
 $('printArea').innerHTML=`<div class="card-pg"><h2>Tanta School · ${esc(c)}</h2><h3>Learner codes</h3><table><tr><th>Learner</th><th>Code</th></tr>${L.map(l=>`<tr><td>${esc(l.full_name)}</td><td>${l.code}</td></tr>`).join('')}</table><p>Use your code at the school website to see your published results.</p></div>`;window.print()}
function pCards(){$('pane').innerHTML=`<div class="row3"><div class="field"><label>Term</label><select id="ct">${opts(TERMS)}</select></div><div class="field"><label>Class</label>${selFix('cc',CLASSES,me.class_name,'')}</div></div><button class="btn btn-primary full" onclick="makeCards()">Generate printable report cards</button>`}
async function makeCards(){const c=$('cc').value,t=$('ct').value;
 const {data:L}=await sb.from('learners').select('id,full_name,code').eq('class_name',c).order('full_name');
 const {data:R}=await sb.from('results').select('learner_id,subject,mark').eq('term',t).eq('class_name',c);
 if(!L||!L.length)return toast('No learners in this class');
 $('printArea').innerHTML=L.map(l=>{const rs=(R||[]).filter(r=>r.learner_id===l.id);
 return `<div class="card-pg"><div class="ch"><img class="plogo"><div><h2 style="margin:0">TANTA SCHOOL</h2><i>Aiming Higher</i></div></div><h3>Report card · ${esc(t)} ${new Date().getFullYear()}</h3><p><b>${esc(l.full_name)}</b><br>${esc(c)} · Learner code ${l.code}</p>${rs.length?`<table><tr><th>Subject</th><th>Mark</th><th>Grade</th></tr>${rs.map(r=>`<tr><td>${esc(r.subject)}</td><td>${r.mark}%</td><td>${grade(r.mark)}</td></tr>`).join('')}</table><p>Average: <b>${Math.round(rs.reduce((a,r)=>a+r.mark,0)/rs.length)}%</b></p>`:'<p>No marks entered.</p>'}<p class="sig">Class teacher: ____________ &nbsp; Head teacher: ____________</p></div>`}).join('');
 const lg=document.querySelector('.brand img').src;document.querySelectorAll('.plogo').forEach(i=>i.src=lg);window.print()}
async function pTeachers(){const {data}=await sb.from('profiles').select('*').eq('role','teacher').order('created_at',{ascending:false});
 $('pane').innerHTML=data&&data.length?data.map(p=>`<div class="result-card"><b>${esc(p.full_name||'(no name)')}</b> · ${esc(p.email)} · <span class="badge ${p.status}">${p.status}</span><div class="row3"><div class="field"><label>Class</label><select id="c_${p.id}">${opts(CLASSES,p.class_name,'All classes')}</select></div><div class="field"><label>Subject</label><select id="s_${p.id}">${opts(SUBJECTS,p.subject,'All subjects')}</select></div></div><button class="btn btn-primary" onclick="setT('${p.id}','approved')">${p.status==='approved'?'Save':'Approve'}</button> <button class="btn btn-light" onclick="setT('${p.id}','suspended')">Suspend</button></div>`).join(''):'<div class="hint">No teacher accounts yet. Teachers use "Create a teacher account", then you approve them here.</div>'}
async function setT(id,status){const {error}=await sb.from('profiles').update({status,class_name:$('c_'+id).value||null,subject:$('s_'+id).value||null}).eq('id',id);toast(error?error.message:'Saved');pTeachers()}
function pPublish(){$('pane').innerHTML=`<div class="hint">Learners can only see results after you publish them.</div><div class="row3"><div class="field"><label>Term</label><select id="pt">${opts(TERMS)}</select></div><div class="field"><label>Class</label><select id="pc">${opts(CLASSES)}</select></div></div><button class="btn btn-primary full" onclick="pub(true)">Publish results</button><button class="btn btn-light full" onclick="pub(false)">Hide results again</button>`}
async function pub(v){const {error,count}=await sb.from('results').update({published:v},{count:'exact'}).eq('term',$('pt').value).eq('class_name',$('pc').value);toast(error?error.message:`${count} marks ${v?'published':'hidden'}`)}
function pLibrary(){$('pane').innerHTML=`<div class="field"><label>Title</label><input id="lt"></div><div class="row3"><div class="field"><label>Class</label><select id="lcl">${opts(CLASSES,'','All classes')}</select></div><div class="field"><label>Subject</label><select id="lsu">${opts(SUBJECTS,'','All subjects')}</select></div><div class="field"><label>File</label><input id="lf" type="file"></div></div><button class="btn btn-primary full" onclick="upload()">Upload to library</button><div id="lmine"></div>`;mine()}
async function upload(){const f=$('lf').files[0],t=$('lt').value.trim();if(!f||!t)return toast('Add a title and choose a file');
 const path=Date.now()+'_'+f.name.replace(/[^\w.\-]+/g,'_');const u=await sb.storage.from('library').upload(path,f);if(u.error)return toast(u.error.message);
 const {error}=await sb.from('library_items').insert({title:t,class_name:$('lcl').value||null,subject:$('lsu').value||null,file_path:path});
 toast(error?error.message:'Uploaded');if(!error){$('lt').value='';$('lf').value='';mine();loadLibrary()}}
async function mine(){await loadLibrary();$('lmine').innerHTML=LIB.length?`<table class="result-table"><tbody>${LIB.map(i=>`<tr><td>${esc(i.title)}</td><td><button class="btn btn-light" onclick="delItem('${i.id}','${esc(i.file_path)}')">Delete</button></td></tr>`).join('')}</tbody></table>`:''}
async function delItem(id,p){if(!confirm('Delete this item?'))return;await sb.storage.from('library').remove([p]);const {error}=await sb.from('library_items').delete().eq('id',id);toast(error?error.message:'Deleted');mine()}
async function loadLibrary(){if(!sb){$('libList').innerHTML='<p class="muted">The library will appear here once the school database is connected.</p>';return}
 const {data}=await sb.from('library_items').select('*').order('created_at',{ascending:false});LIB=data||[];renderLib()}
function renderLib(){const c=$('fc').value,s=$('fs').value,q=$('fq').value.toLowerCase();
 const I=LIB.filter(i=>(!c||!i.class_name||i.class_name===c)&&(!s||i.subject===s)&&(!q||i.title.toLowerCase().includes(q)));
 $('libList').innerHTML=I.length?I.map(i=>`<a class="lib-item" href="${sb.storage.from('library').getPublicUrl(i.file_path).data.publicUrl}" target="_blank" rel="noopener"><span class="lib-ic">📄</span><span><strong>${esc(i.title)}</strong><small>${esc(i.class_name||'All classes')} · ${esc(i.subject||'All subjects')}</small></span></a>`).join(''):'<p class="muted">No materials found yet.</p>'}
$('fc').innerHTML=opts(CLASSES,'','All classes');$('fs').innerHTML=opts(SUBJECTS,'','All subjects');loadLibrary();
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
