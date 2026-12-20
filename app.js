(()=>{
'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.info}</svg>`;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(n,d=0)=>n==null?'ND':n==='< 10'?'&lt; 10':n.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d});
const cash=n=>n==null?'ND':'$'+fmt(n),mill=v=>v==null?'ND':'$'+fmt(v/1e6,Math.abs(v)<1e8?1:0)+' M';
const total=a=>a.some(x=>x==null)?null:a.reduce((p,k)=>p+k,0);
const pct=(v,b)=>v==null||!b?'ND':(v>b?'+':'')+fmt(100*(v/b-1),1)+' %';
const label=(v,b)=>!b||v==null?'<span>Sin base comparable</span>':`<b class="${v>=b?'up':'down'}">${icon(v>=b?'trending-up':'trending-down')} ${pct(v,b)}</b><span>vs. 2025</span>`;
const nav=[
 ['Red asistencial','resumen','layout-dashboard','Resumen ejecutivo'],['','red','hospital','Red de atención'],['','ficha','scan-heart','Ficha RIPS y CIE-10'],['','rips','activity','Demanda y series'],['','oferta','heart-pulse','Oferta y capacidad'],
 ['Gestión económica','bi','chart-no-axes-combined','BI financiero'],['','finanzas','wallet','Registros financieros'],['','costos','coins','Costos hospitalarios'],['','energia','sun','Energía · El Caguán'],
 ['Servicios 2027','piloto','stethoscope','Piloto CAIMI'],['','portafolio','layers','Consultas externas'],['','nota','clipboard-list','Nota técnica · EPS'],['','simulador','calculator','Prefactibilidad'],['','ruta','route','Hoja de ruta'],
 ['Consultoría','contrato','clipboard-check','Contrato y alcance'],['','fuentes','list-checks','Áreas y fuentes'],['','metodo','book-open','Método e Índigo'],['','entregables','folder-open','Entregables']
];
const months=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const sites=DATA.sites,all=7,caimi=6, years=[2026,2025,2024];
const intervals=[[1,9,'Ene – sep 2026'],[7,9,'Jul – sep 2026'],[1,6,'Ene – jun 2026']];
const ui={site:all,interval:0,metric:0,page:'resumen',year:2026,offer:0,fin:0,op:0,cal:2026,mode:0,skip:new Set(),assumptions:[{},{},{},{}]};
const names=sites.map(s=>s.name).concat('Siete sedes'),metrics=['Consultas','Procedimientos','Hospitalizaciones','Urgencias','Facturas CEO','Valor CEO','Controles ESE','Mano de obra','Gastos generales','Consumos','Activos fijos','Dispensación','Costos operativos'];
const list=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const loc=s=>s===all?list(0,6):[s], name=(s=ui.site)=>names[s];
function value(s,year,m,k){return total(loc(s).map(j=>DATA.monthly[`${j}-${year}-${m}`]?.[k]))}
function series(k,s=ui.site,y=2026,a=intervals[ui.interval][0],b=intervals[ui.interval][1]){return list(a,b).map(m=>value(s,y,m,k))}
function sum(k,s=ui.site,y=2026,a,b){return total(series(k,s,y,a,b))}
function period(j,y=2026){let [a,b]=intervals[ui.interval];return DATA.periods[`${j}-${y}-${a}-${b}`]}
function choose(id,label,opts,val,ic=''){
 return `<div class="select">${ic?icon(ic):''}<select id="${id}" aria-label="${label}">${opts.map((s,i)=>`<option value="${i}" ${i===val?'selected':''}>${esc(s)}</option>`).join('')}</select>${icon('chevron-down')}</div>`
}
const sf=()=>choose('site','Sede',names,ui.site,'map-pin'),tf=()=>choose('interval','Período comparable',intervals.map(a=>a[2]),ui.interval,'calendar-days');
const top=(h,t,filters='')=>`<div class="heading"><div><h1>${h}</h1><p>${t}</p></div>${filters?`<div class="filters">${filters}</div>`:''}</div>`;
const link=(to,text)=>`<a class="link" href="#${to}">${text}${icon('arrow-right')}</a>`;
const line=(h,t='',right='')=>`<div class="line"><div><h2>${h}</h2>${t?`<p>${t}</p>`:''}</div>${right}</div>`;
const box=(h,t,inner,action='',cls='')=>`<section class="box ${cls}">${line(h,t,action)}${inner}</section>`;
const note=(h,t,kind='')=>`<div class="note ${kind}">${icon(kind?'circle-alert':'info')}<div><strong>${h}</strong>${t}</div></div>`;
const fine=t=>`<p class="fine">${t}</p>`,tag=(t,color='')=>`<span class="tag ${color}">${t}</span>`;
const mini=arr=>`<div class="minis">${arr.map(([t,v])=>`<div class="mini"><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
const item=(id,title,copy,extra='')=>`<div class="item"><span class="counter">${id}</span><div><h3>${title}</h3><p>${copy}</p></div>${extra}</div>`;
const tabs=(k,a)=>`<div class="tabs">${a.map((n,i)=>`<button data-state="${k}" data-index="${i}" aria-pressed="${ui[k]===i}" class="${ui[k]===i?'active':''}">${n}</button>`).join('')}</div>`;
const download=(file,title='Descargar',cls='secondary')=>`<a class="${cls}" href="${file}" download>${icon('download')}${title}</a>`;
let tabno=0;
function table(head,rows,numeric=1,accent=-1,title='Tabla de datos'){
 const c=(t,row)=>row.map((v,j)=>`<${t} ${t==='th'?'scope="col"':''} class="${j>=numeric?'num':''}">${v??'ND'}</${t}>`).join('');
 return `<div class="scroll" tabindex="0" role="region" aria-label="${title}"><table id="t${++tabno}"><thead><tr>${c('th',head)}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${i===accent?'accent':''}">${c('td',r)}</tr>`).join('')}</tbody></table></div>`
}
const exportBtn=()=>`<button class="btnlink" data-export>${icon('download')}Exportar CSV</button>`;
const theme=['var(--royal)','var(--green)','var(--purple)','var(--amber)'];
function spark(arr,i){
 if(arr.some(v=>v==null))return '';
 const lo=Math.min(...arr),diff=Math.max(...arr)-lo||1;
 const pts=arr.map((v,j)=>[3+88*j/(arr.length-1),27-(v-lo)/diff*21]);
 return `<svg class="spark" viewBox="0 0 94 34" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${i}" x2="0" y2="100%"><stop stop-color="${theme[i]}" stop-opacity=".21"/><stop offset="1" stop-color="${theme[i]}" stop-opacity=".01"/></linearGradient></defs><path d="M${pts.join(' L')} V34 H3Z" fill="url(#g${i})"/><path d="M${pts.join(' L')}" stroke="${theme[i]}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>`
}
function stats(config){
 return `<div class="stats">${config.map(([metric,ic,k],i)=>{
 let arr=series(k),v=total(arr),b=sum(k,ui.site,2025);
 return `<div class="stat s${i}" title="${metric} · ${fmt(v)}${k>=5&&k!==6?' COP':''}"><div class="stathead"><span class="symbol">${icon(ic)}</span>${metric}</div><div class="money"><strong>${k>=5&&k!==6?mill(v):fmt(v)}</strong>${spark(arr,i)}</div><div class="delta">${label(v,b)}</div></div>`
 }).join('')}</div>`
}
function trend(){
 const k=ui.metric,s=name(),money=k===5||k===12;
 const vals=[0,1,2,3,4,5,6,12];
 return box('Evolución mensual',s+' · '+(money?'Millones de COP':'Registros por mes'),`<div class="legend">${years.map((y,i)=>`<button class="key ${ui.skip.has(i)?'off':''}" style="--key:${i===2?'var(--slate)':theme[i]}" data-legend="${i}" aria-pressed="${!ui.skip.has(i)}">${y}</button>`).join('')}</div><div class="chart" id="chart"></div><div class="bottomline"><span>${k===1||k===3?'Sin línea donde falta cobertura':'Períodos equivalentes · 2024–2026'}</span><button class="btnlink" data-charttable>${icon('table-2')} Ver tabla</button></div>`,choose('metric','Indicador de la gráfica',vals.map(j=>metrics[j]),vals.indexOf(k)),'chartbox')
}
function draw(){
 const el=$('#chart');if(!el)return;
 const k=ui.metric,[a,b]=intervals[ui.interval],X=list(a,b),data=years.map(y=>series(k,ui.site,y)),cashUnit=k===5||k===12,d=cashUnit?1e6:1;
 const active=years.map((_,i)=>i).filter(i=>!ui.skip.has(i));
 const mx=Math.max(1,...active.flatMap(i=>data[i]).filter(n=>n!=null).map(n=>n/d));
 const scale=10**Math.floor(Math.log10(mx/4)),step=Math.ceil(mx/4/scale*2)*scale/2;
 const W=el.clientWidth,H=el.clientHeight,left=W<400?43:54,right=W-16,offset=17,bottom=H-29;
 const xs=i=>left+(right-left)*i/(X.length-1),ys=v=>bottom-(bottom-offset)*v/(4*step*d);
 const col=[theme[0],theme[1],'var(--slate)'];
 const axis=list(0,4).map(i=>`<line x1="${left}" x2="${right}" y1="${ys(i*step*d)}" y2="${ys(i*step*d)}" class="track"/><text x="${left-10}" y="${ys(i*step*d)+4}" text-anchor="end">${fmt(i*step,step%1?1:0)}</text>`).join('')+X.map((v,i)=>`<text x="${xs(i)}" y="${H-4}" text-anchor="middle">${months[v-1]}</text>`).join('');
 let paths='';
 for(const i of [...active].reverse()){
  let prev=false,ln='',dots='';
  data[i].forEach((v,j)=>{if(v==null){prev=false;return}ln+=(prev?' L':' M')+xs(j)+' '+ys(v);dots+=`<circle cx="${xs(j)}" cy="${ys(v)}" r="${i?3.7:4.6}" fill="${col[i]}"/>`;prev=true});
  if(!i&&data[i].every(n=>n!=null))paths+=`<path d="${ln} V${bottom} H${left}Z" fill="url(#area)"/>`;
  paths+=`<path d="${ln}" fill="none" stroke="${col[i]}" stroke-width="${i===0?3.2:2.4}" stroke-linejoin="round" ${i===2?'stroke-dasharray="6 5"':''}/>${dots}`
 }
 const tt=X.map((v,j)=>{
  const x=xs(j),l=j?(xs(j-1)+x)/2:Math.max(0,x-28),r=j<X.length-1?(xs(j+1)+x)/2:W;
  let desc=active.map(i=>years[i]+' · '+(cashUnit?cash:fmt)(data[i][j]));
  return `<div class="point" tabindex="0" role="img" aria-label="${months[v-1]+' '+desc.join(', ')}" style="left:${l}px;width:${r-l}px;--p:${x-l}px;--tip:${Math.max(0,Math.min(W-194,x-97))-l}px"><span class="hint">${months[v-1]}<br>${desc.join('<br>')}</span></div>`
 }).join('');
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${metrics[k]} de ${name()} por mes"><defs><linearGradient id="area" x2="0" y2="100%"><stop stop-color="var(--royal)" stop-opacity=".16"/><stop offset="1" stop-color="var(--royal)" stop-opacity=".01"/></linearGradient></defs>${axis}${paths}</svg>${tt}`;
}
function rank(){
 const a=sites.map((s,j)=>[s.name,sum(0,j),j]).sort((a,b)=>b[1]-a[1]);
 return box('Consultas por sede',intervals[ui.interval][2]+' · Siete sedes',`<div class="rank">${a.map(([s,v,j])=>`<button class="bar ${j===ui.site||ui.site===7&&j===6?'selected':''}" data-place="${j}" title="Ver la ficha de ${s}"><label>${s}</label><span class="rail"><i style="width:${100*v/a[0][1]}%"></i></span><b>${fmt(v)}</b></button>`).join('')}</div><div class="bottomline"><span>${fmt(sum(0,all))} en total</span>${link('red','Comparar sedes')}</div>`,'','rankbox')
}
function overview(){
 const q=ui.site,choice=q===all?'Siete sedes propuestas':name();
 return top('Resumen ejecutivo','14 sedes en la red · 7 principales en comparación',sf()+tf())+
 stats([['Consultas','stethoscope',0],['Procedimientos','activity',1],['Facturación CEO','receipt-text',5],['Costos operativos','coins',12]])+
 `<div class="split">${trend()}${rank()}</div>`+
 highlights()+
 note('Cómo leer el tablero.',choice+' · '+intervals[ui.interval][2]+'. M indica millones de pesos colombianos. Los RIPS cuentan registros. Las facturas CEO excluyen los controles de capitación ESE y los costos preceden al reparto secundario. Su diferencia no mide rentabilidad.')+
 box('Cobertura del contrato','Contrato 1048 de 2026 · Versión para revisión',mini([['Actividades documentadas','9'],['Áreas con archivos en el corte','9'],['Reportes iniciales','18'],['Complementos en reserva','2']]),link('contrato','Revisar actividades'))
}
function siteTable(){
 return box('Comparación de las siete sedes',intervals[ui.interval][2]+' · Por fecha de cada fuente',table(['Sede','AC 2024','AC 2025','AC 2026','26 vs. 25','AP 2026','CEO · M COP','Costo · M COP'],sites.map((s,j)=>[`<button class="btnlink" data-place="${j}">${s.name}</button>`,...[2024,2025,2026].map(y=>fmt(sum(0,j,y))),pct(sum(0,j),sum(0,j,2025)),fmt(sum(1,j)),fmt(sum(5,j)/1e6,2),fmt(sum(12,j)/1e6,2)]),1,ui.site)+fine('AC cuenta registros de consulta y AP, procedimientos. No sumar ambos como pacientes. Los costos se calculan por nombre de centro operativo, excluyendo extramurales.'),exportBtn())
}
function red(){
 const j=ui.site===all?6:ui.site,s=sites[j],cap=s.capacity,p=period(j);
 return top('Red de atención','Fichas de las siete unidades propuestas para la fase II',sf()+tf())+siteTable()+
 box('Ficha de '+s.name,'REPS '+s.code+' · Centro de atención '+s.fac+' · Zona '+s.zone.toLowerCase(),
 mini([['Consultas',fmt(p[0])],['Documentos de usuario',fmt(p[2])],['Consultas por documento',p[2]?fmt(p[0]/p[2],2):'ND'],['Servicios declarados en julio',cap[0]],['Consultorios externos',cap[1]],['Registros de planta',cap[7]]])+
 `<div class="actions"><button class="btnlink" data-go="oferta" data-id="${j}">Servicios y capacidad ${icon('arrow-right')}</button><button class="btnlink" data-go="finanzas" data-id="${j}">Detalle financiero ${icon('arrow-right')}</button></div>`,tag(ui.site===7?'Ficha destacada':'Sede seleccionada','teal'))+
 note('Cobertura territorial.','La propuesta del 11 de noviembre contempla seis sedes y el CAIMI sujeto a validación. La autoevaluación institucional registra 14 sedes. El alcance de siete y la zona del CAIMI requieren confirmación de supervisión.')+
 jump('ficha','Ver el perfil de las 14 sedes','Cursos de vida, sexo registrado, episodios estadísticos y condiciones CIE-10.')+box('Identificación de unidades','Códigos distintos por sistema de información',table(['Sede','Zona propuesta','Código REPS','Centro Facturación','Consultorios externos','Consultorios de urgencias'],sites.map(x=>[x.name,x.zone,x.code,x.fac,x.capacity[1],x.capacity[2]]),2,ui.site)+fine('Capacidad REPS del 14/12/2026. Los ceros en capacidad indican ausencia de registro en esa categoría.'),exportBtn())
}
function rips(){
 const [a,b]=intervals[ui.interval],s=ui.site;
 const rows=[2024,2025,2026].map(y=>[y,...[0,1,2,3].map(k=>fmt(sum(k,s,y))),fmt(total(loc(s).map(j=>period(j,y)[1]))),s===all?'—':fmt(period(s,y)[2])]);
 const dx=DATA.diag.filter(r=>r[0]===`2026-0${a} a 2026-0${b}`);
 const v=sum(0,caimi),d=period(caimi)[2];
 return top('Demanda y RIPS','Atenciones por fecha observada · Enero de 2024 a septiembre de 2026',sf()+tf())+
 jump('ficha','Explorar CIE-10, episodios y curso de vida','La ficha interactiva permite elegir entre las 14 sedes.')+stats([['Consultas AC','stethoscope',0],['Procedimientos AP','activity',1],['Hospitalización AH','hospital',2],['Urgencias AU','heart-pulse',3]])+
 box('Períodos equivalentes · '+name(),intervals[ui.interval][2].slice(0,-5)+' de cada año',table(['Año','Consultas','Procedimientos','Hospitalización','Urgencias','Claves AC','Doc. usuario AC'],rows)+fine('Los documentos distintos se presentan por sede. No se suman usuarios entre sedes. Las claves AC combinan registro, sede, tipo y número de documento, fecha, procedimiento y diagnóstico. ND indica cobertura insuficiente.'),exportBtn())+
 '<div class="split">'+trend()+box('Perfil del CAIMI','Diagnóstico principal · '+intervals[ui.interval][2],table(['CIE-10 · grupo','Filas AC','Participación'],dx.slice(0,6).map(r=>[r[1],fmt(r[2]),fmt(r[2]/v*100,1)+' %']))+fine('Categorías de tres caracteres sobre '+fmt(v)+' consultas. No mide prevalencia.'))+'</div>'+
 box('Frecuencia y capacidad de respuesta','CAIMI · '+intervals[ui.interval][2],mini([['Documentos distintos',fmt(d)],['Consultas por documento',fmt(v/d,2)],['Claves distintas',fmt(period(caimi)[1])],['Diagnósticos en catálogo',fmt(period(caimi)[3])]])+fine('Una clave repetida puede corresponder a una prestación legítima. La frecuencia no identifica episodios. Para establecer brechas de atención se requieren las remisiones y los pendientes por servicio.'))+
 note('Cortes incompletos.','Se excluyeron octubre–diciembre de 2024 por fechas inconsistentes. Faltan AP y AU en cuatro meses de 2024 y AU en abril de 2025. Los códigos de sede pasan de 23 en mayo a 13 desde junio de 2026. No atribuir automáticamente una caída a menor demanda.','warn')
}
function oferta(){
 const group=ui.offer,j=ui.site===all?6:ui.site,s=sites[j],c=s.capacity;
 const single=choose('unit','Sede de la ficha',names.slice(0,7),j,'map-pin');
 let html=top('Oferta y capacidad','Servicios declarados, recursos y calidad de la atención',group<3?single:choose('cal','Año de los indicadores',[2026,2025,2024],2026-ui.cal,'calendar-days'))+tabs('offer',['Habilitación','Talento y equipos','Contratación','Calidad institucional']);
 if(group===0)return html+box('Capacidad de '+s.name,'Registro de capacidad · 14 de diciembre de 2026',mini(['Consulta externa','Consultorios de urgencias','Camillas de observación','Camas','Salas de parto','Salas de procedimientos'].map((t,i)=>[i?t:'Consultorios externos',c[i+1]||'—']))+fine('El guion indica que no se ubicó registro para esa categoría. La capacidad física no acredita disponibilidad horaria ni una agenda abierta.'))+
 box('Servicios declarados · '+s.name,'Autoevaluación del 23 de julio de 2026 · '+s.services.length+' servicios',table(['Servicio','Código','Sede REPS'],s.services.map(([k,n])=>[esc(n),k,s.code])),exportBtn())+
 note('Novedades posteriores.','En CAIMI hay un formulario de apertura de Psicología de agosto y dos de reactivación de hospitalización de adultos y pediátrica del 12 de noviembre. La captura del 14 de diciembre muestra 50 de 119 registros de servicios. Confirmar el estado vigente de cada servicio.','warn');
 if(group===1)return html+box('Planta de '+s.name,'Relación anual de Talento Humano · Hoja 2026',mini([['Filas de planta de la sede',c[7]],['Filas de planta institucionales',146],['Registros sin sede',1]])+fine('Cada fila representa una vinculación registrada. Faltan horas efectivas, contratistas y confirmación de la relación nominal de 2025. El barrio de 2024 no demuestra asignación a una sede.'))+
 box('Proyección anual de cargos','ESE · Proyección, no nómina pagada',table(['Año','Grupo','Cargos','Costo anual proyectado'],DATA.payroll.map((v,i)=>[v[0],i%2?'Operativo':'Administrativo',fmt(v[1]),cash(v[2])]),2)+fine('El rubro de mano de obra ya se incluye en Costos. No sumar estas proyecciones.'),exportBtn())+
 box('Inventario biomédico del CAIMI','Antecedente de fase I · 23 de octubre de 2026',mini([['Registros de equipo',194],['Observaciones de ubicación',15],['Asociaciones por verificar',3]])+fine('De las 15 observaciones, 12 tienen enlace por identificador, dos necesitan corroboración y una carece de reporte individual. La evaluación de cada alternativa requiere confirmar cambios, horas operativas y mantenimiento posteriores.'))
 if(group===2)return html+box('Contratos reportados · '+s.name,'Panorama comercial diligenciado el 9 de diciembre de 2026',mini([['Pagadores',c[9]],['Filas del panorama',fmt(c[8])],['Descripciones distintas',fmt(c[10])]])+
 '<br>'+table(['Pagador según fuente','Modalidad','Filas','Descripciones'],s.commercial.map(r=>[esc(r[0]),r[1]==='CAPITACION'?'Capitación':'Evento',...r.slice(2)]),2)+fine('Las descripciones de servicios no representan contratos distintos. El archivo cubre 14 sedes, 11.052 filas y seis pagadores. No acredita el histórico de tarifas de cada modalidad.'),exportBtn())+
 note('Control de afiliados y capacidad.','Las columnas H y K se conservan donde fueron diligenciadas. Salud Total tiene dos valores de afiliados (14.340 y 72.349) que requieren aclarar grupo y período. No se sumaron ni se replicaron.','warn');
 const r=DATA.quality.filter(q=>q[0]===ui.cal);
 return html+box('Indicadores de la ESE','Tablero de Calidad · '+ui.cal+' · Valores en la escala de la fuente',
 '<input class="search" type="search" id="q" placeholder="Buscar un indicador…" aria-label="Buscar indicador"><p id="count" class="fine" role="status">'+r.length+' indicadores</p><br>'+
 table(['Indicador','Meta',...months],r.map(q=>[esc(q[1]),esc(q[2]||'—'),...q[3].map(x=>x===null?'—':typeof x==='string'?esc(x):fmt(x,3))]),2)+fine('El guion indica un dato ausente. En octubre y noviembre de 2026 la fuente incluye 38 y 17 celdas numéricas, respectivamente. También se muestran los tiempos y porcentajes registrados como texto.'),exportBtn())
}
function finanzas(){
 const s=ui.site,k=ui.fin,y=ui.year;
 let h=top('Gestión financiera','Pesos colombianos · M equivale a un millón de COP',k<=1?sf()+tf():k===2?sf():'')+tabs('fin',['Facturación','Costos','Cartera y glosas','Estados financieros','Presupuesto']);
 if(!k){
  const rows=[2024,2025,2026].flatMap(y=>[[1,9],[1,10],[7,10],...(y<2026?[[1,12]]:[])].map(([a,b])=>[y,months[a-1]+' – '+months[b-1],fmt(sum(4,s,y,a,b)),cash(sum(5,s,y,a,b)),fmt(sum(6,s,y,a,b))]));
  return h+jump('bi','Abrir el BI financiero','Estado de resultados, cartera y ejecución presupuestal.')+stats([['Facturas CEO','file-text',4],['Valor CEO','receipt-text',5],['Controles ESE','clipboard-list',6],['Consultas AC','activity',0]])+
  box('Facturación por período · '+name(),'Ventanas de contraste fijas · Fecha de factura',table(['Año','Período','Facturas CEO','Valor CEO','Controles ESE'],rows,2)+fine('Las ventanas se superponen. No agregarlas. Se toma W una sola vez por documento B y se asigna el mes por fecha X. Los controles de capitación ESE no son facturas ni equivalen a la liquidación reconocida.'),exportBtn())+
  box('Control de duplicados de la red','34 hojas mensuales · 2024 a octubre de 2026',mini([['Líneas de origen','7.305.327'],['Posibles líneas excedentes','635.985'],['Documentos con diferencias',22]])+fine('La prueba contrasta el múltiplo de la suma del detalle AF con el valor de cabecera W y la repetición de sus atributos. En 2026 se encontraron 9.788 referencias de ingreso compartidas entre CEO y ESE. Una referencia común no prueba un mismo episodio.'))+
  note('Cambio de cobertura.','Entre enero de 2024 y junio de 2026 coinciden 130.789 documentos del CAIMI en mes y valor con el detalle histórico. Otros 57.735 aparecen solo en la fase I. Se requieren los filtros originales antes de atribuir el cambio a crecimiento de la actividad.','warn')
 }
 if(k===1)return h+jump('costos','Explorar centros y simular costos','Costo directo, reparto y capacidad por servicio.')+stats([['Total operativo','coins',12],['Mano de obra','users',7],['Consumos','layers',9],['Gastos generales','receipt-text',8]])+
 box('Composición del costo · '+name(),intervals[ui.interval][2].slice(0,-5)+' · Antes de verificar el reparto secundario',table(['Componente','2024','2025','2026','26 vs. 25'],[7,8,9,10,11,12].map(m=>[metrics[m],...[2024,2025,2026].map(y=>cash(sum(m,s,y))),pct(sum(m,s),sum(m,s,2025))]),1,5)+fine('Los 33 meses concilian con los tres acumulados. Se agrupan centros operativos por el nombre de la sede, sin extramurales. Falta comprobar los inductores del reparto y cuánto laboratorio del CAIMI presta servicio a otras sedes.'),exportBtn())+
 box('Conciliación histórica del CAIMI','Primer semestre de 2026 · Libro por centros de costo',item(icon('check'),'VIEP33 · Corrección incorporada','El costo de $11.822.187,89 omitido por el subtotal ya se incluyó en octubre. Facturación menos costo arroja −$520.093.638,41 en ese universo histórico.')+item(icon('info'),'Urgencias y Observación · En revisión','El total informado supera las distribuciones en $246.421.769,62. No agregar de nuevo esa diferencia. Mantener separados los costos previos y los absorbidos.'))
 if(k===2){
  const r=loc(s).flatMap(j=>sites[j].debt.map(a=>[names[j],a[0],fmt(a[1]),...a.slice(2).map(cash)]));
  return h+box('Cartera identificada · '+name(),'Saldos por fecha de corte. Las facturas pueden continuar entre cortes.',table(['Sede','Corte','Facturas','Radicada','Por radicar','Más de 360 días','Total'],r,2)+fine('La antigüedad superior a 360 días hace parte del saldo. Las 16.266 facturas de la copia de octubre ya se contaron en el detalle principal.'),exportBtn())+
  box('Control de saldos de la ESE','Detalle por fecha de corte',table(['Corte','Total ESE','Sin centro','Sin asignar'],DATA.debt.filter(a=>a[1]==='TOTAL ESE').map(a=>{let v=DATA.debt.find(q=>q[0]===a[0]&&q[1]==='Centro sin dato')[6];return[a[0],cash(a[6]),cash(v),fmt(100*v/a[6],2)+' %']}))+fine('Quedan $3.442.461 de diferencia entre consolidado y detalle de 2024 en Otros deudores. Los saldos sin centro no se imputan a las siete sedes.'))+
  note('Glosas históricas del CAIMI.','812 líneas, 540 facturas y $58.063.190. Recepción del 19/02/2024 al 26/03/2026. El CSV y el Excel coinciden en cinco campos. No es una tasa anual. El recaudo por pagador exige información de Tesorería.')
 }
 if(k===3)return h+box('Resultados institucionales','ESE Carmen Emilia Ospina · Importes acumulados en COP',table(['Corte','Ingresos por servicios','Costo de servicios','Resultado bruto','Operacional','Del período'],DATA.balance.map(r=>[r[0],...r.slice(1,6).map(cash)]))+fine('La fuente de septiembre de 2026 incluye septiembre de 2025 como comparativo. El resultado de la ESE no identifica el resultado de una sede.'),exportBtn())+
 box('Cuentas por cobrar','Estado de situación financiera · Antes de deterioro',table(['Corte','Servicios de salud','Difícil recaudo','Cartera bruta','Deterioro'],DATA.balance.map(r=>[r[0],cash(r[6]),cash(r[7]),cash(r[9]),cash(r[8])]))+fine('Los consolidados de cartera a diciembre de 2024 y 2025 coinciden con las cuentas por cobrar de servicios de salud más difícil recaudo. No comparar como si el corte de septiembre de 2026 fuera octubre.'),exportBtn())
 return h+['INGRESOS','GASTOS'].map((t,i)=>box(i?'Ejecución de gastos':'Ejecución de ingresos',i?'Compromisos y pagos de la ESE':'Reconocimientos y recaudos de la ESE',table(['Corte','Definitivo',i?'Compromisos del mes':'Reconocido del mes',i?'Comprometido total':'Reconocido total',i?'Pagos del mes':'Recaudo del mes',i?'Pagos totales':'Recaudo total'],DATA.budget.filter(a=>a[2]===t).map(r=>[r[1]+'/'+r[0],...[3,5,6,8,9].map(k=>cash(r[k]))]))+fine('Se verificó que meses anteriores más el mes correspondan al total acumulado. No sumar columnas de movimiento y acumulado.'),exportBtn())).join('')+note('Alcance institucional.','El oficio tiene fecha interna 10/09/2026 y se remitió el 10/12/2026. Los reportes llegan a octubre. Los recursos agregados no acreditan una apropiación para nuevos servicios del CAIMI.')
}
const opportunities=[
 ['Contrastar sede','La autoevaluación de julio no lista el servicio 325 en el CAIMI. El panorama del 9 de diciembre sí incluye consultas de Medicina Familiar. Facturación no muestra los dos códigos revisados en la sede a octubre.','Confirmar con Calidad y Servicios de Salud dónde se atienden las remisiones y si existe agenda en CAIMI. Comparar tiempos, horas disponibles y contrato antes de proponer recuperación.'],
 ['Contrastar sede','Las 2.997 consultas de 2026 de las siete sedes se concentran en Canaima. El panorama comercial menciona Medicina Interna en el CAIMI, sin registros en los dos códigos de Facturación a octubre.','Validar el servicio 329 y la necesidad de atención en CAIMI. Separar remisiones evitables, demanda adicional y actividad que se desplazaría de Canaima.'],
 ['Evaluar ampliación','Las 407 filas del CAIMI corresponden al tercer trimestre. Hay un formulario de apertura de agosto y actividad en Facturación.','Contrastar la fecha efectiva de apertura del servicio 344 con la agenda. Medir cupos ocupados, continuidad de controles y horas de profesional.'],
 ['Evaluar continuidad','De 1.196 consultas del CAIMI en 2026, 976 corresponden al tercer trimestre. La consulta externa es distinta de la hospitalización pediátrica.','Medir espera local, franjas disponibles y dependencia de apoyo diagnóstico. Revisar por separado la reactivación de hospitalización pediátrica.']
];
function portfolio(){
 const j=ui.op,a=DATA.portfolio[j],q=opportunities[j];
 return top('Consulta externa y continuidad','Orden de verificación para el CAIMI · Sin aprobación de inversión',link('simulador','Simular un escenario'))+jump('piloto','Portafolio asistencial 2027','Explorar el análisis de oferta complementaria y procedimientos.')+
 box('Opciones para evaluación','Consultas de primera vez y control · Enero a septiembre',table(['Servicio','CAIMI 2024','CAIMI 2025','CAIMI 2026','7 sedes 2026','Lectura'],DATA.portfolio.map(([title,c1,c2,v],i)=>[`<button class="btnlink" data-state="op" data-index="${i}">${title}${icon('chevron-right')}</button>`,...v.map(t=>fmt(t[6])),fmt(v[2][7]),tag(opportunities[i][0],i>1?'teal':'warn')]),1,j)+fine('Seleccione un servicio para consultar sus condiciones. Los valores de 1 a 9 se muestran agrupados. Un cero indica que no se localizaron filas con los códigos revisados. No prueba cierre ni demanda insatisfecha.'),exportBtn())+
 `<div class="pair">${box(a[0],'CUPS '+a[1]+' y '+a[2],'<p>'+q[1]+'</p><br>'+note('Siguiente prueba.',q[2])+`<div class="actions"><a class="primary" href="#simulador">Abrir simulador ${icon('arrow-right')}</a></div>`)}${box('Distribución en la red','Consultas registradas · Enero a septiembre de 2026',table(['Sede','Filas AC'],sites.map((s,i)=>[s.name,fmt(a[3][2][i])]),1,6))}</div>`+
 box('Condiciones para avanzar','Prefactibilidad documental',item('01','Oferta y pagadores','Verificar REPS vigente, modalidad, tarifa o capitación y acceso real. El portafolio 2025 del Hospital Universitario de Neiva y el directorio de Colmédica muestran oferta local. Sus cupos y pagadores requieren validación.')+item('02','Recursos e interdependencias','Acreditar talento disponible, espacio, equipos, insumos, referencia, laboratorio, inversión y tiempo de puesta en marcha. El reporte de capacidad es un punto de partida.')+item('03','Decisión de la ESE','Priorizar solo con demanda incremental, capacidad demostrada y sostenibilidad bajo escenarios. Si cambia la sede de registro, recalcular la serie antes de valorar la alternativa.')+fine('La actividad 6 no incluye negociación con EPS, estudio primario ni certificación formal de habilitación. Consulte la evaluación documental y sus límites en el informe.'),link('entregables','Ver informe'))
}
const fields=[['vol','Atenciones adicionales al mes'],['cap','Cupos disponibles al mes'],['price','Ingreso por atención (COP)'],['cost','Costo variable unitario (COP)'],['fixed','Costo fijo mensual adicional (COP)'],['inv','Inversión inicial (COP)']];
function simulator(){
 return top('Prefactibilidad por evento','Prefactibilidad por servicio · Escenario hipotético',download('anexo-financiero.xlsx','Modelo en Excel'))+tabs('op',DATA.portfolio.map(a=>a[0]))+
 `<div class="pair">${box('Supuestos · '+DATA.portfolio[ui.op][0],'Complete los seis campos con valores sustentados.',`<form id="scenario"><div class="models">${fields.map(([k,t])=>`<label>${t}<input name="${k}" type="number" min="0" max="${['vol','cap'].includes(k)?1000000:1e12}" step="${['vol','cap'].includes(k)?'1':'0.01'}" required value="${esc(ui.assumptions[ui.op][k]||'')}" placeholder="Sin dato"></label>`).join('')}</div><div class="actions"><button type="submit" class="primary">${icon('calculator')}Calcular</button><button type="button" class="secondary" id="clear">${icon('rotate-ccw')}Limpiar</button></div></form>`)}<section class="box" id="result" aria-live="polite"></section></div>`+
 note('Criterio de uso.','Se modela ingreso incremental por atención. Para capitación debe establecerse primero el ingreso adicional atribuible. La inversión se muestra por separado. Los datos quedan solo en memoria hasta recargar o cerrar el aplicativo.')+
 box('Método de cálculo','Valores mensuales en COP','<p>El volumen atendible es el menor entre la demanda adicional y los cupos. El margen unitario es el ingreso menos el costo variable. El equilibrio divide los costos fijos adicionales por el margen positivo y redondea al entero superior.</p><p>La recuperación simple divide la inversión por el resultado operativo positivo. No incorpora impuestos, financiación ni descuento. Validar la información antes de usarla para decisiones.</p>')
}
function calculate(){
 const result=$('#result');if(!result)return;
 const f=$('#scenario'),a=Object.fromEntries(new FormData(f));ui.assumptions[ui.op]=a;
 const title=line('Resultados del escenario','Valores hipotéticos · '+DATA.portfolio[ui.op][0]);
 if(!f.checkValidity()){result.innerHTML=title+note('Faltan supuestos válidos.','Ingrese valores no negativos. Escriba cero únicamente si corresponde. Los cupos y atenciones deben ser enteros.');return}
 const [v,cap,p,c,b,i]=fields.map(([k])=>+a[k]),q=Math.min(cap,v),cents=Math.round(p*100)-Math.round(c*100),margin=cents/100,r=(q*cents-Math.round(b*100))/100,eq=cents>0?Math.ceil(Math.round(b*100)/cents):null;
 result.innerHTML=title+`<div class="modelresult">Resultado operativo mensual<strong class="big">${cash(r)}</strong>${fmt(q)} atenciones posibles · ${fmt(v-q)} sin cupo</div>`+
 table(['Variable','Resultado'],[['Ingresos',cash(q*p)],['Margen unitario',cash(margin)],['Punto de equilibrio',eq===null?'Sin margen positivo':fmt(eq)+' al mes'],['Recuperación simple',r>0?fmt(i/r,1)+' meses':'No calculable']])+
 fine(eq===null?'La contribución no permite recuperar costos fijos.':eq>cap?'El equilibrio supera la capacidad disponible.':q<eq?'El volumen estimado queda por debajo del equilibrio.':'El volumen alcanza el umbral operativo con estos supuestos.')+
 '<br><h3>Sensibilidad de la demanda</h3>'+table(['Demanda','Atenciones','Resultado'],[.8,1,1.2].map(m=>{let count=Math.min(Math.floor(v*Math.round(m*10)/10),cap);return [fmt(100*m)+' %',fmt(count),cash(count*margin-b)]}))+
 '<div class="actions"><button class="btnlink" id="saveSim">'+icon('download')+'Guardar escenario CSV</button></div>'
}
const docs=[
 ['Informe consolidado','informe.pdf','35 páginas','Evaluación de la red, perfil asistencial, conciliaciones y condiciones para decidir.'],
 ['Presentación ejecutiva','presentacion.pdf','24 diapositivas','Síntesis para la socialización institucional y decisiones de supervisión.','presentacion.pptx'],
 ['Matriz de trazabilidad','trazabilidad.xlsx','5 hojas','Línea de base del 18 dic. Actualizaciones de la versión 2 en las fichas de decisión.'],
 ['Hoja de ruta','ruta.pdf','6 páginas','Verificaciones hasta el cierre y ventanas de implementación condicionadas a aprobación.'],
 ['Anexo técnico','anexo-tecnico.xlsx','13 hojas','Base de siete sedes. Las series de apoyo amplían la lectura a 14 sedes.'],
 ['Anexo financiero','anexo-financiero.xlsx','12 hojas','Base del 18 dic. Costos, conciliación y modelo por evento para cuatro consultas.']
];
const activities=[
 ['Alistamiento y alcance','Validar unidades funcionales, responsables, cronograma, fuentes y matriz con supervisión.','Siete sedes propuestas. Falta confirmar la selección y los soportes de inicio.','fuentes',2],
 ['Auditoría de fuentes','Depurar y documentar períodos, calidad, completitud, consistencia y trazabilidad de las fuentes suministradas.','93 archivos de nueve áreas. No se reconstruyeron bases inexistentes. Hay tres MDB excluidos.','fuentes',2],
 ['Caracterización de la red','Comparar dimensiones asistenciales, epidemiológicas, operativas, financieras, territoriales y de capacidad instalada.','Siete fichas con cortes homogéneos. Faltan turnos efectivos y confirmar la zona del CAIMI.','red',4],
 ['Demanda y resolutividad','Revisar RIPS, CIE-10, condiciones y episodios, recurrencia, estacionalidad, demanda, remisiones y brechas de respuesta.','Perfiles por sede y episodios estadísticos. Agenda y remisiones de urgencias parciales. Faltan pendientes depurados.','ficha',0],
 ['Análisis económico y financiero','Integrar producción, facturación, glosas, costos directos e indirectos y costeo por absorción. Estimar costos unitarios y resultado cuando exista trazabilidad.','Falta acreditar el reparto secundario y la capitación. No se declara margen final por sede.','bi',5],
 ['Mercado y habilitación','Contrastar pagadores, competencia, REPS, espacios, talento, equipos, interdependencias, inversión de referencia y tiempos.','Análisis documental. Se requieren verificación operativa y cotizaciones para cada alternativa.','oferta',0],
 ['Prefactibilidad financiera','Modelar ingresos, costos, contribución, equilibrio y sensibilidad de las oportunidades con datos suficientes.','Escenarios por servicio y modalidad. Validar volumen, capacidad y tarifa.','costos',5],
 ['Priorización de servicios','Clasificar opciones por viabilidad y condiciones de implementación, sin exigir un número mínimo de servicios.','Evaluación de consultas, obstetricia y procedimientos. Requiere validación por alternativa.','piloto',0],
 ['Entrega y socialización','Integrar informe, presentación, trazabilidad, hoja de ruta, anexos y herramienta gerencial según pertinencia y viabilidad. Socializar resultados.','Paquete de revisión disponible. Socialización, recibo y aprobación institucional pendientes de acreditar.','entregables',1]
];
function contrato(){
 return top('Contrato y alcance','Consultoría 1048 de 2026 · Segunda etapa',download('trazabilidad.xlsx','Trazabilidad'))+
 box('Objeto contractual','ESE Carmen Emilia Ospina',`<p>Contratar la consultoría para realizar una evaluación integral de la red de atención de la ESE Carmen Emilia Ospina y estructuración para la sede del CAIMI de un portafolio priorizado de nuevos servicios. II etapa.</p><br>${mini([['Firma','13 nov 2026'],['Plazo documentado','31 dic 2026'],['Actividades','9'],['Obligaciones generales','6']])}${fine('La ejecución depende de la legalización y del acta de inicio. El corte no acredita la fecha efectiva ni una prórroga. El contrato 0481 corresponde a la fase I.') }`)+
 box('Actividades específicas','Contrato, páginas 2 y 3 · Abra una actividad para consultar la evidencia.',activities.map(([n,t,v,page,id],i)=>`<details ${i===0?'open':''}><summary>${String(i+1).padStart(2,'0')} &nbsp; ${n}</summary><p>${esc(textoContrato[i][2])}</p><p><strong>Estado al corte.</strong> ${v}</p><p><strong>Para cerrar.</strong> ${esc(textoContrato[i][4])}</p><div class="row">${link(page,'Abrir módulo')}${i===3?link('metodo','Agenda y remisiones'):i===4?link('costos','Abrir costos'):i===6?link('nota','Escenario EPS'):''}${download(docs[id][1],docs[id][0],'btnlink')}${pedidos.some(r=>r[6].split(', ').includes(String(i+1)))?'<button class="btnlink" data-vactivity="'+(i+1)+'">Ver solicitudes</button>':''}</div></details>`).join(''))+
 box('Obligaciones generales','Síntesis de las páginas 1 y 2 del contrato','<ol>'+['Ejecutar el objeto con autonomía, oportunidad y conforme a las especificaciones.','Actuar de buena fe e informar al contratante cualquier irregularidad advertida.','Pagar y acreditar los aportes aplicables a seguridad social y parafiscales.','Constituir las garantías exigidas en favor de la ESE.','Gestionar y acreditar la legalización del contrato.','Cumplir las demás obligaciones inherentes a la naturaleza del contrato.'].map(x=>'<li>'+x+'</li>').join('')+'</ol>'+fine('El tablero describe el alcance y la evidencia analítica. La revisión de soportes administrativos y la certificación de cumplimiento corresponden a las instancias competentes.'))
}
const areas=[
 ['Calidad y Planeación',4,'Indicadores, autoevaluaciones y novedades de 2024 a 2026. Capacidad al 14 de diciembre y mediciones parciales a noviembre.','oferta'],
 ['Cartera',6,'Diciembre de 2024 y 2025, octubre de 2026. Copia excluida por coincidencia de facturas y saldos.','bi'],
 ['Comercial y Mercadeo',1,'Panorama de 14 sedes, seis pagadores y dos modalidades al 9 de diciembre de 2026.','oferta'],
 ['Contabilidad',3,'Estados de 2024, 2025 y septiembre de 2026. Resultados consolidados de la ESE.','bi'],
 ['Costos',36,'33 libros mensuales y tres acumulados de control hasta septiembre de 2026.','costos'],
 ['Facturación',3,'34 hojas de enero de 2024 a octubre de 2026. Separación de facturas y registros capitados.','finanzas'],
 ['Presupuesto',3,'Ingresos y gastos a diciembre de 2024 y 2025 y octubre de 2026.','bi'],
 ['RIPS · Sistemas TIC',33,'Consultas, procedimientos, hospitalización y urgencias. Se usaron 30 bases por fecha observada.','rips'],
 ['Talento Humano',4,'Relación de planta y tres proyecciones de cargos. Falta identificar el listado de 2025.','oferta']
];
function fuentes(){

 return top('Áreas y fuentes','Inventario de la fase II · Corte del 18 de diciembre de 2026',download('trazabilidad.xlsx','Ver trazabilidad'))+
 box('Nueve áreas con archivos disponibles','93 archivos directos. El alcance de cada fuente determina su uso.',table(['Área','Archivos','Cobertura y control','Explorar'],areas.map(([t,n,c,r],i)=>[t,n,c,`<button data-area="${i}" class="btnlink">Abrir ${icon('arrow-right')}</button>`]),4))+
 note('Tratamiento de información.','El aplicativo publica agregados. Se excluyen historias y datos individuales, listados nominales, correos, archivos fuente, soportes de pago y firmas. La disponibilidad de un archivo no acredita suficiencia ni aprobación.')+
 box('Dos solicitudes actualizadas','Antecedentes del CAIMI recuperados para la versión 2 · Subtécnica',item('15','Servicios de Salud y Ambulatorios','Se recuperaron 5.290 citas del primer semestre de 2026. Faltan turnos, horas pagadas y efectivas, agenda completa por servicio y cobertura del resto de la red.')+item('16','Referencia y Contrarreferencia','Se recuperaron 1.495 gestiones de Urgencias entre julio de 2025 y junio de 2026. Faltan desenlaces, pendientes depurados y demanda ambulatoria por servicio y destino.')+fine('Estos dos estados actualizan la matriz de base del 18 de diciembre. Ver el informe, pp. 15–17, y las fichas de decisión.')+'<div class="actions">'+link('metodo','Ver los agregados')+download('decisiones.xlsx','Decisiones en Excel')+'</div>')+
 seguimientoFuentes()
}
function ruta(){
 return top('Hoja de ruta','Secuencia propuesta para la consultoría y la decisión institucional',download('ruta.pdf','Descargar ruta'))+jump('piloto','Decisiones de la vigencia 2027','Priorizar alternativas por demanda, condiciones técnicas y margen incremental.')+
 box('Hasta el cierre documentado','Diciembre de 2026 · Fechas de trabajo propuestas',table(['Fechas','Actividad','Responsabilidad y producto'],[
 ['20–21 dic.','1 y 2 · Alcance y calidad','Supervisión y consultor. Confirmar unidades y soportes, resolver excepciones de los archivos.'],
 ['21–23 dic.','3 y 4 · Red y demanda','Consultor y Servicios de Salud. Validar fichas, cambios de sede, remisiones y capacidad real.'],
 ['22–24 dic.','5 · Costos e ingresos','Consultor y áreas financieras. Conciliar cartera, capitación, glosas y distribución secundaria.'],
 ['24–28 dic.','6 · Mercado y habilitación','Calidad, Comercial y Servicios de Salud. Verificar contratos, horarios, oferta y restricciones.'],
 ['28–30 dic.','7 y 8 · Prefactibilidad y portafolio','Consultor. Modelar solo escenarios sustentados y documentar inclusiones y descartes.'],
 ['30–31 dic.','9 · Entrega','Consultor y supervisión. Validar la versión del paquete y documentar la socialización cuando ocurra.']],3))+
 box('Después de una eventual aprobación','Ventanas orientativas de implementación a cargo de la ESE',item('01','Primeros 30 días','Confirmar las condiciones, responsables, recursos y criterios de continuidad por alternativa.')+item('02','Días 31 a 60','Realizar una prueba limitada solo con viabilidad demostrada, autorización y recursos.')+item('03','Días 61 a 90','Revisar actividad, tiempos de espera, costos y seguridad antes de sostener o ampliar la oferta.'),link('contrato','Ver contrato'))+
 note('Límite del cronograma.','Estas fechas no sustituyen los acuerdos de supervisión. El horizonte de implementación no supone una prórroga del contrato.')
}
function entregables(){
 return top('Entregables de la consultoría','Contrato 1048 de 2026 · Versión 2 · 20 dic 2026',download('entregables.zip','Descargar paquete','primary'))+
 `<div class="three">${docs.map(([name,file,info,description,alt],i)=>{
 const pdf=file.endsWith('pdf');
 return `<section class="box doc"><div class="line" style="margin:0"><span class="symbol ${!pdf?'s1':''}">${icon(alt?'presentation':pdf?'file-text':'file-spreadsheet')}</span>${tag((alt?'PDF y PPTX':pdf?'PDF':'XLSX')+' · '+info,!pdf?'teal':'')}</div><h3>${name}</h3><p>${description}</p><div class="actions">${pdf?`<button class="secondary" data-preview="${i}">${icon('eye')}Ver</button>`:''}${download(file,pdf?'PDF':'Excel')}${alt?download(alt,'PPTX'):''}</div></section>`
 }).join('')}</div>`+
 note('Estado de los productos.','Esta versión integra el diagnóstico de base y los complementos de decisión con datos agregados. Las cifras, los escenarios y el portafolio están sujetos a revisión. La publicación no certifica recibo o socialización.','warn')+
 v2downloads()+box('Lectura y trazabilidad','Actividad contractual 9','<p>El informe explica los hallazgos. La presentación resume las decisiones. La matriz relaciona actividades y evidencia, y la hoja de ruta organiza los pasos de validación. Los anexos permiten contrastar los indicadores y ensayar escenarios sin completar las variables desconocidas.</p>',link('contrato','Consultar actividades'))
}
const energiaData=[{"periodo":"2024-01","energia":4509940.0,"servicios":4783966.8,"centros":{"MIECPP72":1352982.0,"MISAMG72":2029473.0,"MISASO72":1127485.0},"filas":3},{"periodo":"2024-02","energia":0.0,"servicios":100461.6,"centros":{"MIECPP72":0.0,"MISAMG72":0.0,"MISASO72":0.0},"filas":0},{"periodo":"2024-03","energia":5275930.0,"servicios":5396153.2,"centros":{"MIECPP72":1582779.0,"MISAMG72":2374168.5,"MISASO72":1318982.5},"filas":3},{"periodo":"2024-04","energia":2183390.0,"servicios":2302501.6,"centros":{"MIECPP72":655017.0,"MISAMG72":982525.5,"MISASO72":545847.5},"filas":3},{"periodo":"2024-05","energia":1920105.0,"servicios":2009106.6,"centros":{"MIECPP72":640035.0,"MISAMG72":853380.0,"MISASO72":426690.0},"filas":3},{"periodo":"2024-06","energia":2143341.0,"servicios":2256057.6,"centros":{"MIECPP72":714447.0,"MISAMG72":952596.0,"MISASO72":476298.0},"filas":3},{"periodo":"2024-07","energia":1915551.0,"servicios":1992042.6,"centros":{"MIECPP72":638517.0,"MISAMG72":851356.0,"MISASO72":425678.0},"filas":3},{"periodo":"2024-08","energia":1613763.0,"servicios":1698853.2,"centros":{"MIECPP72":537921.0,"MISAMG72":717228.0,"MISASO72":358614.0},"filas":3},{"periodo":"2024-09","energia":1429137.0,"servicios":1539198.6,"centros":{"MIECPP72":476379.0,"MISAMG72":635172.0,"MISASO72":317586.0},"filas":3},{"periodo":"2024-10","energia":1571103.0,"servicios":1653849.6,"centros":{"MIECPP72":523701.0,"MISAMG72":698268.0,"MISASO72":349134.0},"filas":3},{"periodo":"2024-11","energia":1629207.0,"servicios":1711953.6,"centros":{"MIECPP72":543069.0,"MISAMG72":724092.0,"MISASO72":362046.0},"filas":3},{"periodo":"2024-12","energia":1403001.0,"servicios":1484937.6,"centros":{"MIECPP72":467667.0,"MISAMG72":623556.0,"MISASO72":311778.0},"filas":3},{"periodo":"2025-01","energia":1145907.0,"servicios":1225503.6,"centros":{"MIECPP72":381969.0,"MISAMG72":509292.0,"MISASO72":254646.0},"filas":3},{"periodo":"2025-02","energia":1690884.0,"servicios":1769895.6,"centros":{"MIECPP72":563628.0,"MISAMG72":751504.0,"MISASO72":375752.0},"filas":3},{"periodo":"2025-03","energia":1239705.0,"servicios":1331811.6,"centros":{"MIECPP72":413235.0,"MISAMG72":550980.0,"MISASO72":275490.0},"filas":3},{"periodo":"2025-04","energia":1494414.0,"servicios":1574010.6,"centros":{"MIECPP72":498138.0,"MISAMG72":664184.0,"MISASO72":332092.0},"filas":3},{"periodo":"2025-05","energia":1114029.0,"servicios":1201383.6,"centros":{"MIECPP72":371343.0,"MISAMG72":495124.0,"MISASO72":247562.0},"filas":3},{"periodo":"2025-06","energia":1283886.0,"servicios":1367307.6,"centros":{"MIECPP72":427962.0,"MISAMG72":570616.0,"MISASO72":285308.0},"filas":3},{"periodo":"2025-07","energia":1107135.0,"servicios":1190560.2,"centros":{"MIECPP72":369045.0,"MISAMG72":492060.0,"MISASO72":246030.0},"filas":3},{"periodo":"2025-08","energia":1551717.0,"servicios":1638063.6,"centros":{"MIECPP72":517239.0,"MISAMG72":689652.0,"MISASO72":344826.0},"filas":3},{"periodo":"2025-09","energia":1431000.0,"servicios":1535166.6,"centros":{"MIECPP72":477000.0,"MISAMG72":636000.0,"MISASO72":318000.0},"filas":3},{"periodo":"2025-10","energia":1772991.0,"servicios":1833102.6,"centros":{"MIECPP72":590997.0,"MISAMG72":787996.0,"MISASO72":393998.0},"filas":3},{"periodo":"2025-11","energia":1855350.0,"servicios":2134476.6,"centros":{"MIECPP72":618450.0,"MISAMG72":824600.0,"MISASO72":412300.0},"filas":3},{"periodo":"2025-12","energia":1749807.0,"servicios":1881963.6,"centros":{"MIECPP72":583269.0,"MISAMG72":777692.0,"MISASO72":388846.0},"filas":3},{"periodo":"2026-01","energia":1568961.0,"servicios":1647522.6,"centros":{"MIECPP72":522987.0,"MISAMG72":697316.0,"MISASO72":348658.0},"filas":3},{"periodo":"2026-02","energia":1513485.0,"servicios":1573596.6,"centros":{"MIECPP72":504495.0,"MISAMG72":672660.0,"MISASO72":336330.0},"filas":3},{"periodo":"2026-03","energia":1946214.0,"servicios":2123010.6,"centros":{"MIECPP72":648738.0,"MISAMG72":864984.0,"MISASO72":432492.0},"filas":3},{"periodo":"2026-04","energia":1436796.0,"servicios":1496907.6,"centros":{"MIECPP72":478932.0,"MISAMG72":638576.0,"MISASO72":319288.0},"filas":3},{"periodo":"2026-05","energia":2141550.0,"servicios":2201661.6,"centros":{"MIECPP72":713850.0,"MISAMG72":951800.0,"MISASO72":475900.0},"filas":3},{"periodo":"2026-06","energia":2072286.0,"servicios":2236799.4,"centros":{"MIECPP72":690762.0,"MISAMG72":921016.0,"MISASO72":460508.0},"filas":3},{"periodo":"2026-07","energia":1814544.0,"servicios":1971237.0,"centros":{"MIECPP72":604848.0,"MISAMG72":806464.0,"MISASO72":403232.0},"filas":3},{"periodo":"2026-08","energia":1874718.0,"servicios":1973079.6,"centros":{"MIECPP72":624906.0,"MISAMG72":833208.0,"MISASO72":416604.0},"filas":3},{"periodo":"2026-09","energia":1795077.0,"servicios":1894136.1,"centros":{"MIECPP72":598359.0,"MISAMG72":797812.0,"MISASO72":398906.0},"filas":3}];
const pedidos=[[1, "Calidad", "Servicios y novedades por sede", "Parcial", "14/12/2026", "Autoevaluaciones y consulta de capacidad. Verificar estado actual de hospitalización y Psicología.", "3, 6"], [2, "Calidad", "Indicadores de calidad y acceso", "Utilizable", "Noviembre parcial", "Seguimiento institucional. Los tiempos de espera por sede requieren agenda local.", "3, 4"], [3, "Talento Humano", "Planta por cargo y sede", "Parcial", "2024 y 2026", "Las hojas 2024 y 2026 identifican vigencia. La tercera no acredita 2025. Faltan horas disponibles.", "3, 6"], [4, "Talento Humano", "Costo mensual de personal", "Parcial", "Septiembre", "La proyección anual se mantiene separada de la mano de obra reportada por Costos.", "5, 7"], [5, "Costos", "Costo por centro y servicio", "Parcial", "30/09/2026", "33 meses conciliados. Verificar distribución secundaria y la agrupación de urgencias y observación.", "5, 7"], [6, "Sistemas TIC", "Registros de atención y diagnósticos", "Parcial", "30/09/2026", "33 bases identificadas, 30 en las series. Revisar cuarto trimestre de 2024 y tablas ausentes.", "3, 4"], [7, "Comercial y Mercadeo", "Contratos y tarifas por pagador", "Parcial", "09/12/2026", "Se observa el panorama comercial. Faltan vigencia por acuerdo, tarifas y liquidación.", "6, 7"], [8, "Facturación", "Facturas y controles de servicios", "Utilizable", "31/10/2026", "34 hojas. Usar cabecera una vez por documento. Mantener separados controles ESE y facturas CEO.", "5, 7"], [9, "Cuentas Médicas", "Glosas y devoluciones", "Antecedente", "26/03/2026", "Dos versiones del mismo control histórico del CAIMI. Falta completar cobertura de red y corte.", "5"], [10, "Contabilidad", "Estados financieros y notas", "Utilizable", "30/09/2026", "Comparativo institucional en pesos. Requiere soporte de asignación para lectura por sede.", "5"], [11, "Presupuesto", "Ejecución de ingresos y gastos", "Utilizable", "31/10/2026", "Se verifican cierres y acumulados. No se acredita una partida específica de inversión.", "5, 7"], [12, "Tesorería", "Recaudo mensual por pagador", "Por verificar", "Sin confirmar", "Ubicar aplicaciones por pagador. Los saldos de cartera no miden pagos.", "5, 7"], [13, "Cartera", "Saldos por pagador y edad", "Utilizable", "31/10/2026", "Tres cortes. Se excluye copia. Mantener aparte el saldo sin centro.", "5"], [14, "Planeación", "Proyectos y plan de red", "Por verificar", "Sin confirmar", "Contrastar alternativas con proyectos aprobados y recursos ya comprometidos.", "1, 6, 8"], [15, "Subtécnica", "Programación y turnos", "Parcial", "Ene–jun 2026", "El agendamiento muestra citas cumplidas e incumplidas. Validar turnos, horas reales y disponibilidad después de junio. Ver Acceso y #metodo.", "3, 6"], [16, "Subtécnica", "Remisiones y atención pendiente", "Parcial", "Jul 2025 a jun 2026", "Referencia de urgencias del CAIMI. Faltan el desenlace, los cortes posteriores, la consulta ambulatoria y las otras sedes. Ver Acceso y #ficha.", "4, 6"], [17, "Biomédica", "Equipos y disponibilidad", "Antecedente", "23/10/2026", "Actualización requerida solo para novedades y disponibilidad de equipos de interés.", "3, 6"], [18, "Almacén", "Consumos valorizados no cubiertos", "En reserva", "30/09/2026", "Complemento condicionado. Primero conciliar los consumos incluidos en Costos.", "5, 7"], [19, "Activos Fijos", "Activos y depreciación no cubiertos", "En reserva", "30/09/2026", "Complemento condicionado. Corroborar la depreciación incluida antes de añadir rubros.", "5, 7"], [20, "Mantenimiento e Infraestructura", "Espacios y uso de la capacidad", "Parcial", "14/12/2026", "El REPS describe capacidad registrada. Verificar uso, planos y disponibilidad física.", "3, 6"]],textoContrato=[[1, "Alistamiento", "Realizar el alistamiento y validar con la supervisión el alcance y las unidades funcionales objeto de análisis, el cronograma, las fuentes prioritarias, los responsables institucionales y la matriz de requerimiento de información.", "#contrato, #ruta y #metodo. Hoja Solicitudes.", "Confirmar con supervisión las siete sedes, los responsables y el calendario."], [2, "Auditoría", "Auditar, depurar y documentar las fuentes institucionales suministradas oportunamente por la E.S.E., verificando períodos, calidad, completitud, consistencia y trazabilidad. La actividad no comprende la reconstrucción de bases inexistentes o no entregadas.", "#metodo y #fuentes. Series de apoyo, controles de consistencia y cobertura.", "Aclarar códigos, períodos faltantes y filtros de extracción por sistema."], [3, "Caracterización", "Caracterizar comparativamente las unidades objeto de análisis de la red en sus dimensiones asistencial, epidemiológica, operativa, financiera, territorial y de capacidad instalada, mediante fichas gerenciales construidas con la información disponible; esta actividad no constituye una auditoría exhaustiva de cada servicio o sede.", "#ficha, #red, #oferta y #bi. Perfiles, demografía y estados institucionales.", "Verificar horas, turnos, producción efectiva y correspondencias entre sedes y centros."], [4, "Demanda", "Analizar el perfil epidemiológico y la información RIPS/CIE-10, incluyendo las principales condiciones y episodios, recurrencia, estacionalidad, demanda, remisiones y brechas de resolutividad, con el nivel de detalle que permita la información disponible y que resulte suficiente para soportar decisiones de red y oportunidades para el CAIMI.", "#ficha y #metodo. Hojas Acceso, Perfiles, CUPS y CIE-10.", "Ampliar las remisiones ambulatorias y confirmar el desenlace de las solicitudes."], [5, "Finanzas", "Realizar el análisis económico-financiero institucional y por unidad funcional, integrando producción, facturación, glosas, costos directos e indirectos, costo unitario y resultado gerencial cuando exista trazabilidad suficiente, aplicando como metodología base el costeo por absorción utilizado por la E.S.E.", "#bi, #finanzas y #costos. Resultados de la ESE y costos previos al reparto.", "Conciliar la cápita, las glosas, la distribución secundaria y la producción por unidad funcional."], [6, "Mercado y habilitación", "Realizar una prefactibilidad documental de mercado y habilitación para las oportunidades que resulten seleccionadas, considerando, según la información disponible, pagadores/EPS, oferta competidora, REPS, infraestructura, talento humano, equipos, interdependencias, CAPEX de referencia y tiempos estimados. Esta actividad no incluye negociación directa con EPS, estudios de mercado primario ni certificación formal de habilitación.", "#piloto, #oferta y #nota. Alternativas y condiciones documentales.", "Verificar pagadores, oferta comparable, habilitación, recursos e inversión inicial."], [7, "Modelación", "Elaborar ejercicios de modelación financiera de prefactibilidad para las oportunidades que resulten priorizadas, siempre que la información disponible y validada permita realizar estimaciones razonables. Según corresponda, los ejercicios podrán incorporar ingresos esperados, estructura de costos, margen de contribución, punto de equilibrio y escenarios básicos de sensibilidad. El número y nivel de detalle de los modelos dependerán de la suficiencia, calidad y trazabilidad de la información disponible dentro del plazo contractual.", "#nota, #costos y #energia. Modelos ilustrativos en Nota EPS y Solar.", "Sustituir ejemplos por cifras validadas de demanda, costos, remuneración y capacidad."], [8, "Portafolio", "Estructurar un portafolio priorizado de oportunidades para el CAIMI con base en los resultados obtenidos, señalando su nivel de viabilidad, principales condiciones de implementación y recomendaciones generales. El número final de oportunidades incluidas dependerá de la evidencia disponible y de los filtros técnicos y financieros aplicados; no existe obligación de recomendar un número mínimo de servicios ni de incluir alternativas que no cuenten con sustento suficiente.", "#piloto y #ruta. Portafolio asistencial condicionado. El piloto solar se analiza por separado.", "Aprobar solo opciones respaldadas por evidencia de capacidad, seguridad y efecto neto en la red."], [9, "Entrega", "Entregar el paquete final de consultoría compuesto por informe consolidado, presentación ejecutiva, matriz de trazabilidad, hoja de ruta general de implementación y los anexos técnicos y financieros que soporten los análisis efectivamente desarrollados. Cuando resulte pertinente y viable con la información disponible, se incorporarán archivos Excel de soporte y/o un tablero gerencial básico en Excel o herramienta equivalente, junto con la socialización institucional de los resultados.", "#entregables, #contrato y #ruta. Informe, presentación, hoja de ruta, matriz y anexos.", "Documentar revisión institucional, entrega y socialización."]];
const jump=(to,h,t)=>`<a class="vjump" href="#${to}"><i>${icon(nav.find(x=>x[1]===to)?.[2]||'arrow-right')}</i><div><strong>${h}</strong><small>${t}</small></div>${icon('arrow-right')}</a>`;
function highlights(){
 return `<div class="vfocus">${[['ficha','Perfil asistencial','14 sedes','Condiciones CIE-10 y episodios'],['bi','BI financiero','Resultados','Presupuesto, cartera y PyG'],['costos','Costos hospitalarios','Simulador','Centros, consumo y capacidad'],['piloto','Piloto CAIMI','Oferta 2027','Especialidades y procedimientos'],['energia','El Caguán','Energía solar','Gasto, ahorro y recuperación']].map(([to,h,n,t],j)=>`<a href="#${to}" class="vcard theme${j}"><span>${icon(nav.find(y=>y[1]===to)[2])}${n}${icon('arrow-up-right')}</span><b>${h}</b><small>${t}</small></a>`).join('')}</div>`+
 box('Decisiones para la vigencia 2027','Portafolio, costos y capacidad instalada',`<div class="pair">${jump('nota','Preparar una nota técnica','Comparar la demanda con la capacidad y modelar la forma de pago.') }${jump('metodo','Verificar la información de Índigo','Desde la agenda hasta el reconocimiento y el recaudo.')}</div>`)
}
const vv={solyear:0,program:0,mode:0,service:3,example:{},solar:{},eps:{},checks:{}};
const price=v=>v==null?'ND':cash(v),n2=v=>fmt(v,2),vpercent=v=>fmt(v,1)+' %';
const tagrow=(a,n=0)=>`<div class="vhigh">${a.map(([label,value,sub],j)=>`<div class="vhi theme${(j+n)%5}"><small>${label}</small><b>${value}</b><span>${sub}</span></div>`).join('')}</div>`;
const optV=(k,options)=>`<div class="tabs vopts">${options.map((t,i)=>`<button class="${i===vv[k]?'active':''}" data-vsel="${k}" data-key="${i}" aria-pressed="${i===vv[k]}">${t}</button>`).join('')}</div>`;
const resource=(h,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="link">${h} ${icon('external-link')}</a>`;
const vbar=(items,limit)=>`<div class="vbars">${items.map(([k,n,txt],i)=>`<div><small>${k}</small><div><i style="width:${100*Math.min(n/limit,1)}%"></i></div><b>${txt}</b></div>`).join('')}</div>`;
const stampV=(h,d)=>`<div class="vstamp"><strong>${h}</strong><p>${d}</p></div>`;
const vhelp=(h,d,items)=>box(h,d,items.map(([h,t],i)=>item(String(i+1).padStart(2,'0'),h,t)).join(''));
function v2downloads(){return box('Complementos de la versión 2','20 de diciembre de 2026 · Datos de apoyo y criterios de decisión',`<div class="pair">${stampV('Series de apoyo','Datos agregados por sede, diagnósticos, procedimientos y energía para reproducir los análisis.') }${stampV('Fichas de decisión','El análisis actualizado incluye remisiones históricas de Urgencias y agendamiento. Las solicitudes 15 y 16 ya tienen cobertura parcial.')}</div><div class="actions">${download('series-de-apoyo.zip','Series CSV')}${download('decisiones.xlsx','Decisiones en Excel')}${link('metodo','Fuentes y método')}</div>`)}
const vsettings={
 solar:[['kwh','Consumo anual medido · kWh',0.01,1e9],['unit','Cargo evitable · COP/kWh',.01,1e6],['power','Potencia estimada · kWp',.01,1e5],['yield','Producción neta · kWh/kWp al año',.01,8760],['self','Autoconsumo simultáneo · %',0,100],['capex','Costo instalado · COP',.01,1e12],['maint','Operación anual · COP',0,1e11]],
 eps:[['pop','Población asignada',1,1e8,1],['eligible','Población susceptible',1,1e8,1],['prob','Probabilidad de uso · %',0,100],['freq','Servicios por usuario que utiliza',1,1e4],['capacity','Cupos efectivos del período',0,1e8,1],['term','Plazo del acuerdo · meses',2,120,1],['period','Revisión cada cuántos meses',1,119,1],['tar','Tarifa neta por evento · COP',0,1e10],['var','Costo variable directo · COP',0,1e10],['fixed','Costo fijo adicional del período · COP',0,1e12]]
};
const vfields=t=>t==='eps'&&vv.mode===1?vsettings.eps.map(v=>v[0]==='tar'?['tar','Cápita adicional del período · COP',0,1e12]:v):vsettings[t];
function vform(t){
 const d=vv[t];
 return `<form class="vform" data-vform="${t}"><div class="vinputs">${vfields(t).map(([k,h,min,max,step])=>`<label>${h}<input name="${k}" type="number" inputmode="${step?'numeric':'decimal'}" min="${min}" max="${max}" step="${step||'any'}" placeholder="Sin dato" value="${esc(d[k]??'')}" required></label>`).join('')}</div><div class="actions"><button class="primary" type="submit">${icon('calculator')}Calcular</button><button type="button" class="secondary" data-vexample="${t}">Probar ejemplo</button><button type="button" class="btnlink" data-vreset="${t}">Limpiar</button></div><p class="fine">Los campos se conservan en esta pestaña. El ejemplo usa supuestos ficticios y se puede editar.</p></form>`
}
const vout=(h,s)=>`<section class="box">${line(h,s)}<div id="vresult" aria-live="polite"></div></section>`;
function refreshV2(){
 const form=$('.vform');if(!form)return;
 let t=form.dataset.vform;const r=$('#vresult');const a=vv[t]=Object.fromEntries(new FormData(form));const data=Object.fromEntries(Object.entries(a).map(([k,v])=>[k,+v]));
 if(!form.checkValidity()){r.innerHTML=stampV('Faltan supuestos válidos','Complete los campos con datos dentro de los límites o utilice el ejemplo para explorar el cálculo.')+fine(t==='solar'?'El costo contabilizado no contiene los kWh ni la proporción de consumo diurno.':'La población elegible requiere soporte del acuerdo con la EPS. No sustituya esa cifra por las atenciones RIPS.');return}
 if(t==='eps'&&(data.eligible>data.pop||data.period>=data.term)){r.innerHTML=note('Revise los denominadores.','La población susceptible no puede superar la asignada. El intervalo de seguimiento debe ser menor que la duración del acuerdo.','warn');return}
 r.innerHTML=`<p class="vflag">${vv.example[t]?'Ejemplo ilustrativo · Valores hipotéticos':'Simulación del usuario · Por validar'}</p>`+(t==='solar'?simSolar(data):simEps(data))+`<div class="actions"><button class="btnlink" type="button" data-vsave="${t}">${icon('download')}Exportar supuestos y resultados</button></div>`
}
function simSolar({kwh,unit,power,yield:y,self,capex,maint}){
 const output=power*y,q=Math.min(kwh,output*self/100),avoid=q*unit,net=avoid-maint;
 return `<div class="vtotal">Ahorro anual neto estimado<strong>${price(net)}</strong>${net>0?'Recuperación simple en '+n2(capex/net)+' años':'Sin recuperación simple positiva'}</div>`+
 table(['Concepto','Resultado'],[['Energía anual generada',n2(output)+' kWh'],['Autoconsumo acotado',n2(q)+' kWh'],['Energía sin valorar',n2(output-q)+' kWh'],['Cobertura del consumo',vpercent(100*q/kwh)],['Ahorro bruto anual',price(avoid)],['Ahorro neto anual',price(net)],['Retorno simple',net>0?n2(capex/net)+' años':'No calculable']])+
 fine('Sensibilidad a la generación con cargo y autoconsumo constantes.')+table(['Generación','Neto anual','Retorno simple'],[.8,1,1.2].map(m=>{let n=unit*Math.min(kwh,output*m*self/100)-maint;return [vpercent(m*100),price(n),n>0?n2(capex/n)+' años':'ND']}))+
 fine('Autoconsumo limitado al consumo anual. Se excluyen cargos fijos, excedentes, incentivos, financiación y reposiciones. Verifique coincidencia horaria y vida útil antes de invertir.')
}
function solar(){
 const y=2026-vv.solyear,ar=energiaData.filter(a=>a.periodo.startsWith(String(y))),sum9=yr=>energiaData.filter(x=>x.periodo.startsWith(String(yr))&&+x.periodo.slice(-2)<=9).reduce((n,a)=>n+a.energia,0);
 const comps=[2026,2025,2024].map(sum9),mx=Math.max(...ar.map(x=>x.energia));
 const graph=`<div class="vsolarplot">${ar.map((x,i)=>`<div><b>${x.filas?n2(x.energia/1e6):'ND'}</b><span><i style="height:${100*x.energia/mx}%"></i></span><small>${months[i]}</small></div>`).join('')}</div>`;
 return top('Energía solar en El Caguán','Piloto de eficiencia · Puesto de salud de la red ampliada',link('costos','Costos por centro'))+
 tagrow([['Energía · Ene–sep 2026',price(comps[0]),'Gasto atribuido al proveedor'],['Variación ante 2025',pct(comps[0],comps[1]),'Mismos nueve meses'],['Servicios públicos',price(17117951.10),'Energía y otros servicios'],['Participación eléctrica',vpercent(100*comps[0]/17117951.1),'Sobre servicios públicos']],4)+
 `<div class="split">${box('Registro mensual de energía','Millones de COP · '+y,graph+fine('Escala ajustada al año elegido. Febrero de 2024 sin registro del proveedor. Los valores contabilizados pueden acumular varios períodos.'),optV('solyear',[2026,2025,2024]))}${box('Cortes equivalentes','Enero a septiembre de cada año',vbar(comps.map((v,j)=>[2026-j,v,price(v)]),Math.max(...comps))+fine('El monto de 2024 suma los importes disponibles. Para comparar tarifas se requieren facturas y lecturas de medidor.')+stampV('Decisión propuesta','Avanzar al estudio de carga y cubierta. Reservar la decisión de compra hasta contar con mediciones y cotización.'))}</div>`+
 box('Detalle por centro de costo','COP · '+y+' · Gastos generales, proveedor de energía',table(['Mes','MIECPP72','MISAMG72','MISASO72','Energía','Serv. públicos'],ar.map((v,i)=>[months[i],...['MIECPP72','MISAMG72','MISASO72'].map(z=>v.filas?price(v.centros[z]):'ND'),v.filas?price(v.energia):'ND',price(v.servicios)]))+fine('Fuente de Costos, hoja Sheet. Cuentas 73130206, 73100206 y 73120206, filtradas por Electrificadora del Huila. Energía ya forma parte de servicios públicos. No se suman ambas columnas.'),exportBtn())+
 `<div class="pair">${box('Autoconsumo fotovoltaico','Prefactibilidad en COP · Montos antes de financiación',vform('solar'))}${vout('Ahorro y recuperación','Estimación anual · Sin remuneración de excedentes')}</div>`+
 vhelp('Condiciones para realizar el piloto','Cada decisión exige una evidencia distinta',[
 ['Medir y conciliar','Infraestructura y Costos deben conciliar al menos doce meses de facturas con la frontera del puesto, registros por hora, demanda diurna y cargos evitables. Separar consumos de otros inmuebles.'],
 ['Validar el diseño','Solicitar evaluación estructural, área útil, sombras, conexión, protecciones y cargas críticas a profesionales competentes. No suponer respaldo durante cortes de red.'],
 ['Comparar ofertas','Contrastar generación neta proyectada, garantías, mantenimiento, reposiciones, vida útil y costo total. Revisar RETIE y requisitos del operador, conexión y excedentes antes de contratar.'],
 ['Verificar y replicar','Tras la puesta en marcha autorizada, medir generación y autoconsumo mensuales, costo evitado por kWh y continuidad. Ajustar la línea base por actividad y comparar con otras sedes rurales.']])+
 box('Sustento técnico','Autogeneración y evaluación de la carga',normLinks('creg','retie','upme'))
}
const programs=[
 ['Pediatría y Ginecobstetricia','Preparar la conversación con EPS','1.196 consultas','Pediatría · 615 primeras y 581 controles','1.854 consultas','Ginecobstetricia · 983 primeras y 871 controles','976 consultas','Pediatría · solo julio a septiembre',
 'Hay actividad local en ambas especialidades. En Pediatría, 976 de las 1.196 consultas se concentran en el tercer trimestre. Verificar el cambio de oferta antes de extrapolarlo a un año.',
 'Cruzar agendas, horas por especialista, pacientes en espera, remisiones y habilitación vigente. Separar ecografías y otras prestaciones de la consulta. Comprobar la cobertura del acuerdo materno-perinatal.',
 'Preparar una ficha por CUPS y por EPS. Cotizar por separado primera vez y control cuando corresponda. Descontar la cobertura ya contratada y medir el costo adicional de abrir cupos.'],
 ['Procedimientos menores','Delimitar la canasta','878 suturas','AP 865101 / 865102','73 drenajes','AP 861101','86 onicectomías','AP 862701',
 'La sede ya registra actividad. Determinar qué parte se resolvió en urgencias y qué parte podría programarse en atención ambulatoria. Evitar contar un cambio de agenda como actividad adicional.',
 'Delimitar una canasta por CUPS y entorno de prestación. Revisión médica de alcance, condiciones del servicio, equipamiento, insumos, esterilización, recuperación y escalamiento según corresponda.',
 'Contrastar horas reservadas, ejecutadas y pagadas. Reorganizar un bloque solo si mantiene cobertura de urgencias y la prueba económica es favorable. Verificar qué ya cubre la cápita.'],
 ['Salud materna','Fortalecer la ruta','1.854 consultas','AC 890250 / 890350','2.701 ecografías','AP 881431 / 881432','Menos de 10','AP 735301 · asistencia del parto',
 'La declaración de julio contiene atención del parto 1101 y ginecobstetricia 320. Hay una sala de partos y nueve camas de atención del parto registradas. Son capacidades diferentes de un quirófano.',
 'Conciliar partos del libro de sala con nacimientos, hospitalización, RIPS y facturación. Validar ruta materno-perinatal, talento, respaldo neonatal, traslado y respuesta a complicaciones con la ESE.',
 'Evaluar continuidad obstétrica y disponibilidad efectiva de ginecobstetricia. Distinguir parto vaginal de cirugía. No proyectar nacimientos a partir de ecografías o consultas prenatales.'],
 ['Consulta especializada','Contrastar redistribución','3.322 consultas','Medicina Familiar · siete sedes','2.997 consultas','Medicina Interna · siete sedes','0 registros','CAIMI en los cuatro CUPS estudiados',
 'El panorama comercial y la producción observada difieren. En Medicina Interna, las consultas analizadas de las siete sedes se registran en Canaima. Confirmar remisiones, sedes de atención y listas de espera.',
 'Verificar habilitación y agenda para cada especialidad, horas por contrato, apoyo diagnóstico y acceso de los usuarios. Estimar cuántas atenciones nuevas se resolverían sin reducir las actuales.',
 'Comparar una jornada localizada frente al costo de desplazar actividad entre sedes. Incorporar Pediatría y Psicología según uso real y capacidad.'],
 ['Herniorrafias','Estudiar por separado','108 consultas','CAIMI · K40–K46','923 consultas','Siete sedes · K40–K46','0 registros','AP prefijo 53 · CAIMI',
 'Las consultas por hernias dimensionan una señal clínica. No representan solicitudes quirúrgicas, personas únicas ni procedimientos aceptados por una EPS.',
 'Exigir validación de cirugía, anestesia, quirófano, recuperación, dispositivos, esterilización, referencia y demás estándares aplicables. Las seis salas de procedimientos registradas no acreditan quirófanos.',
 'Solicitar la lista depurada de remisiones y esperas por procedimiento. Comparar alternativa de red con inversión, operación y riesgos. Mantener fuera de la oferta inmediata.'],
 ['Apendicectomías','Fuera del piloto','28 consultas','CAIMI · K35–K37','192 consultas','Siete sedes · K35–K37','0 registros','AP 471102 / 471110 · CAIMI',
 'La consulta por apendicitis no acredita una cirugía realizada ni define el volumen trasladable. Esta ruta de urgencia no se modela como una agenda ambulatoria.',
 'Preservar la red de referencia vigente. Antes de reconsiderar, la dirección técnica debe acreditar la capacidad quirúrgica y de urgencias, apoyo diagnóstico, anestesia, recuperación y respaldo continuo.',
 'No ofrecer cupos ni comprometer tarifas. Verificar primero actividad de referencia, tiempos reales y capacidad de resolución de la red.'],
 ['Alta complejidad','Sin sustento de apertura','12 servicios','Declaración CAIMI · julio','6 salas','Procedimientos · diciembre','Sin acreditar','Oferta de alta complejidad en CAIMI',
 'El perfil de riesgo de los usuarios no establece la complejidad habilitada del servicio. Para demostrar actividad histórica se requiere relacionar por fecha el servicio, el REPS, el equipo, el procedimiento y su soporte.',
 'Verificar requisitos por servicio con Calidad y la autoridad competente, incluyendo visita previa si aplica. Evaluar disponibilidad de apoyos, capacidad de rescate, continuidad y referencia de mayor complejidad.',
 'Tratarla como línea de estudio de red. Excluirla del lanzamiento, del volumen base y de la propuesta comercial mientras no exista respaldo verificable.']
];
function piloto(){
 let [name,status,v1,t1,v2,t2,v3,t3,evidence,needs,pay]=programs[vv.program];
 const actions=['Necesidad adicional documentada','Habilitación y soportes por sede','Personal, equipos, espacio y referencia','Pagador, exclusiones y tarifa acordada','Capacidad y economía verificadas','Autorización institucional y control de seguridad'];
 let cur=vv.checks[vv.program]??=new Set();
 return top('Piloto asistencial del CAIMI','Portafolio para evaluar con la ESE y las EPS · Vigencia 2027',link('nota','Construir nota técnica'))+
 box('Orden de evaluación','Seleccione una línea para revisar evidencia, condiciones y decisión.',optV('program',programs.map(p=>p[0]))+
 `<div class="vdecision"><div>${tag(status,vv.program>2?'warn':'teal')}<h2>${name}</h2></div><p>${pay}</p></div>`+
 tagrow([[t1,v1,''],[t2,v2,''],[t3,v3,'']])+fine('Actividad de enero a septiembre de 2026, salvo los cortes de oferta indicados. Las cifras cuentan filas. Los diagnósticos orientan la revisión y no cuantifican casos operables.'))+
 `<div class="pair">${box('Evidencia y límite','Ficha de decisión',stampV('Lo observado',evidence)+stampV('Condiciones por comprobar',needs)+`<div class="actions">${link('ficha','Cruzar CIE-10 y CUPS')}${link('costos','Costear el servicio')}</div>`)}
 ${box('Lista de verificación','Autoevaluación local · No otorga autorización',`<div class="vchecks">${actions.map((a,i)=>`<label><input type="checkbox" data-vcheck="${i}" ${cur.has(i)?'checked':''}>${a}</label>`).join('')}</div><progress id="vprogress" max="6" value="${cur.size}"></progress><p class="fine" id="vcount">${cur.size} de 6 comprobaciones marcadas en la sesión</p><div class="actions"><button class="btnlink" data-vlist>${icon('download')}Guardar lista</button></div>`)}</div>`+
 box('Complejidad y servicio efectivamente prestado','Tres fuentes para una misma pregunta',table(['Fuente','Dónde y cuándo','Lectura admisible'],[
 ['Panorama comercial','14 sedes · 9 dic 2026','La columna de complejidad reporta baja. Contrastar cada servicio con su registro.'],
 ['Novedades REPS · 325','Las Granjas · 2026','Medicina Familiar figura con M. Hay 432 filas AC del par 890263 / 890363 a septiembre.'],
 ['Novedades REPS · 325 y 342','Las Palmas · 2025','M en el formulario de cierre de modalidad de telemedicina. Revisar vigencia por modalidad.'],
 ['Novedades de la sede 34','CAIMI · ago y nov 2026','Psicología y hospitalización de adultos aparecen con B. El formulario no acredita por sí solo la operación.']
 ],3)+fine('Las novedades aportan evidencia documental de complejidad media en la red. Comprobar alcance, modalidad y vigencia antes de atribuir ese nivel a cada prestación. No se identificó soporte suficiente de alta complejidad en el CAIMI.'))+
 box('Presión sobre la red pública','Hospital Universitario Hernando Moncaleano Perdomo · Neiva',`<div class="pair">${stampV('Reporte puntual de diciembre','Neiva al Día informó el 7 de diciembre de 2026 una ocupación de 180 pacientes frente a 123 cupos de urgencias de adultos. Se trata de un corte de prensa, sin una serie validada de censos diarios.') }${stampV('Cómo contrastar la hipótesis','Cruzar censos diarios, solicitudes al CRUE, tiempos de aceptación y destino real por especialidad. Valorar solo casos que la red considere transferibles y con disponibilidad segura.')}</div>`+normLinks('press','habi','habilita'))+
 vhelp('Diseño del piloto','Propuesta sujeta a autorización de la institución',[
 ['Preparación · 0 a 30 días','Verificar por profesional y contrato horas pagadas, consultas, interconsultas, procedimientos y tiempos de apoyo. Validar con Contratación y Talento Humano la afirmación de que el 100 % de los especialistas cobra por hora. Comparar contratos por hora con el total de contratos activos y cruzar las horas pagadas con la producción.'],
 ['Prueba limitada · 31 a 60 días','Si se cumplen todas las condiciones, medir capacidad, uso horario, costo y contribución por actividad. Definir con el comité institucional metas de acceso, calidad y criterios de suspensión.'],
 ['Evaluación · 61 a 90 días','Comparar con la línea base la espera, remisiones resueltas, cancelaciones, retornos, incidentes, gasto total y margen incremental de red. Detener o ajustar ante pérdida de capacidad o seguridad.']])
}
const epsServices=['Medicina Familiar · 890263 / 890363','Medicina Interna · 890266 / 890366','Psicología · 890208 / 890308','Pediatría · 890283 / 890383','Ginecobstetricia · 890250 / 890350','Atención de parto · 735301','Sutura · 865101 / 865102','Drenaje · 861101','Onicectomía · 862701'];
epsServices.push('Pediatría, primera vez · 890283','Pediatría, control · 890383','Ginecobstetricia, primera vez · 890250','Ginecobstetricia, control · 890350');
const epsObs=['0','0','407','1.196','1.854','Menos de 10','878','73','86','615','581','983','871'];
function notaEps(){
 return top('Nota técnica y pago por evento','Decreto 441 de 2022 · Preparación de acuerdos, vigencia 2027',link('piloto','Contrastar portafolio'))+
 box('Servicio y modalidad','Referencia asistencial del CAIMI · Ene–sep 2026',`<div class="vbuttons"><div class="select"><select aria-label="Servicio para la nota" id="epsService">${epsServices.map((t,i)=>`<option value="${i}" ${i===vv.service?'selected':''}>${t}</option>`).join('')}</select>${icon('chevron-down')}</div>${optV('mode',['Evento','Capitación'])}</div>`+
 tagrow([['Servicio seleccionado',epsServices[vv.service].split(' · ')[0],epsServices[vv.service].split(' · ')[1]],['Actividad observada',epsObs[vv.service],vv.service>=5&&vv.service<=8?'Filas AP':'Filas AC'],['Modalidad',vv.mode?'Prospectiva':'Retrospectiva',vv.mode?'Solo para baja complejidad elegible':'Unidad reconocida por evento']])+
 ([3,4].includes(vv.service)?fine('El selector incluye primera vez y control por separado. Use cada CUPS si los valores o tiempos difieren. Cambiar de servicio o modalidad reinicia los supuestos.'):'')+
 fine(vv.mode?'El escenario de cápita es un contraste económico para servicios elegibles de baja complejidad. No propone incluir servicios de mayor complejidad ni cobrar dos veces. Si el pago no cambia, ingrese cero de ingreso adicional.':'Comprobar el CUPS, entorno, tarifa, soporte exigible y exclusión de cualquier paquete o cápita ya reconocida. Las cifras RIPS no son una garantía de volumen.'))+
 `<div class="pair">${box('Supuestos del acuerdo','Población y actividad adicional para el mismo plazo',vform('eps'))}${vout('Ejercicio de prefactibilidad','Cálculo incremental por el período propuesto')}</div>`+
 box('Elementos que debe respaldar la ESE','Ficha de trabajo para 2027 · Pendiente de validación',table(['Componente','Evidencia para concertar con la EPS'],[
 ['Universo y riesgo','Población asignada y susceptible, curso de vida, sexo registrado, territorio, acceso, riesgo, coexistencia de condiciones y severidad. Sustentar la segmentación.'],
 ['Frecuencia y probabilidad','Servicios por usuario durante el plazo y probabilidad de uso. Si corresponde a una RIAS, verificar sus lineamientos y el modelo del pagador.'],
 ['Contenido y valor','Precisar modalidad, CUPS vigente, punto de atención, inclusiones, exclusiones, costos acordados y responsabilidad de cada parte.'],
 ['Seguimiento','Definir periodicidad inferior al plazo del acuerdo. Revisar acceso, calidad, riesgo, ejecución, desviaciones y mecanismos de ajuste.'],
 ['Flujo operativo','Delimitar autorizaciones, referencia, soportes RIPS y FEV, glosas, recaudo y continuidad. Validar versión de catálogo para 2027.']],2)+fine('Art. 2.5.3.4.2.4 del Decreto 780 sustituido por el Decreto 441. En pago prospectivo la nota técnica es obligatoria. En el retrospectivo puede incorporarse. El componente poblacional aplica a ambas modalidades. El ejercicio prepara la decisión y no formaliza el anexo contractual.')+normLinks('decreto','nota','seguimiento','cups'))+
 jump('costos','Verificar el costo unitario','Separar costos absorbidos históricos de los recursos adicionales de la propuesta.')
}
function simEps({pop,eligible,prob,freq,capacity,tar,fixed,var:v,term,period}){
 const exp=eligible*prob/100*freq,qty=Math.min(exp,capacity),rev=vv.mode?tar:qty*tar,cost=qty*v+fixed,res=rev-cost;
 const eq=vv.mode?'No aplica':tar>v?fmt(Math.ceil(fixed/(tar-v)))+' eventos':'Sin margen positivo';
 return `<div class="vtotal">Resultado incremental del período<strong>${price(res)}</strong>${n2(qty)} servicios esperados dentro de capacidad</div>`+
 table(['Variable','Resultado'],[['Demanda esperada',n2(exp)],['Frecuencia por afiliado',fmt(exp/pop,4)],['Exceso de demanda estimado',n2(exp-qty)],['Ingreso incremental',price(rev)],['Costo total adicional',price(cost)],['Resultado del período',price(res)],['Equilibrio',eq],['Seguimiento','Cada '+period+' mes(es)']])+
 fine('Demanda = población susceptible × probabilidad de uso × frecuencia entre usuarios. Las expectativas admiten decimales. Plazo de '+term+' meses. El ejercicio no ajusta riesgo ni constituye oferta.')+
 table(['Uso esperado','Atendible','Resultado'],[.8,1,1.2].map(s=>{let q=Math.min(capacity,exp*s);return [vpercent(s*100),n2(q),price((vv.mode?tar:q*tar)-q*v-fixed)]}))
}
const refsV={
 decreto:['Decreto 441 de 2022 · arts. 2.5.3.4.2.3 y 2.5.3.4.2.4','https://www.minsalud.gov.co/Normatividad_Nuevo/Decreto%20No.%20441%20de%202022.pdf#page=10'],
 nota:['Guía de nota técnica · Ministerio de Salud','https://minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VP/DOA/nota-tecnica-decreto-441-de-2022.pdf'],
 seguimiento:['Resolución 2335 de 2023 · Acuerdos','https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/DIJ/resolucion_no_2335_de_2023.pdf'],
 habi:['Resolución 3100 de 2019 y modificaciones','https://normograma.supersalud.gov.co/compilacion/docs/resolucion_minsaludps_3100_2019.htm'],
 habilita:['Resolución 2080 de 2026 · Revocatoria de la 1732','https://normograma.supersalud.gov.co/compilacion/docs/resolucion_minsaludps_2080_2026.htm'],
 rips:['Resolución 948 de 2026 · RIPS y FEV','https://normograma.supersalud.gov.co/compilacion/docs/resolucion_minsaludps_0948_2026.htm'],
 cups:['Resolución 2706 de 2025 · CUPS','https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/DIJ/resolucion-2706-de-2025.pdf'],
 indigo:['ESE · Modernización de Índigo, 4 dic 2026','https://esecarmenemiliaospina.gov.co/ese-carmen-emilia-ospina-socializa-modernizacion-tecnologica-con-asociaciones-de-usuarios/'],
 creg:['CREG 174 de 2021 · Texto actualizado','https://gestornormativo.creg.gov.co/gestor/entorno/docs/resolucion_creg_0174_2021.htm'],
 retie:['MinEnergía · RETIE y modificaciones','https://minenergia.gov.co/es/misional/energia-electrica-2/reglamentos-tecnicos/reglamento-t%C3%A9cnico-de-instalaciones-el%C3%A9ctricas-retie/'],
 upme:['OMS · Energía en establecimientos de salud','https://www.who.int/publications/i/item/9789240066960'],
 literatura:['Medición del costo en salud · Revisión sistemática','https://pubmed.ncbi.nlm.nih.gov/36600363/'],
 tiempo:['Costeo por tiempo y actividad · Revisión sistemática','https://pubmed.ncbi.nlm.nih.gov/32540239/'],
 press:['Neiva al Día · Reporte del 7 dic 2026','https://www.neivaaldia.com.co/huila-activa-medidas-ante-sobreocupacion-de-hospitales/863']
};
function normLinks(...keys){return `<div class="vlinks">${keys.map(k=>resource(...refsV[k])).join('')}</div>`}
function costoMetodo(){
 return box('Del centro de costo a la prestación','Aplicación propuesta para el CAIMI · Validación con Costos y Contabilidad',
 item('01','Delimitar la atención','Distinguir primera vez, control y procedimiento por CUPS. Conciliar la actividad efectivamente prestada con las agendas y las horas pagadas. Para una prueba en Pediatría, separar las 615 primeras consultas de los 581 controles.')+
 item('02','Medir tiempo y recursos','Para cada recurso, dividir su costo del período entre minutos de capacidad práctica. Multiplicar por el tiempo observado y sumar consumos trazables. Documentar disponibilidad, apoyos y tiempo ocioso por separado. Esta medición sirve para contrastar el costo por hora del simulador.')+
 item('03','Conciliar y decidir','Asignar apoyos mediante inductores verificables, por ejemplo ciclos de esterilización o minutos de sala. Conciliar los totales por unidad funcional y evitar doble asignación. Separar costo absorbido de gasto incremental y descontar la contribución perdida en otras sedes.')+
 fine('La Doctrina Contable Pública de la Contaduría General de la Nación (2020, p. 110) es un antecedente sobre cuentas y unidades funcionales. Confirmar el marco contable y catálogo aplicables al cierre. Las revisiones orientan la medición de tiempos, sin trasladar tarifas ni costos de otros hospitales a la ESE.')+normLinks('literatura','tiempo'),link('metodo','Controles de Índigo'))
}
function metodo(){
 return top('Método, fuentes e Índigo','Trazabilidad de la versión 2 · Uso de reportes institucionales',link('fuentes','Áreas participantes'))+
 box('Flujo propuesto de conciliación','La ESE comunicó la actualización de Índigo el 4 de diciembre. Esta aplicación analiza exportaciones agregadas y funciona sin conexión al sistema clínico.',
 `<div class="vchain">${[['calendar-days','Agenda','Cupos y horas'],['activity','Atención','Sede y CUPS'],['file-text','RIPS y FEV','Servicios y factura'],['coins','Costos','Centro y reparto'],['wallet','Resultado','Glosa y recaudo']].map(([i,a,b])=>`<div>${icon(i)}<b>${a}</b><small>${b}</small></div>`).join('')}</div>`+
 table(['Reporte a concertar con TIC','Llave operativa propuesta','Control pendiente'],[
 ['Agendamiento y turnos','Mes, sede, servicio y bloque horario','Cruzar horas pagadas y operadas, primera vez y control. Diferenciar tiempo clínico, apoyo, disponibilidad y ausencias.'],
 ['Atención, referencia y RIPS','Clave disociada de atención, fecha, sede y tipo de registro','Probar continuidad de códigos y fechas antes y después de la migración. El corte de producción es anterior al comunicado.'],
 ['Facturación y liquidación','Documento, prefijo, pagador y contrato','Una cabecera por factura. Separar controles de capitación. No conciliar dos eventos solo por coincidencia de ingreso.'],
 ['Costos y actividad','Mes, unidad, centro y producción elegible','Validar catálogo de correspondencias, reparto secundario, servicios de apoyo compartidos y bases de distribución.'],
 ['Cartera, glosas y pagos','Documento de cobro, movimiento, concepto y fecha','Separar saldo y flujo. Comparar universos al mismo corte y documentar diferencias.']],3)+fine('Esquema lógico por validar con TIC. Los nombres de campos se ajustan a los reportes existentes. No se requieren conexiones, permisos ni datos personales en esta aplicación.')+normLinks('indigo','rips','cups'))+
 `<div class="pair">${box('Referencia y contrarreferencia','Urgencias CAIMI · Julio de 2025 a junio de 2026',table(['Estado en el reporte','Filas'],[['Aceptado','1.092'],['Cancelado','329'],['Urgencia vital','74'],['Total','1.495']])+fine('1.422 identificadores distintos. Solo 32 filas tienen contenido en contrarreferencia. El estado no demuestra atención efectiva. No extrapolar a consulta ambulatoria.'),exportBtn())}
 ${box('Agenda del CAIMI','Primer semestre de 2026 · Reporte de agendamiento',table(['Concepto','Citas'],[['Agendadas','5.290'],['Cumplidas','4.230'],['Incumplidas','1.060'],['Incumplimiento','20,0 %']])+fine('Incluye 220 de 259 citas cumplidas de Pediatría en mayo–junio. Confirmar cobertura por especialidad y período. No usar esta proporción como ausentismo del especialista.'),exportBtn())}</div>`+
 box('Normas y referencias','Consulta documental · 20 de diciembre de 2026',stampV('Prestación y habilitación','La Resolución 2080 de 2026 revocó la 1732. Contrastar la Resolución 3100 y sus modificaciones con el REPS al momento de ofertar. Revisar el catálogo de procedimientos y las reglas aplicables para la vigencia 2027.')+normLinks('habi','habilita','rips','cups')+
 stampV('Contratación y producción','El Decreto 441 regula los acuerdos de voluntades. El documento F23 de la ESE corresponde a la guía ministerial de nota técnica. Para costos se considera la metodología institucional F11 y la conciliación por centro.')+normLinks('decreto','nota','seguimiento')+
 stampV('Energía','La selección del piloto requiere verificar conexión, medición, condiciones técnicas, sitio y cotizaciones actualizadas. Revisar el RETIE y las disposiciones aplicables en la fecha de diseño.')+normLinks('upme','creg','retie'))+
 note('Alcance de los simuladores.','Los ejemplos se calculan en el navegador. No se transmiten los supuestos. Cada módulo usa sus propios filtros, indicados en su encabezado. Para conservar una prueba, exporte los resultados antes de cerrar la pestaña.')
}
document.addEventListener('input',e=>{
 if(e.target.closest('.vform'))refreshV2()
});
document.addEventListener('submit',e=>{
 if(e.target.matches('.vform')){e.preventDefault();refreshV2();$('#vresult').scrollIntoView({block:'center'})}
});
document.addEventListener('change',e=>{
 if(e.target.id==='epsService'){vv.service=+e.target.value;vv.eps={};vv.example.eps=false;render();$('#epsService').focus({preventScroll:true})}
 if(e.target.dataset.vcheck!==undefined){const checks=vv.checks[vv.program],i=+e.target.dataset.vcheck;if(e.target.checked)checks.add(i);else checks.delete(i);$('#vprogress').value=checks.size;$('#vcount').textContent=checks.size+' de 6 comprobaciones marcadas en la sesión'}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const {vsel:k,key,vreset:reset,vexample:ex,vsave:t,vlist}=el.dataset;
 if(k){
  if(k==='mode'&&vv.mode!==+key){vv.eps={};vv.example.eps=false}
  vv[k]=+key;render();$(`[data-vsel="${k}"][data-key="${key}"]`)?.focus({preventScroll:true})
 }
 if(reset||ex){
  const name=reset||ex, example=name==='solar'?[18000,800,10,1400,80,43000000,700000]:[12000,2400,35,1.6,1000,12,3,vv.mode?50000000:90000,40000,17500000];
  vv[name]=reset?{}:Object.fromEntries(vfields(name).map(([k],i)=>[k,example[i]]));vv.example[name]=!!ex;render();$('.vform input').focus({preventScroll:true})
 }
 if(t){
 const rows=[['Estudio',t==='solar'?'El Caguán':epsServices[vv.service]],['Tipo',vv.example[t]?'Ejemplo ilustrativo editable':'Hipótesis sin validar'],['Modalidad',t==='solar'?'Autoconsumo':vv.mode?'Capitación':'Evento'],...vfields(t).map(([k,d])=>[d,vv[t][k]]),...$$('#vresult tr').map(r=>[...r.cells].map(c=>c.innerText))];csvFile(rows,t)
 }
 if(vlist!==undefined)csvFile([['Alternativa',programs[vv.program][0]],['Uso','Lista de trabajo sin autorización institucional'],...$$('.vchecks label').map(l=>[l.innerText,l.querySelector('input').checked?'Marcado':'Pendiente'])],'piloto')
});

const filtroFuentes={area:'',estado:'',actividad:''};
function seguimientoFuentes(){
 const {area,estado,actividad}=filtroFuentes;
 const pick=(k,n,options)=>`<label>${n}<select data-vfilter="${k}" id="f_${k}"><option value="">Ver todo</option>${options.map(x=>`<option ${String(x)===filtroFuentes[k]?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
 const rows=pedidos.filter(r=>(!area||r[1]===area)&&(!estado||r[3]===estado)&&(!actividad||r[6].split(/,\s*/).includes(actividad)));
 const options=i=>[...new Set(pedidos.map(r=>r[i]))].sort((a,b)=>a.localeCompare(b,'es'));
 return `<div id="vpedidos">${box('Seguimiento de 17 áreas','18 solicitudes iniciales y dos complementos condicionados',
 `<div class="vfilters">${pick('area','Área',options(1))}${pick('estado','Uso al corte',options(3))}${pick('actividad','Actividad',Array.from(new Set(pedidos.flatMap(r=>r[6].split(/,\s*/)))).sort())}<button class="btnlink" data-vclear>Quitar filtros</button></div>`+
 `<p role="status" class="fine">${rows.length} de 20 solicitudes${actividad?' · '+esc(activities[+actividad-1][0]):''}</p>`+
 (rows.length?table(['N.º','Área y solicitud','Uso','Corte','Qué verificar','Actividad'],rows.map(([n,a,t,u,c,f,k])=>[n,`<b>${esc(a)}</b><br>${esc(t)}`,tag(u,u==='Utilizable'?'teal':u==='Parcial'?'warn':'gray'),esc(c),esc(f),esc(k)]),6):stampV('Sin coincidencias','Pruebe otra combinación o quite los filtros.'))+fine('La matriz del 18 de diciembre se complementa con las fichas de decisión. Los números 18 y 19 se solicitan solo si quedan vacíos tras conciliar Costos. Consulte en Contrato y alcance las nueve actividades, incluidas las que se acreditan mediante soportes de gestión.'),rows.length?exportBtn():'')} </div>`
}
document.addEventListener('change',e=>{
 const opt=e.target.dataset.vfilter;
 if(!opt)return;
 filtroFuentes[opt]=e.target.value;$('#vpedidos').outerHTML=seguimientoFuentes();$('#f_'+opt).focus({preventScroll:true})
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-vactivity],[data-vclear]');if(!el)return;
 Object.assign(filtroFuentes,{area:'',estado:'',actividad:el.dataset.vactivity||''});
 if(el.dataset.vactivity){window.addEventListener('hashchange',()=>$('#vpedidos')?.scrollIntoView(),{once:true});gotoPage('fuentes')}
 else{$('#vpedidos').outerHTML=seguimientoFuentes();$('#f_area').focus({preventScroll:true})}
});


const pages={bi:()=>window.biFinanciero(),costos:()=>window.costosHospitalarios()+costoMetodo(),ficha:()=>window.fichaRips(),energia:solar,piloto:piloto,nota:notaEps,metodo:metodo,resumen:overview,red,rips,oferta,finanzas,portafolio:portfolio,simulador:simulator,ruta,contrato,fuentes,entregables};
const renderNav=()=>$('#nav').innerHTML=nav.map(([g,id,ic,title])=>(g?`<div class="navlabel">${g}</div>`:'')+`<a class="navitem" href="#${id}" ${id===ui.page?'aria-current="page"':''}>${icon(ic)}${title}</a>`).join('');
function render(){
 tabno=0;
 $('#view').innerHTML=pages[ui.page]()+`<footer class="foot"><span>CAIMI · Contrato 1048 de 2026</span><span>Insumos · 18 dic 2026    /    Versión 2 · 20 dic 2026</span></footer>`;
 if(['bi','costos'].includes(ui.page))window.activarFinanzas?.();if(ui.page==='ficha')window.activarFichaRips?.();if(ui.page==='resumen'||ui.page==='rips')draw();if(ui.page==='simulador')calculate();if(['energia','nota'].includes(ui.page))refreshV2()
}
function toggle(flag){document.body.classList.toggle('open',flag);$('#menu').setAttribute('aria-expanded',String(flag));$('#veil').hidden=!flag;$('#menu').setAttribute('aria-label',flag?'Cerrar menú':'Abrir menú')}
function route(){
 ui.page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'resumen';
 document.title=nav.find(x=>x[1]===ui.page)[3]+' | CAIMI · Fase II';toggle(false);renderNav();render();if(innerWidth>1115){const side=$('#sidebar'),cur=$('#nav a[aria-current]');if(cur.offsetTop<side.scrollTop||cur.offsetTop+cur.offsetHeight>side.scrollTop+side.clientHeight)side.scrollTop=cur.offsetTop-side.clientHeight/2;}window.scrollTo(0,0);$('#principal').focus({preventScroll:true})
}
function show(title,body,wide=false){$('#dtitle').textContent=title;$('#modal').classList.toggle('wide',wide);$('#bodymodal').innerHTML=body;$('#modal').showModal()}
function csvFile(rows,title){
 const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n');
 const href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
 a.href=href;a.download='CAIMI_'+title+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),5000)
}
function exportTable(root){csvFile([...root.querySelectorAll('tr')].filter(r=>!r.hidden).map(r=>[...r.cells].map(c=>c.innerText.trim())),ui.page)}
function gotoPage(dest){if(dest===ui.page){render();window.scrollTo(0,0)}else location.hash=dest}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.tagName!=='SELECT'||!['metric','cal','site','unit','interval'].includes(el.id))return;
 const v=+el.value;
 if(el.id==='metric'){ui.metric=[0,1,2,3,4,5,6,12][v];ui.skip.clear()}
 else if(el.id==='cal')ui.cal=2026-v;
 else ui[el.id==='unit'?'site':el.id]=v;
 const id=el.id;render();$('#'+id)?.focus({preventScroll:true})
});
document.addEventListener('input',e=>{
 if(e.target.id==='q'){
  const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  let n=0;$$('tbody tr').forEach(row=>{row.hidden=!clean(row.cells[0].textContent).includes(clean(e.target.value));if(!row.hidden)n++});$('#count').textContent=n+' indicadores'
 }
 if(e.target.closest('#scenario'))calculate()
});
document.addEventListener('submit',e=>{if(e.target.id==='scenario'){e.preventDefault();calculate();$('#result').scrollIntoView({block:'nearest'})}});
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 const ds=t.dataset;
 if(t.id==='menu')toggle(!document.body.classList.contains('open'));
 if(t.id==='veil'||t.closest('#nav'))toggle(false);
 if(t.id==='skip'){e.preventDefault();$('#principal').focus()}
 if(t.id==='access')show('Accesibilidad',`<div class="flow"><button class="secondary" id="bigger" aria-pressed="${document.documentElement.classList.contains('large')}">${document.documentElement.classList.contains('large')?'Tamaño normal':'Aumentar texto'}</button><button class="secondary" id="contrast" aria-pressed="${document.body.classList.contains('contrast')}">${document.body.classList.contains('contrast')?'Contraste normal':'Aumentar contraste'}</button><p class="small">Use Tab para recorrer los controles, Intro para activar y Escape para cerrar esta ventana. Los gráficos disponen de tablas de datos.</p></div>`);
 if(t.id==='bigger'||t.id==='contrast'){let large=t.id==='bigger',on=(large?document.documentElement:document.body).classList.toggle(large?'large':'contrast');t.textContent=large?(on?'Tamaño normal':'Aumentar texto'):(on?'Contraste normal':'Aumentar contraste');t.setAttribute('aria-pressed',on);draw()}
 if(t.id==='print')window.print();
 if(t.id==='close')$('#modal').close();
 if(ds.preview!==undefined){const [title,file]=docs[+ds.preview];show(title,`<iframe title="${title}" src="${file}"></iframe><div class="actions"><a class="link" href="${file}" target="_blank" rel="noopener">Abrir en otra pestaña ${icon('external-link')}</a>${download(file,'PDF')}</div>`,true)}
 if(ds.state){ui[ds.state]=+ds.index;render();$(`[data-state="${ds.state}"][data-index="${ds.index}"]`)?.focus({preventScroll:true})}
 if(ds.place!==undefined){ui.site=+ds.place;const openCard=()=>$('.box:nth-of-type(2)')?.scrollIntoView({block:'center'});if(ui.page!=='red')window.addEventListener('hashchange',openCard,{once:true});gotoPage('red');if(ui.page==='red')openCard()}
 if(ds.go){ui.site=+ds.id;ui.offer=ui.fin=0;gotoPage(ds.go)}
 if(ds.area!==undefined){let i=+ds.area;ui.offer=({0:3,2:2,8:1})[i]??0;ui.fin=({1:2,3:3,4:1,6:4})[i]??0;window.irFinanzas(({1:'Cartera',3:'Balance',6:'Presupuesto'})[i]);gotoPage(areas[i][3])}
 if(ds.legend!==undefined){let i=+ds.legend;if(ui.skip.has(i))ui.skip.delete(i);else if(ui.skip.size<2)ui.skip.add(i);else return;t.classList.toggle('off',ui.skip.has(i));t.setAttribute('aria-pressed',!ui.skip.has(i));draw()}
 if('charttable' in ds){
  const [a,b]=intervals[ui.interval];show(metrics[ui.metric]+' · '+name(),table(['Mes',...years],list(a,b).map(m=>[months[m-1],...years.map(y=>fmt(value(ui.site,y,m,ui.metric)))]))+fine('Importes en pesos en las vistas financieras. ND indica dato no disponible.')+'<br>'+exportBtn())
 }
 if('export'in ds && !['bi','costos','ficha'].includes(ui.page))exportTable(t.closest('section,#bodymodal'));
 if(t.id==='clear'){ui.assumptions[ui.op]={};render();$('#scenario input').focus()}
 if(t.id==='saveSim')csvFile([['Servicio',DATA.portfolio[ui.op][0]],['Ejercicio','Escenario hipotético'],...fields.map(([k,l])=>[l,ui.assumptions[ui.op][k]]),...$$('#result tr').map(tr=>[...tr.cells].map(c=>c.textContent))],'escenario')
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){toggle(false);$('#menu').focus()}});
window.addEventListener('hashchange',route);
$('#modal').addEventListener('close',()=>$('#bodymodal').innerHTML='');
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const ro=new ResizeObserver(()=>{if($('#chart')&&!$('#chart :focus'))draw()});ro.observe($('#view'));
window.addEventListener('beforeprint',draw);window.addEventListener('afterprint',draw);
route();

})();
