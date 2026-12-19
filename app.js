const $=id=>document.getElementById(id), money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}), today=()=>new Date().toISOString().slice(0,10), monthNow=()=>today().slice(0,7);
let db=JSON.parse(localStorage.getItem('mcf_data')||'{"transactions":[],"cards":[],"investments":[],"goals":[],"reserve":{"target":0,"saved":0}}');
db.investments ||= []; db.goals ||= []; db.reserve ||= {target:0,saved:0};
let chosenType='expense';
function save(){localStorage.setItem('mcf_data',JSON.stringify(db));render()}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function monthTx(m){return db.transactions.filter(t=>t.date.startsWith(m))}
function totals(items){return items.reduce((a,t)=>{a[t.type]+=Number(t.amount);return a},{income:0,expense:0})}
function render(){
 const m=$('monthFilter').value||monthNow(), ts=monthTx(m), total=totals(ts);
 $('monthLabel').textContent='Resumo de '+m.split('-').reverse().join('/');
 $('income').textContent=money(total.income);$('expense').textContent=money(total.expense);$('balance').textContent=money(total.income-total.expense);
 const listM=$('listMonth').value||monthNow(), type=$('typeFilter').value;
 $('transactionList').innerHTML=txHtml(db.transactions.filter(t=>t.date.startsWith(listM)&&(type==='all'||t.type===type)).sort((a,b)=>b.date.localeCompare(a.date)));
 renderCards();renderChart(ts);renderReport();renderInvestments();renderReserve();renderGoals();
}
function txHtml(arr){if(!arr.length)return '<div class="empty">Nenhuma movimentação cadastrada.</div>';return arr.map(t=>`<div class="tx"><div><b>${esc(t.description)}</b><small>${esc(t.category)} · ${t.date.split('-').reverse().join('/')}${t.parts>1?' · '+t.parts+'x':''}</small></div><span class="value ${t.type==='income'?'green':'red'}">${t.type==='income'?'+':'−'} ${money(t.amount)}</span></div>`).join('')}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderChart(items){
 let groups={};items.filter(t=>t.type==='expense').forEach(t=>groups[t.category]=(groups[t.category]||0)+Number(t.amount));
 let entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]),canvas=$('chart'),ctx=canvas.getContext('2d'),w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=220*devicePixelRatio;ctx.clearRect(0,0,w,h);
 let colors=['#176344','#65a887','#e2a84b','#6287b5','#bc7777','#8a78ad','#75a6a3','#b3a36d'];let sum=entries.reduce((a,x)=>a+x[1],0),cx=w/2,cy=h/2,r=Math.min(w,h)*.34,start=-Math.PI/2;
 if(!sum){ctx.fillStyle='#849188';ctx.font=`${14*devicePixelRatio}px sans-serif`;ctx.textAlign='center';ctx.fillText('Sem despesas neste mês',cx,cy);$('legend').innerHTML='';return}
 entries.forEach(([name,val],i)=>{let end=start+val/sum*Math.PI*2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,start,end);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();start=end});
 ctx.beginPath();ctx.arc(cx,cy,r*.58,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.fillStyle='#17231f';ctx.textAlign='center';ctx.font=`bold ${15*devicePixelRatio}px sans-serif`;ctx.fillText(money(sum),cx,cy+5*devicePixelRatio);
 $('legend').innerHTML=entries.map(([n,v],i)=>`<span style="--c:${colors[i%colors.length]}">${esc(n)} ${money(v)}</span>`).join('');
}
function renderCards(){
 $('cardList').innerHTML=db.cards.length?db.cards.map(c=>{let used=db.transactions.filter(t=>t.cardId===c.id&&t.type==='expense').reduce((a,t)=>a+Number(t.amount),0);return `<div class="card"><button onclick="removeCard('${c.id}')">Excluir</button><strong>${esc(c.name)}</strong><small>Limite: ${money(c.limit)} · Utilizado: ${money(used)}</small><small>Disponível: ${money(Math.max(0,c.limit-used))} · Fecha dia ${c.closing} · Vence dia ${c.due}</small></div>`}).join(''):'<div class="empty">Cadastre um cartão para acompanhar seus gastos.</div>';
 let parts=db.transactions.filter(t=>t.parts>1);$('installments').innerHTML=parts.length?parts.map(t=>`<div class="tx"><div><b>${esc(t.description)}</b><small>${t.parts} parcelas · ${esc(t.cardName||'Sem cartão')}</small></div><span class="value">${money(t.amount/t.parts)}/mês</span></div>`).join(''):'<div class="empty">Nenhuma compra parcelada cadastrada.</div>';
 $('txCard').innerHTML=db.cards.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
}
function renderReport(){let m=$('reportMonth').value||monthNow(),s=totals(monthTx(m));$('reportSummary').innerHTML=`<div class="reportrow"><span>Receitas</span><b class="green">${money(s.income)}</b></div><div class="reportrow"><span>Despesas</span><b class="red">${money(s.expense)}</b></div><div class="reportrow"><span>Resultado</span><b>${money(s.income-s.expense)}</b></div>`}
function renderInvestments(){
 const list=db.investments||[];$('investmentList').innerHTML=list.length?list.map((v,i)=>`<div class="tx"><div><b>${esc(v.name)}</b><small>${esc(v.institution||'Instituição não informada')} · Aplicado ${money(v.amount)}</small></div><span class="value">${money(v.current)}<br><button class="mini-delete" onclick="deleteInvestment(${i})">Excluir</button></span></div>`).join(''):'<div class="empty">Nenhum investimento cadastrado.</div>';
 $('investmentTotal').textContent=money(list.reduce((a,v)=>a+Number(v.current),0));
}
function renderReserve(){let target=Number(db.reserve.target||0),saved=Number(db.reserve.saved||0),pct=target?Math.min(100,saved/target*100):0;$('reserveTarget').value=target||'';$('reserveSaved').value=saved||'';$('reserveProgress').style.width=pct+'%';$('reservePercent').textContent=pct.toFixed(1).replace('.',',')+'% concluído';$('reserveRemaining').textContent='Faltam '+money(Math.max(0,target-saved));}
function renderGoals(){let list=db.goals||[];$('goalList').innerHTML=list.length?list.map((g,i)=>{let pct=Math.min(100,Number(g.target)?Number(g.saved)/Number(g.target)*100:0);return `<div class="panel goal"><div class="goal-top"><h3>${esc(g.name)}</h3><button class="mini-delete" onclick="deleteGoal(${i})">Excluir</button></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-caption"><b>${money(g.saved)} de ${money(g.target)}</b><span>${pct.toFixed(0)}%</span></div><small class="muted">${g.date?'Prazo: '+g.date.split('-').reverse().join('/'):'Sem prazo definido'}</small><form class="goal-update" onsubmit="updateGoal(event,${i})"><input aria-label="Novo valor guardado" type="number" min="0" step=".01" placeholder="Atualizar valor guardado" required><button class="secondary">Atualizar</button></form></div>`}).join(''):'<div class="empty">Você ainda não cadastrou objetivos.</div>';}
window.deleteInvestment=i=>{if(confirm('Excluir este investimento?')){db.investments.splice(i,1);save()}};
window.deleteGoal=i=>{if(confirm('Excluir este objetivo?')){db.goals.splice(i,1);save()}};
window.updateGoal=(e,i)=>{e.preventDefault();db.goals[i].saved=Number(e.target.querySelector('input').value);save();toast('Objetivo atualizado!')};
$('investmentForm').onsubmit=e=>{e.preventDefault();db.investments.push({name:$('investmentName').value,institution:$('investmentInstitution').value,amount:Number($('investmentAmount').value),current:Number($('investmentCurrent').value)});save();e.target.reset();toast('Investimento cadastrado!')};
$('saveReserve').onclick=()=>{db.reserve={target:Number($('reserveTarget').value),saved:Number($('reserveSaved').value)};save();toast('Reserva atualizada!')};
$('goalForm').onsubmit=e=>{e.preventDefault();db.goals.push({name:$('goalName').value,target:Number($('goalTarget').value),saved:Number($('goalSaved').value),date:$('goalDate').value});save();e.target.reset();toast('Objetivo cadastrado!')};
function openTx(){ $('date').value=today();$('txDialog').showModal()}
$('newBtn').onclick=openTx;$('fab').onclick=openTx;
function goTab(id){document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));let tab=document.querySelector('.tab[data-tab="'+id+'"]');if(tab)tab.classList.add('active');$(id).classList.add('active');$('fab').hidden=id!=='finance';if(id==='finance')renderChart(monthTx($('monthFilter').value||monthNow()));}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>goTab(b.dataset.tab));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goTab(b.dataset.go));
document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{chosenType=b.dataset.type;$('txType').value=chosenType;document.querySelectorAll('[data-type]').forEach(x=>x.classList.toggle('selected',x===b))});
$('payment').onchange=()=>{$('creditFields').hidden=$('payment').value!=='Crédito'};
$('txForm').onsubmit=e=>{e.preventDefault();let card=db.cards.find(c=>c.id===$('txCard').value),parts=$('payment').value==='Crédito'?Math.max(1,Number($('parts').value)):1;if($('payment').value==='Crédito'&&!card){toast('Cadastre um cartão antes de lançar uma compra no crédito.');return}
 let t={id:crypto.randomUUID(),type:chosenType,description:$('description').value,amount:Number($('amount').value),category:$('category').value,date:$('date').value,payment:$('payment').value,parts,cardId:card?.id||null,cardName:card?.name||''};
 db.transactions.push(t);
 // Parcelas são registradas como uma compra única; relatório considera o valor total da compra.
 save();$('txDialog').close();$('txForm').reset();$('payment').value='Pix';$('creditFields').hidden=true;toast('Lançamento salvo!')};
$('addCard').onclick=()=>$('cardDialog').showModal();
$('cardForm').onsubmit=e=>{e.preventDefault();db.cards.push({id:crypto.randomUUID(),name:$('cardName').value,limit:Number($('cardLimit').value),closing:Number($('closingDay').value),due:Number($('dueDay').value)});save();$('cardDialog').close();$('cardForm').reset();toast('Cartão cadastrado!')};
window.removeCard=id=>{if(db.transactions.some(t=>t.cardId===id)){toast('Não é possível excluir: há lançamentos neste cartão.');return}if(confirm('Excluir este cartão?')){db.cards=db.cards.filter(c=>c.id!==id);save()}};
$('monthFilter').value=$('listMonth').value=$('reportMonth').value=monthNow();$('fab').hidden=true;['monthFilter','listMonth','typeFilter','reportMonth'].forEach(id=>$(id).onchange=render);
$('pdfBtn').onclick=()=>{let m=$('reportMonth').value||monthNow(),items=monthTx(m),s=totals(items),rows=items.map(t=>`<tr><td>${esc(t.date)}</td><td>${esc(t.description)}</td><td>${esc(t.category)}</td><td>${t.type==='income'?'Receita':'Despesa'}</td><td>${money(t.amount)}</td></tr>`).join('');let win=window.open('','_blank');if(!win){toast('Permita pop-ups para gerar o PDF.');return}win.document.write(`<html><head><title>Relatório financeiro</title><style>body{font:14px Arial;padding:25px}h1{color:#174d3c}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}.sum{margin:8px 0}</style></head><body><h1>Meu Controle Financeiro</h1><h2>Relatório de ${m}</h2><p class="sum">Receitas: ${money(s.income)} | Despesas: ${money(s.expense)} | Saldo: ${money(s.income-s.expense)}</p><table><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th>Valor</th></tr>${rows}</table><p>Gerado em ${today()}</p><script>window.onload=()=>window.print()<\/script></body></html>`);win.document.close()};
$('backupBtn').onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='backup-meu-controle-financeiro.json';a.click();URL.revokeObjectURL(a.href)};
$('restoreFile').onchange=async e=>{try{let x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.transactions)||!Array.isArray(x.cards))throw Error();x.investments ||= [];x.goals ||= [];x.reserve ||= {target:0,saved:0};if(confirm('Substituir os dados atuais pelo backup?')){db=x;save();toast('Backup restaurado!')}}catch{toast('Arquivo de backup inválido.')}e.target.value=''};
let deferred;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(deferred){deferred.prompt();deferred=null}};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
