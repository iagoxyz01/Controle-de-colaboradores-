(function(){
'use strict';
const KEY='gestor_ldmt_demo_v1', HIST='gestor_ldmt_hist_v1';
const units=['Aracaju','Itabaiana'];
const teamNames=['Linha Viva Leste','Linha Viva Oeste','Poda','Apoio'];
const cities=['Aracaju','Itabaiana','Lagarto','Nossa Senhora da Glória','Nossa Senhora das Dores','Propriá'];
const configs=[
{u:'Aracaju',t:'Linha Viva Leste',c:'Aracaju',n:26,r:'ELETR LINHA VIVA'},
{u:'Aracaju',t:'Poda',c:'Aracaju',n:9,r:'Eletr I'},
{u:'Aracaju',t:'Apoio',c:'Aracaju',n:4,r:'ASSIST ADMIN II'},
{u:'Itabaiana',t:'Linha Viva Oeste',c:'Itabaiana',n:14,r:'ELETR LINHA VIVA'},
{u:'Itabaiana',t:'Poda',c:'Itabaiana',n:8,r:'Eletr I'},
{u:'Itabaiana',t:'Poda',c:'Lagarto',n:4,r:'Eletr I'},
{u:'Itabaiana',t:'Poda',c:'Nossa Senhora da Glória',n:2,r:'Eletr I'},
{u:'Itabaiana',t:'Poda',c:'Nossa Senhora das Dores',n:4,r:'Eletr I'},
{u:'Itabaiana',t:'Poda',c:'Propriá',n:2,r:'Eletr I'},
{u:'Itabaiana',t:'Apoio',c:'Itabaiana',n:2,r:'Supervisor'}
];
function seed(){const out=[];for(const cfg of configs){for(let j=0;j<cfg.n;j++){const i=out.length+1;out.push({nome:'Colaborador '+String(i).padStart(3,'0'),matricula:'9'+String(i).padStart(6,'0'),unidade:cfg.u,equipe:cfg.t,localidade:cfg.c,cargo:cfg.r,sigla:'DEMO'+i,email_empresa:'',funcao:'',status:'Ativo',zona:'',admissao:'',data_funcao:'',supervisor:'',observacoes:'',cpf:'',nascimento:'',telefone:'',email_pessoal:''});}}return out;}
function read(key,fallback){try{const val=JSON.parse(localStorage.getItem(key));return Array.isArray(val)?val:fallback;}catch(e){return fallback;}}
let people=read(KEY,seed()),hist=read(HIST,[]),page='painel',view='table',editId=null,formValues=null,importRows=[];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const count=(arr,key,val)=>arr.filter(x=>x[key]===val).length;
const opts=(arr,sel)=>arr.map(v=>'<option'+(v===sel?' selected':'')+'>'+esc(v)+'</option>').join('');
function toast(s){const t=$('#toast');t.textContent=s;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',3500);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(people));localStorage.setItem(HIST,JSON.stringify(hist));return true}catch(e){toast('Não foi possível salvar no navegador.');return false;}}
function log(op,person,field,prev,next){hist.unshift({date:new Date().toLocaleString('pt-BR'),user:'Usuário local',person:person.nome,mat:person.matricula,op,field,prev:String(prev||'—'),next:String(next||'—')});}
function changePage(p){page=p;$$('.page').forEach(el=>el.classList.toggle('active',el.id===p));$$('#menu button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));$('#crumb').textContent=p[0].toUpperCase()+p.slice(1);render();}
function render(){if(page==='painel')renderPanel();if(page==='colaboradores')renderPeople();if(page==='equipes')renderTeams();if(page==='historico')renderHistory();}
function goFiltered(k,v){changePage('colaboradores');clearFilters();if(k==='status')$('#f-status').value=v;else if(k==='unidade')$('#f-unit').value=v;else if(k==='equipe')$('#f-team').value=v;else if(k==='localidade')$('#f-city').value=v;else if(k==='cargo')$('#f-role').value=v;renderPeople();}
function bar(k,v,total,label){const n=count(people,k,v),pct=total?Math.round(n*100/total):0;return '<button class="bar-row" data-filter-key="'+esc(k)+'" data-filter-val="'+esc(v)+'"><span class="name">'+esc(label||v)+'</span><span class="track"><span class="fill" style="display:block;width:'+pct+'%"></span></span><strong>'+n+' · '+pct+'%</strong></button>';}
function renderPanel(){const total=people.length,active=count(people,'status','Ativo'),inact=total-active;
$('#metrics').innerHTML=[['Total de colaboradores',total,'2 unidades operacionais',''],['Ativos',active,'Colaboradores ativos','Ativo'],['Inativos',inact,'Cadastros inativos','Inativo'],['Equipes operacionais',teamNames.length,'6 municípios atendidos','']].map(([title,num,sub,st])=>'<button class="metric" '+(st?'data-status="'+st+'"':'data-page-short="colaboradores"')+'><small>'+title+'</small><b>'+num+'</b><span>'+sub+'</span></button>').join('');
$('#units').innerHTML=units.map(v=>bar('unidade',v,total)).join('');
$('#teams').innerHTML=teamNames.map(v=>bar('equipe',v,total)).join('');
const list=[...new Set(people.map(p=>p.cargo).filter(Boolean))].sort((a,b)=>count(people,'cargo',b)-count(people,'cargo',a));
$('#roles').innerHTML=list.map(v=>bar('cargo',v,total)).join('')||'<p>Sem cargos cadastrados.</p>';
$('#matrix').innerHTML='<table><thead><tr><th>Equipe</th>'+cities.map(c=>'<th>'+esc(c)+'</th>').join('')+'<th>Total</th></tr></thead><tbody>'+teamNames.map(t=>'<tr><td>'+esc(t)+'</td>'+cities.map(c=>{const n=people.filter(p=>p.equipe===t&&p.localidade===c).length;return '<td>'+(n?'<button class="link" data-matrix-team="'+esc(t)+'" data-matrix-city="'+esc(c)+'">'+n+'</button>':'—')+'</td>'}).join('')+'<td>'+count(people,'equipe',t)+'</td></tr>').join('')+'</tbody></table>';
}
function fillFilters(){const map={'f-unit':units,'f-team':teamNames,'f-city':cities,'f-role':[...new Set(people.map(p=>p.cargo).filter(Boolean))].sort()};for(const id in map){const el=$('#'+id),old=el.value,first=el.options[0].outerHTML;el.innerHTML=first+opts(map[id]);el.value=old;}}
function clearFilters(){$('#search').value='';['f-unit','f-team','f-city','f-status','f-role'].forEach(id=>$('#'+id).value='');}
function filtered(){const filters={unidade:$('#f-unit').value,equipe:$('#f-team').value,localidade:$('#f-city').value,status:$('#f-status').value,cargo:$('#f-role').value};const terms=$('#search').value.split(';').map(norm).filter(Boolean);return people.filter(p=>Object.entries(filters).every(([k,v])=>!v||p[k]===v)&&(!terms.length||terms.some(term=>['nome','matricula','sigla','cargo','equipe','unidade','localidade'].some(k=>norm(p[k]).includes(term)))));}
function personActions(p){return '<button class="btn small secondary" data-open="'+esc(p.matricula)+'">Ver ficha</button><button class="btn small secondary" data-edit="'+esc(p.matricula)+'">Editar</button>';}
function renderPeople(){fillFilters();const list=filtered(),nact=count(list,'status','Ativo');
$('#results-title').textContent=list.length+' colaborador(es) encontrado(s)';$('#results-sub').textContent=nact+' ativos · '+(list.length-nact)+' inativos';
$('#view-table').style.background=view==='table'?'#ddebfa':'#fff';$('#view-cards').style.background=view==='cards'?'#ddebfa':'#fff';
const r=$('#people-results');if(!list.length){r.innerHTML='<div class="empty">Nenhum colaborador encontrado. Ajuste os filtros ou cadastre uma pessoa.</div>';return;}
const sorted=[...list].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));if(view==='cards'){r.innerHTML='<div class="person-grid">'+sorted.map(p=>'<article class="person-card"><h3>'+esc(p.nome)+'</h3><p>Matrícula '+esc(p.matricula)+'</p><span class="badge '+(p.status==='Inativo'?'off':'')+'">'+esc(p.status)+'</span><p>'+esc(p.cargo||'Cargo não informado')+'</p><p>'+esc(p.unidade)+' · '+esc(p.equipe)+'</p><p>'+esc(p.localidade)+'</p><div class="card-actions">'+personActions(p)+'</div></article>').join('')+'</div>';return;}
r.innerHTML='<div class="panel table-scroll"><table><thead><tr><th>Colaborador</th><th>Matrícula</th><th>Cargo</th><th>Unidade</th><th>Equipe</th><th>Localidade</th><th>Situação</th><th>Ações</th></tr></thead><tbody>'+sorted.map(p=>'<tr><td><button class="link" data-open="'+esc(p.matricula)+'">'+esc(p.nome)+'</button></td><td>'+esc(p.matricula)+'</td><td>'+esc(p.cargo)+'</td><td>'+esc(p.unidade)+'</td><td>'+esc(p.equipe)+'</td><td>'+esc(p.localidade)+'</td><td>'+esc(p.status)+'</td><td>'+personActions(p)+'</td></tr>').join('')+'</tbody></table></div>';
}
function renderTeams(){$('#team-cards').innerHTML=teamNames.map(t=>'<article class="team-card"><h3>'+esc(t)+'</h3><b>'+count(people,'equipe',t)+'</b><p>colaboradores cadastrados</p><button class="btn secondary" data-filter-key="equipe" data-filter-val="'+esc(t)+'">Ver integrantes</button></article>').join('');}
function renderHistory(){$('#history').innerHTML=!hist.length?'<div class="empty">Nenhuma alteração registrada neste navegador.</div>':'<div class="panel table-scroll"><table><thead><tr><th>Data</th><th>Usuário</th><th>Colaborador</th><th>Operação</th><th>Campo</th><th>Anterior</th><th>Novo</th></tr></thead><tbody>'+hist.map(h=>'<tr>'+[h.date,h.user,h.person+' ('+h.mat+')',h.op,h.field,h.prev,h.next].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
const fields=[['nome','Nome completo *'],['matricula','Matrícula *'],['email_empresa','E-mail empresarial'],['sigla','Sigla'],['unidade','Unidade *','unit'],['equipe','Equipe *','team'],['localidade','Localidade *','city'],['cargo','Cargo'],['funcao','Função'],['admissao','Data de admissão'],['data_funcao','Data da função atual'],['zona','Zona/seção'],['status','Situação cadastral','status'],['supervisor','Supervisor responsável'],['observacoes','Observações'],['cpf','CPF (restrito)'],['nascimento','Data de nascimento (restrito)'],['telefone','Telefone (restrito)'],['email_pessoal','E-mail pessoal (restrito)']];
function openModal(html){$('#modal-root').innerHTML='<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">'+html+'</div></div>';}
function closeModal(){$('#modal-root').innerHTML='';editId=null;formValues=null;}
function form(mode,mat){editId=mode==='edit'?mat:null;const p=editId?people.find(x=>x.matricula===mat):null;if(mode==='edit'&&!p)return;const val=p||{status:'Ativo',unidade:'Aracaju',equipe:'Linha Viva Leste',localidade:'Aracaju'};
let html='<div class="modal-head"><h2>'+(p?'Editar colaborador':'Novo colaborador')+'</h2><button class="close" data-close aria-label="Fechar">×</button></div><div class="form-grid">';
for(const [k,label,kind] of fields){const v=val[k]||'',arr=kind==='unit'?units:kind==='team'?teamNames:kind==='city'?cities:kind==='status'?['Ativo','Inativo']:null;html+='<label>'+esc(label)+(arr?'<select name="'+k+'">'+opts(arr,v)+'</select>':'<input name="'+k+'" value="'+esc(v)+'" '+(k==='matricula'&&p?'readonly':'')+' autocomplete="off">')+'</label>';}
html+='</div><div class="modal-foot"><button class="btn secondary" data-close>Cancelar</button><button class="btn primary" id="review">Revisar cadastro</button></div>';openModal(html);}
function review(){const vals={};$$('.modal [name]').forEach(el=>vals[el.name]=el.value.trim());if(!vals.nome||!vals.matricula||!vals.unidade||!vals.equipe||!vals.localidade){toast('Preencha todos os campos obrigatórios.');return;}if(!editId&&people.some(p=>p.matricula===vals.matricula)){toast('Esta matrícula já está cadastrada.');return;}if(!/^[0-9]+$/.test(vals.matricula)){toast('A matrícula deve conter números.');return;}
formValues=vals;const old=people.find(p=>p.matricula===editId)||{};const changes=fields.filter(([k])=>String(old[k]||'')!==String(vals[k]||''));if(!changes.length){toast('Nenhuma alteração para revisar.');return;}
const table='<div class="table-scroll review"><table><thead><tr><th>Campo</th><th>Atual</th><th>Novo</th></tr></thead><tbody>'+changes.map(([k,label])=>'<tr><td>'+esc(label)+'</td><td>'+esc(['cpf','nascimento','telefone','email_pessoal'].includes(k)?'[restrito]':old[k]||'—')+'</td><td>'+esc(['cpf','nascimento','telefone','email_pessoal'].includes(k)?'[restrito]':vals[k]||'—')+'</td></tr>').join('')+'</tbody></table></div>';
openModal('<div class="modal-head"><h2>Revisar '+(editId?'alterações':'cadastro')+'</h2><button class="close" data-close>×</button></div><p>Confira os campos antes de gravar no navegador.</p>'+table+'<div class="modal-foot"><button class="btn secondary" id="back-form">Voltar</button><button class="btn primary" id="commit">Confirmar e gravar</button></div>');}
function commit(){if(!formValues)return;const v=formValues;const before=JSON.parse(JSON.stringify(people));const prevHist=JSON.parse(JSON.stringify(hist));if(editId){const old=people.find(p=>p.matricula===editId);if(!old)return;for(const [k] of fields){if(String(old[k]||'')!==String(v[k]||''))log('Edição',old,k,['cpf','nascimento','telefone','email_pessoal'].includes(k)?'[restrito]':old[k],['cpf','nascimento','telefone','email_pessoal'].includes(k)?'[restrito]':v[k]);}Object.assign(old,v);}else{people.push(v);log('Cadastro',v,'Cadastro','—','Criado');}if(!save()){people=before;hist=prevHist;return;}closeModal();render();toast('Cadastro salvo neste navegador.');}
function detail(mat){const p=people.find(x=>x.matricula===mat);if(!p)return;editId=mat;const rows=fields.map(([k,label])=>'<tr><td>'+esc(label.replace(' *',''))+'</td><td>'+esc(['cpf','nascimento','telefone','email_pessoal'].includes(k)?'[não exibido na versão estática]':p[k]||'—')+'</td></tr>').join('');openModal('<div class="modal-head"><h2>Ficha do colaborador</h2><button class="close" data-close>×</button></div><h3>'+esc(p.nome)+'</h3><p>Matrícula '+esc(p.matricula)+' · '+esc(p.status)+'</p><div class="table-scroll review"><table>'+rows+'</table></div><div class="modal-foot"><button class="btn danger" data-delete="'+esc(mat)+'">Excluir</button><button class="btn secondary" data-toggle="'+esc(mat)+'">'+(p.status==='Ativo'?'Inativar':'Reativar')+'</button><button class="btn primary" data-edit="'+esc(mat)+'">Editar / transferir</button></div>');}
function remove(mat){const p=people.find(x=>x.matricula===mat);if(!p)return;if(!confirm('Excluir o cadastro de '+p.nome+'? Esta ação não pode ser desfeita neste navegador.'))return;const before=people.slice(),oldHist=hist.slice();people=people.filter(x=>x.matricula!==mat);log('Exclusão',p,'Cadastro','Existente','Excluído');if(!save()){people=before;hist=oldHist;return;}closeModal();render();toast('Cadastro excluído localmente.');}
function toggle(mat){const p=people.find(x=>x.matricula===mat);if(!p)return;const old=p.status;p.status=old==='Ativo'?'Inativo':'Ativo';log('Situação',p,'status',old,p.status);if(!save()){p.status=old;hist.shift();return;}closeModal();render();toast('Situação alterada.');}
function csvLine(values,sep=';'){return values.map(v=>{const s=String(v||'');return '"'+s.replace(/"/g,'""')+'"';}).join(sep);}
function exportCSV(){const rows=page==='colaboradores'?filtered():people;const cols=['nome','matricula','sigla','unidade','equipe','localidade','cargo','funcao','status','email_empresa','admissao','data_funcao','zona','supervisor','observacoes'];const body='\ufeff'+[csvLine(cols),...rows.map(p=>csvLine(cols.map(k=>p[k])))].join('\r\n');const blob=new Blob([body],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='gestor_colaboradores_'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(rows.length+' colaboradores exportados.');}
function parseCSV(text){const first=text.replace(/^\ufeff/,'').split(/\r?\n/)[0]||'';const sep=(first.match(/;/g)||[]).length>=(first.match(/,/g)||[]).length?';':',';const rows=[],row=[];let field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(c===sep&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row.splice(0));else row.length=0;field='';}else field+=c;}row.push(field);if(row.some(x=>x.trim()))rows.push(row);return rows;}
const aliases={nome:['nome','nome completo'],matricula:['matricula','matricula funcionario'],sigla:['sigla'],unidade:['unidade'],equipe:['equipe'],localidade:['localidade','municipio'],cargo:['cargo'],email_empresa:['email empresa','email empresarial','email_empresa'],status:['situacao','status','situacao cadastral']};
function previewImport(text){const rows=parseCSV(text),header=(rows.shift()||[]).map(norm);const positions={};for(const key in aliases)positions[key]=header.findIndex(h=>aliases[key].includes(h));if(positions.nome<0||positions.matricula<0){$('#import-preview').innerHTML='<div class="alert">Não encontrei as colunas Nome e Matrícula. Verifique o cabeçalho do CSV.</div>';return;}
importRows=rows.map(row=>{const obj={};for(const k in positions)obj[k]=positions[k]>=0?(row[positions[k]]||'').trim():'';obj.status=obj.status||'Ativo';obj.unidade=obj.unidade||'Aracaju';obj.equipe=obj.equipe||'Linha Viva Leste';obj.localidade=obj.localidade||obj.unidade;return obj;}).filter(p=>p.nome&&/^[0-9]+$/.test(p.matricula));
const existing=new Set(people.map(x=>x.matricula));const seen=new Set();const valid=importRows.filter(p=>{if(existing.has(p.matricula)||seen.has(p.matricula))return false;seen.add(p.matricula);return true;});importRows=valid;
$('#import-preview').innerHTML='<div class="alert">'+valid.length+' registros novos elegíveis para importação. Nenhum cadastro existente será sobrescrito.</div><div class="table-scroll"><table><thead><tr><th>Nome</th><th>Matrícula</th><th>Unidade</th><th>Equipe</th></tr></thead><tbody>'+valid.slice(0,10).map(p=>'<tr><td>'+esc(p.nome)+'</td><td>'+esc(p.matricula)+'</td><td>'+esc(p.unidade)+'</td><td>'+esc(p.equipe)+'</td></tr>').join('')+'</tbody></table></div><button id="confirm-import" class="btn primary" '+(!valid.length?'disabled':'')+'>Confirmar importação de '+valid.length+' registros</button>';}
function commitImport(){const old=people.slice(),oldHist=hist.slice();for(const p of importRows){people.push(p);log('Importação',p,'Cadastro','—','Importado');}if(!save()){people=old;hist=oldHist;return;}const n=importRows.length;importRows=[];$('#csv-file').value='';$('#import-preview').innerHTML='';toast(n+' colaboradores importados.');}
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;
if(el.dataset.page){changePage(el.dataset.page);return;}
if(el.dataset.pageShort){changePage(el.dataset.pageShort);return;}
if(el.dataset.status){goFiltered('status',el.dataset.status);return;}
if(el.dataset.filterKey){goFiltered(el.dataset.filterKey,el.dataset.filterVal);return;}
if(el.dataset.matrixTeam){changePage('colaboradores');clearFilters();$('#f-team').value=el.dataset.matrixTeam;$('#f-city').value=el.dataset.matrixCity;renderPeople();return;}
if(el.hasAttribute('data-new')){form('new');return;}
if(el.hasAttribute('data-export')){exportCSV();return;}
if(el.hasAttribute('data-open')){detail(el.dataset.open);return;}
if(el.hasAttribute('data-edit')){form('edit',el.dataset.edit);return;}
if(el.hasAttribute('data-delete')){remove(el.dataset.delete);return;}
if(el.hasAttribute('data-toggle')){toggle(el.dataset.toggle);return;}
if(el.hasAttribute('data-close')){closeModal();return;}
if(el.id==='review'){review();return;}
if(el.id==='back-form'){const v=formValues;if(editId)form('edit',editId);else form('new');if(v)$$('.modal [name]').forEach(inp=>{if(v[inp.name]!=null)inp.value=v[inp.name];});return;}
if(el.id==='commit'){commit();return;}
if(el.id==='confirm-import'){commitImport();return;}
if(el.id==='clear'){clearFilters();renderPeople();return;}
if(el.id==='view-table'||el.id==='view-cards'){view=el.id==='view-table'?'table':'cards';renderPeople();return;}
});
$$('#menu button').forEach(btn=>btn.addEventListener('click',()=>changePage(btn.dataset.page)));
$('#search').addEventListener('input',renderPeople);
['f-unit','f-team','f-city','f-status','f-role'].forEach(id=>$('#'+id).addEventListener('change',renderPeople));
$('#csv-file').addEventListener('change',async function(){if(this.files[0])previewImport(await this.files[0].text());});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal-root').innerHTML)closeModal();});
render();
})();