let sb=null, currentUser=null, clientsCache=[];
const $=id=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString('pt-MZ',{minimumFractionDigits:2,maximumFractionDigits:2})+' MT';
function toast(t){$('toast').textContent=t;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',3500)}
function message(id,t){$(id).textContent=t}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function show(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===id))}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>show(b.dataset.page)));
function showConfig(){ $('configScreen').classList.remove('hidden');$('authScreen').classList.add('hidden');$('app').classList.add('hidden');}
function showAuth(){ $('configScreen').classList.add('hidden');$('authScreen').classList.remove('hidden');$('app').classList.add('hidden');}
function showApp(){ $('configScreen').classList.add('hidden');$('authScreen').classList.add('hidden');$('app').classList.remove('hidden');}
async function connect(){
 const url=localStorage.getItem('bserp_url'),key=localStorage.getItem('bserp_key');
 if(!url||!key){showConfig();return}
 sb=window.supabase.createClient(url,key);
 const {data:{session},error}=await sb.auth.getSession();
 if(error){showAuth();message('authMsg',error.message);return}
 if(session){currentUser=session.user;await enterApp()}else showAuth();
}
$('configForm').addEventListener('submit',async e=>{e.preventDefault();const u=$('sbUrl').value.trim(),k=$('sbKey').value.trim();localStorage.setItem('bserp_url',u);localStorage.setItem('bserp_key',k);await connect()});
$('changeConfig').onclick=showConfig;
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();message('authMsg','A verificar...');const {data,error}=await sb.auth.signInWithPassword({email:$('loginEmail').value.trim(),password:$('loginPassword').value});if(error){message('authMsg',error.message);return}currentUser=data.user;await enterApp()});
$('logout').onclick=async()=>{await sb.auth.signOut();currentUser=null;showAuth()};
async function enterApp(){$('userLabel').textContent=currentUser.email;showApp();await refreshAll()}
async function load(table,order='created_at'){const {data,error}=await sb.from(table).select('*').order(order,{ascending:false}).limit(500);if(error)throw error;return data||[]}
async function refreshAll(){
 try{
  const [cs,ss,es]=await Promise.all([load('clients'),load('sales'),load('expenses')]);clientsCache=cs;
  $('totalClients').textContent=cs.length;
  const st=ss.reduce((a,x)=>a+Number(x.amount),0),et=es.reduce((a,x)=>a+Number(x.amount),0),net=st-et;
  $('totalSales').textContent=money(st);$('totalExpenses').textContent=money(et);$('netTotal').textContent=money(net);
  $('cashSales').textContent=money(st);$('cashExpenses').textContent=money(et);$('cashNet').textContent=money(net);
  $('clientsRows').innerHTML=cs.map(x=>`<tr><td>${escapeHtml(x.name)}</td><td>${escapeHtml(x.phone||'—')}</td><td>${escapeHtml(x.nuit||'—')}</td><td>${escapeHtml(x.email||'—')}</td></tr>`).join('');
  $('saleCustomer').innerHTML='<option value="">Cliente não seleccionado</option>'+cs.map(x=>`<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('');
  $('salesRows').innerHTML=ss.map(x=>`<tr><td>${new Date(x.created_at).toLocaleDateString('pt-MZ')}</td><td>${escapeHtml(x.description)}</td><td>${escapeHtml(x.customer_name||'—')}</td><td>${escapeHtml(x.payment_method)}</td><td>${money(x.amount)}</td></tr>`).join('');
  $('expensesRows').innerHTML=es.map(x=>`<tr><td>${new Date(x.created_at).toLocaleDateString('pt-MZ')}</td><td>${escapeHtml(x.description)}</td><td>${escapeHtml(x.category)}</td><td>${money(x.amount)}</td></tr>`).join('');
  const recent=[...ss.map(x=>({d:x.created_at,t:'Venda: '+x.description,v:money(x.amount)})),...es.map(x=>({d:x.created_at,t:'Despesa: '+x.description,v:money(x.amount)}))].sort((a,b)=>new Date(b.d)-new Date(a.d)).slice(0,8);
  $('recent').innerHTML=recent.length?recent.map(x=>`<p>${escapeHtml(x.t)} — <b>${x.v}</b> <span class="muted">${new Date(x.d).toLocaleString('pt-MZ')}</span></p>`).join(''):'Ainda não existem movimentos.';
 }catch(err){toast('Erro ao carregar dados: '+err.message)}
}
$('clientForm').addEventListener('submit',async e=>{e.preventDefault();const row={name:$('clientName').value.trim(),phone:$('clientPhone').value.trim()||null,nuit:$('clientNuit').value.trim()||null,email:$('clientEmail').value.trim()||null,address:$('clientAddress').value.trim()||null};const {error}=await sb.from('clients').insert(row);if(error){message('clientMsg',error.message);return}e.target.reset();message('clientMsg','Cliente guardado com sucesso.');await refreshAll()});
$('saleForm').addEventListener('submit',async e=>{e.preventDefault();const customerId=$('saleCustomer').value;const customer=clientsCache.find(x=>x.id===customerId);const row={description:$('saleDescription').value.trim(),customer_id:customerId||null,customer_name:customer?.name||null,quantity:Number($('saleQty').value),amount:Number($('saleAmount').value),payment_method:$('salePayment').value};const {error}=await sb.from('sales').insert(row);if(error){message('saleMsg',error.message);return}e.target.reset();$('saleQty').value=1;message('saleMsg','Venda guardada com sucesso.');await refreshAll()});
$('expenseForm').addEventListener('submit',async e=>{e.preventDefault();const row={description:$('expenseDescription').value.trim(),category:$('expenseCategory').value,amount:Number($('expenseAmount').value),payment_method:$('expensePayment').value};const {error}=await sb.from('expenses').insert(row);if(error){message('expenseMsg',error.message);return}e.target.reset();message('expenseMsg','Despesa guardada com sucesso.');await refreshAll()});
connect();