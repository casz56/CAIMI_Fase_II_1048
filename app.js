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
 ['Análisis','resumen','layout-dashboard','Resumen ejecutivo'],['','red','hospital','Red de atención'],['','rips','activity','Demanda y RIPS'],['','oferta','heart-pulse','Oferta y capacidad'],['','finanzas','wallet','Gestión financiera'],
 ['Nuevos servicios','portafolio','layers','Portafolio'],['','simulador','calculator','Simulador financiero'],['','ruta','route','Hoja de ruta'],
 ['Consultoría','contrato','clipboard-check','Contrato y alcance'],['','fuentes','list-checks','Áreas y fuentes'],['','entregables','folder-open','Entregables']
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
 return top('Resumen ejecutivo','Evaluación de la red y nuevos servicios para el CAIMI',sf()+tf())+
 stats([['Consultas','stethoscope',0],['Procedimientos','activity',1],['Facturación CEO','receipt-text',5],['Costos operativos','coins',12]])+
 `<div class="split">${trend()}${rank()}</div>`+
 box('Decisiones para el CAIMI','Prioridades del corte documental del 18 de diciembre de 2026',
 `<div class="pair"><div class="row"><span class="symbol">${icon('stethoscope')}</span><div><h3>Medicina Familiar e Interna</h3><p class="sub">Verificar sede, agenda y remisiones antes de estimar demanda adicional.</p></div></div><div class="row"><span class="symbol s1">${icon('heart-pulse')}</span><div><h3>Psicología y Pediatría</h3><p class="sub">Contrastar cupos y tiempos de espera de los servicios con actividad registrada.</p></div></div></div>`,link('portafolio','Ver portafolio'))+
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
 box('Identificación de unidades','Códigos distintos por sistema de información',table(['Sede','Zona propuesta','Código REPS','Centro Facturación','Consultorios externos','Consultorios de urgencias'],sites.map(x=>[x.name,x.zone,x.code,x.fac,x.capacity[1],x.capacity[2]]),2,ui.site)+fine('Capacidad REPS del 14/12/2026. Los ceros en capacidad indican ausencia de registro en esa categoría.'),exportBtn())
}
function rips(){
 const [a,b]=intervals[ui.interval],s=ui.site;
 const rows=[2024,2025,2026].map(y=>[y,...[0,1,2,3].map(k=>fmt(sum(k,s,y))),fmt(total(loc(s).map(j=>period(j,y)[1]))),s===all?'—':fmt(period(s,y)[2])]);
 const dx=DATA.diag.filter(r=>r[0]===`2026-0${a} a 2026-0${b}`);
 const v=sum(0,caimi),d=period(caimi)[2];
 return top('Demanda y RIPS','Atenciones por fecha observada · Enero de 2024 a septiembre de 2026',sf()+tf())+
 stats([['Consultas AC','stethoscope',0],['Procedimientos AP','activity',1],['Hospitalización AH','hospital',2],['Urgencias AU','heart-pulse',3]])+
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
  return h+stats([['Facturas CEO','file-text',4],['Valor CEO','receipt-text',5],['Controles ESE','clipboard-list',6],['Consultas AC','activity',0]])+
  box('Facturación por período · '+name(),'Ventanas de contraste fijas · Fecha de factura',table(['Año','Período','Facturas CEO','Valor CEO','Controles ESE'],rows,2)+fine('Las ventanas se superponen. No agregarlas. Se toma W una sola vez por documento B y se asigna el mes por fecha X. Los controles de capitación ESE no son facturas ni equivalen a la liquidación reconocida.'),exportBtn())+
  box('Control de duplicados de la red','34 hojas mensuales · 2024 a octubre de 2026',mini([['Líneas de origen','7.305.327'],['Posibles líneas excedentes','635.985'],['Documentos con diferencias',22]])+fine('La prueba contrasta el múltiplo de la suma del detalle AF con el valor de cabecera W y la repetición de sus atributos. En 2026 se encontraron 9.788 referencias de ingreso compartidas entre CEO y ESE. Una referencia común no prueba un mismo episodio.'))+
  note('Cambio de cobertura.','Entre enero de 2024 y junio de 2026 coinciden 130.789 documentos del CAIMI en mes y valor con el detalle histórico. Otros 57.735 aparecen solo en la fase I. Se requieren los filtros originales antes de atribuir el cambio a crecimiento de la actividad.','warn')
 }
 if(k===1)return h+stats([['Total operativo','coins',12],['Mano de obra','users',7],['Consumos','layers',9],['Gastos generales','receipt-text',8]])+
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
 return top('Portafolio de servicios','Orden de verificación para el CAIMI · Sin aprobación de inversión',link('simulador','Simular un escenario'))+
 box('Opciones para evaluación','Consultas de primera vez y control · Enero a septiembre',table(['Servicio','CAIMI 2024','CAIMI 2025','CAIMI 2026','7 sedes 2026','Lectura'],DATA.portfolio.map(([title,c1,c2,v],i)=>[`<button class="btnlink" data-state="op" data-index="${i}">${title}${icon('chevron-right')}</button>`,...v.map(t=>fmt(t[6])),fmt(v[2][7]),tag(opportunities[i][0],i>1?'teal':'warn')]),1,j)+fine('Seleccione un servicio para consultar sus condiciones. Los valores de 1 a 9 se muestran agrupados. Un cero indica que no se localizaron filas con los códigos revisados. No prueba cierre ni demanda insatisfecha.'),exportBtn())+
 `<div class="pair">${box(a[0],'CUPS '+a[1]+' y '+a[2],'<p>'+q[1]+'</p><br>'+note('Siguiente prueba.',q[2])+`<div class="actions"><a class="primary" href="#simulador">Abrir simulador ${icon('arrow-right')}</a></div>`)}${box('Distribución en la red','Consultas registradas · Enero a septiembre de 2026',table(['Sede','Filas AC'],sites.map((s,i)=>[s.name,fmt(a[3][2][i])]),1,6))}</div>`+
 box('Condiciones para avanzar','Prefactibilidad documental',item('01','Oferta y pagadores','Verificar REPS vigente, modalidad, tarifa o capitación y acceso real. El portafolio 2025 del Hospital Universitario de Neiva y el directorio de Colmédica muestran oferta local. Sus cupos y pagadores requieren validación.')+item('02','Recursos e interdependencias','Acreditar talento disponible, espacio, equipos, insumos, referencia, laboratorio, inversión y tiempo de puesta en marcha. El reporte de capacidad es un punto de partida.')+item('03','Decisión de la ESE','Priorizar solo con demanda incremental, capacidad demostrada y sostenibilidad bajo escenarios. Si cambia la sede de registro, recalcular la serie antes de valorar la alternativa.')+fine('La actividad 6 no incluye negociación con EPS, estudio primario ni certificación formal de habilitación. Las referencias de mercado están en el informe, p. 8.'),link('entregables','Ver informe'))
}
const fields=[['vol','Atenciones adicionales al mes'],['cap','Cupos disponibles al mes'],['price','Ingreso por atención (COP)'],['cost','Costo variable unitario (COP)'],['fixed','Costo fijo mensual adicional (COP)'],['inv','Inversión inicial (COP)']];
function simulator(){
 return top('Simulador financiero','Prefactibilidad por servicio · Escenario hipotético',download('anexo-financiero.xlsx','Modelo en Excel'))+tabs('op',DATA.portfolio.map(a=>a[0]))+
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
 ['Informe consolidado','informe.pdf','14 páginas','Evaluación de la red, perfil asistencial, conciliaciones y condiciones para decidir.'],
 ['Presentación ejecutiva','presentacion.pdf','15 diapositivas','Síntesis para la socialización institucional y decisiones de supervisión.','presentacion.pptx'],
 ['Matriz de trazabilidad','trazabilidad.xlsx','5 hojas','Objeto, obligaciones, actividades, áreas participantes y límites de evidencia.'],
 ['Hoja de ruta','ruta.pdf','3 páginas','Verificaciones hasta el cierre y ventanas de implementación condicionadas a aprobación.'],
 ['Anexo técnico','anexo-tecnico.xlsx','13 hojas','Fichas de sedes, capacidad, RIPS, talento humano, calidad y fuentes.'],
 ['Anexo financiero','anexo-financiero.xlsx','12 hojas','Costos, facturación, cartera, presupuesto, conciliación y modelo editable de prefactibilidad.']
];
const activities=[
 ['Alistamiento y alcance','Validar unidades funcionales, responsables, cronograma, fuentes y matriz con supervisión.','Siete sedes propuestas. Falta confirmar la selección y los soportes de inicio.','fuentes',2],
 ['Auditoría de fuentes','Depurar y documentar períodos, calidad, completitud, consistencia y trazabilidad de las fuentes suministradas.','93 archivos de nueve áreas. No se reconstruyeron bases inexistentes. Hay tres MDB excluidos.','fuentes',2],
 ['Caracterización de la red','Comparar dimensiones asistenciales, epidemiológicas, operativas, financieras, territoriales y de capacidad instalada.','Siete fichas con cortes homogéneos. Faltan turnos efectivos y confirmar la zona del CAIMI.','red',4],
 ['Demanda y resolutividad','Revisar RIPS, CIE-10, condiciones y episodios, recurrencia, estacionalidad, demanda, remisiones y brechas de respuesta.','Series y perfil descriptivo. Sin inferir episodios únicos ni pendientes a partir de registros.','rips',4],
 ['Análisis económico y financiero','Integrar producción, facturación, glosas, costos directos e indirectos y costeo por absorción. Estimar costos unitarios y resultado cuando exista trazabilidad.','Falta el reparto secundario y atribuir capitación y recaudo. No se declara margen final por sede.','finanzas',5],
 ['Mercado y habilitación','Contrastar pagadores, competencia, REPS, espacios, talento, equipos, interdependencias, inversión de referencia y tiempos.','Análisis documental. Se requieren verificación operativa y cotizaciones para cada alternativa.','oferta',0],
 ['Prefactibilidad financiera','Modelar ingresos, costos, contribución, equilibrio y sensibilidad de las oportunidades con datos suficientes.','Herramienta de simulación disponible. Volumen y tarifa por validar.','simulador',5],
 ['Priorización de servicios','Clasificar opciones por viabilidad y condiciones de implementación, sin exigir un número mínimo de servicios.','Dos opciones por contrastar y dos líneas con actividad registrada. Sin decisión de apertura.','portafolio',0],
 ['Entrega y socialización','Integrar informe, presentación, trazabilidad, hoja de ruta, anexos técnicos y financieros y herramienta gerencial. Socializar resultados.','Paquete de revisión disponible. Socialización, recibo y aprobación institucional pendientes de acreditar.','entregables',1]
];
function contrato(){
 return top('Contrato y alcance','Consultoría 1048 de 2026 · Segunda etapa',download('trazabilidad.xlsx','Trazabilidad'))+
 box('Objeto contractual','ESE Carmen Emilia Ospina',`<p>Contratar la consultoría para realizar una evaluación integral de la red de atención de la ESE Carmen Emilia Ospina y estructuración para la sede del CAIMI de un portafolio priorizado de nuevos servicios. II etapa.</p><br>${mini([['Firma','13 nov 2026'],['Plazo documentado','31 dic 2026'],['Actividades','9'],['Obligaciones generales','6']])}${fine('La ejecución depende de la legalización y del acta de inicio. El corte no acredita la fecha efectiva ni una prórroga. El contrato 0481 corresponde a la fase I.') }`)+
 box('Actividades específicas','Contrato, páginas 2 y 3 · Abra una actividad para consultar la evidencia.',activities.map(([n,t,v,page,id],i)=>`<details ${i===0?'open':''}><summary>${String(i+1).padStart(2,'0')} &nbsp; ${n}</summary><p>${t}</p><p><strong>Estado al corte.</strong> ${v}</p><div class="row">${link(page,'Abrir módulo')}${download(docs[id][1],docs[id][0],'btnlink')}</div></details>`).join(''))+
 box('Obligaciones generales','Síntesis de las páginas 1 y 2 del contrato','<ol>'+['Ejecutar el objeto con autonomía, oportunidad y conforme a las especificaciones.','Actuar de buena fe e informar al contratante cualquier irregularidad advertida.','Pagar y acreditar los aportes aplicables a seguridad social y parafiscales.','Constituir las garantías exigidas en favor de la ESE.','Gestionar y acreditar la legalización del contrato.','Cumplir las demás obligaciones inherentes a la naturaleza del contrato.'].map(x=>'<li>'+x+'</li>').join('')+'</ol>'+fine('El tablero describe el alcance y la evidencia analítica. La revisión de soportes administrativos y la certificación de cumplimiento corresponden a las instancias competentes.'))
}
const areas=[
 ['Calidad y Planeación',4,'Indicadores, autoevaluaciones y novedades de 2024 a 2026. Capacidad al 14 de diciembre y mediciones parciales a noviembre.','oferta'],
 ['Cartera',6,'Diciembre de 2024 y 2025, octubre de 2026. Copia excluida por coincidencia de facturas y saldos.','finanzas'],
 ['Comercial y Mercadeo',1,'Panorama de 14 sedes, seis pagadores y dos modalidades al 9 de diciembre de 2026.','oferta'],
 ['Contabilidad',3,'Estados de 2024, 2025 y septiembre de 2026. Resultados consolidados de la ESE.','finanzas'],
 ['Costos',36,'33 libros mensuales y tres acumulados de control hasta septiembre de 2026.','finanzas'],
 ['Facturación',3,'34 hojas de enero de 2024 a octubre de 2026. Separación de facturas y registros capitados.','finanzas'],
 ['Presupuesto',3,'Ingresos y gastos a diciembre de 2024 y 2025 y octubre de 2026.','finanzas'],
 ['RIPS · Sistemas TIC',33,'Consultas, procedimientos, hospitalización y urgencias. Se usaron 30 bases por fecha observada.','rips'],
 ['Talento Humano',4,'Relación de planta y tres proyecciones de cargos. Falta identificar el listado de 2025.','oferta']
];
function fuentes(){
 const u=['Parcial','Utilizable','Parcial','Parcial','Parcial','Parcial','Parcial','Utilizable','Antecedente','Utilizable','Utilizable','Por ubicar','Utilizable','Por ubicar','Antecedente','Por ubicar','Antecedente','En reserva','En reserva','Parcial'];
 return top('Áreas y fuentes','Inventario de la fase II · Corte del 18 de diciembre de 2026',download('trazabilidad.xlsx','Ver trazabilidad'))+
 box('Nueve áreas con archivos disponibles','93 archivos directos. El alcance de cada fuente determina su uso.',table(['Área','Archivos','Cobertura y control','Explorar'],areas.map(([t,n,c,r],i)=>[t,n,c,`<button data-area="${i}" class="btnlink">Abrir ${icon('arrow-right')}</button>`]),4))+
 note('Tratamiento de información.','El aplicativo publica agregados. Se excluyen historias y datos individuales, listados nominales, correos, archivos fuente, soportes de pago y firmas. La disponibilidad de un archivo no acredita suficiencia ni aprobación.')+
 box('Seguimiento de 17 áreas','18 solicitudes iniciales y dos complementos condicionados',table(['Área','Reporte existente','Tipo','Uso al corte'],DATA.sources.map(([a,b,t],i)=>[esc(a),esc(b),t==='Inicial'?t:'Condicional',tag(u[i],u[i]==='Utilizable'?'teal':u[i]==='Parcial'?'warn':'gray')]),4)+fine('Se reutilizaron fuentes de fase I. Los complementos de Almacén y Activos Fijos permanecen en reserva mientras se concilia la información ya incluida en Costos.'),exportBtn())
}
function ruta(){
 return top('Hoja de ruta','Secuencia propuesta para la consultoría y la decisión institucional',download('ruta.pdf','Descargar ruta'))+
 box('Hasta el cierre documentado','Diciembre de 2026 · Fechas de trabajo propuestas',table(['Fechas','Actividad','Responsabilidad y producto'],[
 ['18–21 dic.','1 y 2 · Alcance y calidad','Supervisión y consultor. Confirmar unidades y soportes, resolver excepciones de los archivos.'],
 ['21–23 dic.','3 y 4 · Red y demanda','Consultor y Servicios de Salud. Validar fichas, cambios de sede, remisiones y capacidad real.'],
 ['22–24 dic.','5 · Costos e ingresos','Consultor y áreas financieras. Conciliar cartera, capitación, glosas y distribución secundaria.'],
 ['24–28 dic.','6 · Mercado y habilitación','Calidad, Comercial y Servicios de Salud. Verificar contratos, horarios, oferta y restricciones.'],
 ['28–30 dic.','7 y 8 · Prefactibilidad y portafolio','Consultor. Modelar solo escenarios sustentados y documentar inclusiones y descartes.'],
 ['30–31 dic.','9 · Entrega','Consultor y supervisión. Validar la versión del paquete y documentar la socialización cuando ocurra.']],3))+
 box('Después de una eventual aprobación','Ventanas orientativas de implementación a cargo de la ESE',item('01','Primeros 30 días','Confirmar las condiciones, responsables, recursos y criterios de continuidad por alternativa.')+item('02','Días 31 a 60','Realizar una prueba limitada solo con viabilidad demostrada, autorización y recursos.')+item('03','Días 61 a 90','Revisar actividad, tiempos de espera, costos y seguridad antes de sostener o ampliar la oferta.'),link('contrato','Ver contrato'))+
 note('Límite del cronograma.','Estas fechas no sustituyen los acuerdos de supervisión. El horizonte de implementación no supone una prórroga del contrato.')
}
function entregables(){
 return top('Entregables de la consultoría','Contrato 1048 de 2026 · Versión de trabajo del 18 de diciembre',download('entregables.zip','Descargar paquete','primary'))+
 `<div class="three">${docs.map(([name,file,info,description,alt],i)=>{
 const pdf=file.endsWith('pdf');
 return `<section class="box doc"><div class="line" style="margin:0"><span class="symbol ${!pdf?'s1':''}">${icon(alt?'presentation':pdf?'file-text':'file-spreadsheet')}</span>${tag((alt?'PDF y PPTX':pdf?'PDF':'XLSX')+' · '+info,!pdf?'teal':'')}</div><h3>${name}</h3><p>${description}</p><div class="actions">${pdf?`<button class="secondary" data-preview="${i}">${icon('eye')}Ver</button>`:''}${download(file,pdf?'PDF':'Excel')}${alt?download(alt,'PPTX'):''}</div></section>`
 }).join('')}</div>`+
 note('Estado de los productos.','Se incluyen seis entregables en siete archivos de consulta pública, con datos agregados. Las cifras, los escenarios y el portafolio están sujetos a revisión. La publicación no certifica recibo o socialización.','warn')+
 box('Lectura y trazabilidad','Actividad contractual 9','<p>El informe explica los hallazgos. La presentación resume las decisiones. La matriz relaciona actividades y evidencia, y la hoja de ruta organiza los pasos de validación. Los anexos permiten contrastar los indicadores y ensayar escenarios sin completar las variables desconocidas.</p>',link('contrato','Consultar actividades'))
}
const pages={resumen:overview,red,rips,oferta,finanzas,portafolio:portfolio,simulador:simulator,ruta,contrato,fuentes,entregables};
const renderNav=()=>$('#nav').innerHTML=nav.map(([g,id,ic,title])=>(g?`<div class="navlabel">${g}</div>`:'')+`<a class="navitem" href="#${id}" ${id===ui.page?'aria-current="page"':''}>${icon(ic)}${title}</a>`).join('');
function render(){
 tabno=0;
 $('#view').innerHTML=pages[ui.page]()+`<footer class="foot"><span>CAIMI · Contrato 1048 de 2026</span><span>Corte documental · 18 dic 2026</span></footer>`;
 draw();calculate()
}
function toggle(flag){document.body.classList.toggle('open',flag);$('#menu').setAttribute('aria-expanded',String(flag));$('#veil').hidden=!flag;$('#menu').setAttribute('aria-label',flag?'Cerrar menú':'Abrir menú')}
function route(){
 ui.page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'resumen';
 document.title=nav.find(x=>x[1]===ui.page)[3]+' | CAIMI · Fase II';toggle(false);renderNav();render();window.scrollTo(0,0);$('#principal').focus({preventScroll:true})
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
 if(el.tagName!=='SELECT')return;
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
 if(ds.area!==undefined){let i=+ds.area;ui.offer=({0:3,2:2,8:1})[i]??0;ui.fin=({1:2,3:3,4:1,6:4})[i]??0;gotoPage(areas[i][3])}
 if(ds.legend!==undefined){let i=+ds.legend;if(ui.skip.has(i))ui.skip.delete(i);else if(ui.skip.size<2)ui.skip.add(i);else return;t.classList.toggle('off',ui.skip.has(i));t.setAttribute('aria-pressed',!ui.skip.has(i));draw()}
 if('charttable' in ds){
  const [a,b]=intervals[ui.interval];show(metrics[ui.metric]+' · '+name(),table(['Mes',...years],list(a,b).map(m=>[months[m-1],...years.map(y=>fmt(value(ui.site,y,m,ui.metric)))]))+fine('Importes en pesos en las vistas financieras. ND indica dato no disponible.')+'<br>'+exportBtn())
 }
 if('export'in ds)exportTable(t.closest('section,#bodymodal'));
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
