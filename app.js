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
 ['Gestión económica','bi','chart-no-axes-combined','BI financiero'],['','finanzas','wallet','Series financieras'],['','costos','coins','Costos hospitalarios'],['','energia','sun','Energía · El Caguán'],
 ['Facturación','facturacion','receipt-text','Facturas y controles'],['','conciliar','file-spreadsheet','Conciliar Excel'],['','muestra','list-filter','Muestra por CUPS'],
 ['Servicios 2027','piloto','stethoscope','Piloto CAIMI'],['','valor','chart-spline','Valor por servicio'],['','portafolio','layers','Consultas externas'],['','nota','clipboard-list','Nota técnica · EPS'],['','simulador','calculator','Prefactibilidad'],['','ruta','route','Hoja de ruta'],
 ['Consultoría','contrato','clipboard-check','Contrato y alcance'],['','fuentes','list-checks','Áreas y fuentes'],['','metodo','book-open','Método e Índigo'],['','entregables','folder-open','Entregables']
];
const months=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const sites=DATA.sites,all=7,caimi=6, years=[2026,2025,2024];
const intervals=[[1,9,'Ene – sep 2026'],[7,9,'Jul – sep 2026'],[1,6,'Ene – jun 2026']];
const ui={site:all,interval:0,metric:0,page:'resumen',year:2026,offer:0,fin:0,docsView:0,op:0,cal:2026,mode:0,skip:new Set(),assumptions:[{},{},{},{}]};
const names=sites.map(s=>s.name).concat('Siete sedes');
const list=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const loc=s=>s===all?list(0,6):[s], name=(s=ui.site)=>names[s];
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
const asset4=f=>/^https?:$/.test(location.protocol)?f+'?v=4':f;
const download=(file,title='Descargar',cls='secondary')=>`<a class="${cls}" href="${asset4(file)}" download>${icon('download')}${title}</a>`;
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
function draw(){return zdraw()}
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
function finHistorico(){
 const s=ui.site,k=ui.fin,y=ui.year;
 let h=top('Series financieras','Series por fuente · Pesos colombianos',k===1?sf():'')+finTabs4();
 if(k===1){
  const r=loc(s).flatMap(j=>sites[j].debt.map(a=>[names[j],a[0],fmt(a[1]),...a.slice(2).map(cash)]));
  return h+box('Cartera identificada · '+name(),'Saldos por fecha de corte. Las facturas pueden continuar entre cortes.',table(['Sede','Corte','Facturas','Radicada','Por radicar','Más de 360 días','Total'],r,2)+fine('La antigüedad superior a 360 días hace parte del saldo. Las 16.266 facturas de la copia de octubre ya se contaron en el detalle principal.'),exportBtn())+
  box('Control de saldos de la ESE','Detalle por fecha de corte',table(['Corte','Total ESE','Sin centro','Sin asignar'],DATA.debt.filter(a=>a[1]==='TOTAL ESE').map(a=>{let v=DATA.debt.find(q=>q[0]===a[0]&&q[1]==='Centro sin dato')[6];return[a[0],cash(a[6]),cash(v),fmt(100*v/a[6],2)+' %']}))+fine('Quedan $3.442.461 de diferencia entre consolidado y detalle de 2024 en Otros deudores. Los saldos sin centro no se imputan a las siete sedes.'))+
  note('Glosas históricas del CAIMI.','812 líneas, 540 facturas y $58.063.190. Recepción del 19/02/2024 al 26/03/2026. El CSV y el Excel coinciden en cinco campos. No es una tasa anual. El recaudo por pagador exige información de Tesorería.')
 }
 if(k===2)return h+box('Resultados institucionales','ESE Carmen Emilia Ospina · Importes acumulados en COP',table(['Corte','Ingresos por servicios','Costo de servicios','Resultado bruto','Operacional','Del período'],DATA.balance.map(r=>[r[0],...r.slice(1,6).map(cash)]))+fine('La fuente de septiembre de 2026 incluye septiembre de 2025 como comparativo. El resultado de la ESE no identifica el resultado de una sede.'),exportBtn())+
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
 ['Informe consolidado','informe.pdf','50 páginas','Evaluación de la red, perfil asistencial, conciliaciones y condiciones para decidir.'],
 ['Presentación ejecutiva','presentacion.pdf','40 diapositivas','Síntesis para la socialización institucional y decisiones de supervisión.','presentacion.pptx'],
 ['Matriz de trazabilidad','trazabilidad.xlsx','6 hojas','Objeto, actividades, soportes y solicitudes pendientes por área.'],
 ['Hoja de ruta','ruta.pdf','9 páginas','Verificaciones hasta el cierre y ventanas de implementación condicionadas a aprobación.'],
 ['Anexo técnico','anexo-tecnico.xlsx','14 hojas','Siete sedes principales. Las series de apoyo amplían el análisis a 14 sedes.'],
 ['Anexo financiero','anexo-financiero.xlsx','13 hojas','Costos, conciliación y modelo por evento. Consulte también las simulaciones en Decisiones.']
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
 ['Facturación',3,'34 hojas de enero de 2024 a octubre de 2026. Separación de facturas y registros capitados.','facturacion'],
 ['Presupuesto',3,'Ingresos y gastos a diciembre de 2024 y 2025 y octubre de 2026.','bi'],
 ['RIPS · Sistemas TIC',33,'Consultas, procedimientos, hospitalización y urgencias. Se usaron 30 bases por fecha observada.','rips'],
 ['Talento Humano',4,'Relación de planta y tres proyecciones de cargos. Falta identificar el listado de 2025.','oferta']
];
function fuentes(){

 return top('Áreas y fuentes','Inventario de la fase II · Corte del 18 de diciembre de 2026',download('trazabilidad.xlsx','Ver trazabilidad'))+
 box('Nueve áreas con archivos disponibles','93 archivos directos. El alcance de cada fuente determina su uso.',table(['Área','Archivos','Cobertura y control','Explorar'],areas.map(([t,n,c,r],i)=>[t,n,c,`<button data-area="${i}" class="btnlink">Abrir ${icon('arrow-right')}</button>`]),4))+
 note('Tratamiento de información.','El aplicativo publica agregados. Se excluyen historias y datos individuales, listados nominales, correos, archivos fuente, soportes de pago y firmas. La disponibilidad de un archivo no acredita suficiencia ni aprobación.')+
 box('Dos solicitudes actualizadas','Antecedentes del CAIMI recuperados para la versión 4 · Subtécnica',item('15','Servicios de Salud y Ambulatorios','Se recuperaron 5.290 citas del primer semestre de 2026. Faltan turnos, horas pagadas y efectivas, agenda completa por servicio y cobertura del resto de la red.')+item('16','Referencia y Contrarreferencia','Se recuperaron 1.495 gestiones de Urgencias entre julio de 2025 y junio de 2026. Faltan desenlaces, pendientes depurados y demanda ambulatoria por servicio y destino.')+fine('Estos dos estados actualizan la matriz de base del 18 de diciembre. Ver el informe, pp. 16–18, y las fichas de decisión.')+'<div class="actions">'+link('metodo','Ver los agregados')+download('decisiones.xlsx','Decisiones en Excel')+'</div>')+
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
 return top('Entregables de la consultoría','Contrato 1048 de 2026 · Versión 4 · 20 dic 2026',download('entregables.zip','Descargar paquete','primary'))+
 `<div class="three">${docs.map(([name,file,info,description,alt],i)=>{
 const pdf=file.endsWith('pdf');
 return `<section class="box doc"><div class="line" style="margin:0"><span class="symbol ${!pdf?'s1':''}">${icon(alt?'presentation':pdf?'file-text':'file-spreadsheet')}</span>${tag((alt?'PDF y PPTX':pdf?'PDF y Word':'XLSX')+' · '+info,!pdf?'teal':'')}</div><h3>${name}</h3><p>${description}</p><div class="actions">${pdf?`<button class="secondary" data-preview="${i}">${icon('eye')}Ver</button>`:''}${download(file,pdf?'PDF':'Excel')}${alt?download(alt,'PPTX'):pdf?download(file.replace('.pdf','.docx'),'Word'):''}</div></section>`
 }).join('')}</div>`+
 note('Estado de los productos.','Esta versión integra el diagnóstico de base y los complementos de decisión con datos agregados. Las cifras, los escenarios y el portafolio están sujetos a revisión. La publicación no certifica recibo o socialización.','warn')+
 v2downloads()+box('Lectura y trazabilidad','Actividad contractual 9','<p>El informe explica los hallazgos. La presentación resume las decisiones. La matriz relaciona actividades y evidencia, y la hoja de ruta organiza los pasos de validación. Los anexos permiten contrastar los indicadores y ensayar escenarios sin completar las variables desconocidas.</p>',link('contrato','Consultar actividades'))
}
const energiaData=[{"periodo":"2024-01","energia":4509940.0,"servicios":4783966.8,"centros":{"MIECPP72":1352982.0,"MISAMG72":2029473.0,"MISASO72":1127485.0},"filas":3},{"periodo":"2024-02","energia":0.0,"servicios":100461.6,"centros":{"MIECPP72":0.0,"MISAMG72":0.0,"MISASO72":0.0},"filas":0},{"periodo":"2024-03","energia":5275930.0,"servicios":5396153.2,"centros":{"MIECPP72":1582779.0,"MISAMG72":2374168.5,"MISASO72":1318982.5},"filas":3},{"periodo":"2024-04","energia":2183390.0,"servicios":2302501.6,"centros":{"MIECPP72":655017.0,"MISAMG72":982525.5,"MISASO72":545847.5},"filas":3},{"periodo":"2024-05","energia":1920105.0,"servicios":2009106.6,"centros":{"MIECPP72":640035.0,"MISAMG72":853380.0,"MISASO72":426690.0},"filas":3},{"periodo":"2024-06","energia":2143341.0,"servicios":2256057.6,"centros":{"MIECPP72":714447.0,"MISAMG72":952596.0,"MISASO72":476298.0},"filas":3},{"periodo":"2024-07","energia":1915551.0,"servicios":1992042.6,"centros":{"MIECPP72":638517.0,"MISAMG72":851356.0,"MISASO72":425678.0},"filas":3},{"periodo":"2024-08","energia":1613763.0,"servicios":1698853.2,"centros":{"MIECPP72":537921.0,"MISAMG72":717228.0,"MISASO72":358614.0},"filas":3},{"periodo":"2024-09","energia":1429137.0,"servicios":1539198.6,"centros":{"MIECPP72":476379.0,"MISAMG72":635172.0,"MISASO72":317586.0},"filas":3},{"periodo":"2024-10","energia":1571103.0,"servicios":1653849.6,"centros":{"MIECPP72":523701.0,"MISAMG72":698268.0,"MISASO72":349134.0},"filas":3},{"periodo":"2024-11","energia":1629207.0,"servicios":1711953.6,"centros":{"MIECPP72":543069.0,"MISAMG72":724092.0,"MISASO72":362046.0},"filas":3},{"periodo":"2024-12","energia":1403001.0,"servicios":1484937.6,"centros":{"MIECPP72":467667.0,"MISAMG72":623556.0,"MISASO72":311778.0},"filas":3},{"periodo":"2025-01","energia":1145907.0,"servicios":1225503.6,"centros":{"MIECPP72":381969.0,"MISAMG72":509292.0,"MISASO72":254646.0},"filas":3},{"periodo":"2025-02","energia":1690884.0,"servicios":1769895.6,"centros":{"MIECPP72":563628.0,"MISAMG72":751504.0,"MISASO72":375752.0},"filas":3},{"periodo":"2025-03","energia":1239705.0,"servicios":1331811.6,"centros":{"MIECPP72":413235.0,"MISAMG72":550980.0,"MISASO72":275490.0},"filas":3},{"periodo":"2025-04","energia":1494414.0,"servicios":1574010.6,"centros":{"MIECPP72":498138.0,"MISAMG72":664184.0,"MISASO72":332092.0},"filas":3},{"periodo":"2025-05","energia":1114029.0,"servicios":1201383.6,"centros":{"MIECPP72":371343.0,"MISAMG72":495124.0,"MISASO72":247562.0},"filas":3},{"periodo":"2025-06","energia":1283886.0,"servicios":1367307.6,"centros":{"MIECPP72":427962.0,"MISAMG72":570616.0,"MISASO72":285308.0},"filas":3},{"periodo":"2025-07","energia":1107135.0,"servicios":1190560.2,"centros":{"MIECPP72":369045.0,"MISAMG72":492060.0,"MISASO72":246030.0},"filas":3},{"periodo":"2025-08","energia":1551717.0,"servicios":1638063.6,"centros":{"MIECPP72":517239.0,"MISAMG72":689652.0,"MISASO72":344826.0},"filas":3},{"periodo":"2025-09","energia":1431000.0,"servicios":1535166.6,"centros":{"MIECPP72":477000.0,"MISAMG72":636000.0,"MISASO72":318000.0},"filas":3},{"periodo":"2025-10","energia":1772991.0,"servicios":1833102.6,"centros":{"MIECPP72":590997.0,"MISAMG72":787996.0,"MISASO72":393998.0},"filas":3},{"periodo":"2025-11","energia":1855350.0,"servicios":2134476.6,"centros":{"MIECPP72":618450.0,"MISAMG72":824600.0,"MISASO72":412300.0},"filas":3},{"periodo":"2025-12","energia":1749807.0,"servicios":1881963.6,"centros":{"MIECPP72":583269.0,"MISAMG72":777692.0,"MISASO72":388846.0},"filas":3},{"periodo":"2026-01","energia":1568961.0,"servicios":1647522.6,"centros":{"MIECPP72":522987.0,"MISAMG72":697316.0,"MISASO72":348658.0},"filas":3},{"periodo":"2026-02","energia":1513485.0,"servicios":1573596.6,"centros":{"MIECPP72":504495.0,"MISAMG72":672660.0,"MISASO72":336330.0},"filas":3},{"periodo":"2026-03","energia":1946214.0,"servicios":2123010.6,"centros":{"MIECPP72":648738.0,"MISAMG72":864984.0,"MISASO72":432492.0},"filas":3},{"periodo":"2026-04","energia":1436796.0,"servicios":1496907.6,"centros":{"MIECPP72":478932.0,"MISAMG72":638576.0,"MISASO72":319288.0},"filas":3},{"periodo":"2026-05","energia":2141550.0,"servicios":2201661.6,"centros":{"MIECPP72":713850.0,"MISAMG72":951800.0,"MISASO72":475900.0},"filas":3},{"periodo":"2026-06","energia":2072286.0,"servicios":2236799.4,"centros":{"MIECPP72":690762.0,"MISAMG72":921016.0,"MISASO72":460508.0},"filas":3},{"periodo":"2026-07","energia":1814544.0,"servicios":1971237.0,"centros":{"MIECPP72":604848.0,"MISAMG72":806464.0,"MISASO72":403232.0},"filas":3},{"periodo":"2026-08","energia":1874718.0,"servicios":1973079.6,"centros":{"MIECPP72":624906.0,"MISAMG72":833208.0,"MISASO72":416604.0},"filas":3},{"periodo":"2026-09","energia":1795077.0,"servicios":1894136.1,"centros":{"MIECPP72":598359.0,"MISAMG72":797812.0,"MISASO72":398906.0},"filas":3}];
const pedidos=[[1, "Calidad", "Servicios y novedades por sede", "Parcial", "14/12/2026", "Autoevaluaciones y consulta de capacidad. Verificar estado actual de hospitalización y Psicología.", "3, 6"], [2, "Calidad", "Indicadores de calidad y acceso", "Utilizable", "Noviembre parcial", "Seguimiento institucional. Los tiempos de espera por sede requieren agenda local.", "3, 4"], [3, "Talento Humano", "Planta por cargo y sede", "Parcial", "2024 y 2026", "Las hojas 2024 y 2026 identifican vigencia. La tercera no acredita 2025. Faltan horas disponibles.", "3, 6"], [4, "Talento Humano", "Costo mensual de personal", "Parcial", "Septiembre", "La proyección anual se mantiene separada de la mano de obra reportada por Costos.", "5, 7"], [5, "Costos", "Costo por centro y servicio", "Parcial", "30/09/2026", "33 meses conciliados. Verificar distribución secundaria y la agrupación de urgencias y observación.", "5, 7"], [6, "Sistemas TIC", "Registros de atención y diagnósticos", "Parcial", "30/09/2026", "33 bases identificadas, 30 en las series. Revisar cuarto trimestre de 2024 y tablas ausentes.", "3, 4"], [7, "Comercial y Mercadeo", "Contratos y tarifas por pagador", "Parcial", "09/12/2026", "Se observa el panorama comercial. Faltan vigencia por acuerdo, tarifas y liquidación.", "6, 7"], [8, "Facturación", "Facturas y controles de servicios", "Utilizable", "31/10/2026", "34 hojas. Usar cabecera una vez por documento. Mantener separados controles ESE y facturas CEO.", "5, 7"], [9, "Cuentas Médicas", "Glosas y devoluciones", "Antecedente", "26/03/2026", "Dos versiones del mismo control histórico del CAIMI. Falta completar cobertura de red y corte.", "5"], [10, "Contabilidad", "Estados financieros y notas", "Utilizable", "30/09/2026", "Comparativo institucional en pesos. Requiere soporte de asignación para lectura por sede.", "5"], [11, "Presupuesto", "Ejecución de ingresos y gastos", "Utilizable", "31/10/2026", "Se verifican cierres y acumulados. No se acredita una partida específica de inversión.", "5, 7"], [12, "Tesorería", "Recaudo mensual por pagador", "Por verificar", "Sin confirmar", "Ubicar aplicaciones por pagador. Los saldos de cartera no miden pagos.", "5, 7"], [13, "Cartera", "Saldos por pagador y edad", "Utilizable", "31/10/2026", "Tres cortes. Se excluye copia. Mantener aparte el saldo sin centro.", "5"], [14, "Planeación", "Proyectos y plan de red", "Por verificar", "Sin confirmar", "Contrastar alternativas con proyectos aprobados y recursos ya comprometidos.", "1, 6, 8"], [15, "Subtécnica", "Programación y turnos", "Parcial", "Ene–jun 2026", "El agendamiento muestra citas cumplidas e incumplidas. Validar turnos, horas reales y disponibilidad después de junio. Ver Acceso y #metodo.", "3, 6"], [16, "Subtécnica", "Remisiones y atención pendiente", "Parcial", "Jul 2025 a jun 2026", "Referencia de urgencias del CAIMI. Faltan el desenlace, los cortes posteriores, la consulta ambulatoria y las otras sedes. Ver Acceso y #ficha.", "4, 6"], [17, "Biomédica", "Equipos y disponibilidad", "Antecedente", "23/10/2026", "Actualización requerida solo para novedades y disponibilidad de equipos de interés.", "3, 6"], [18, "Almacén", "Consumos valorizados no cubiertos", "En reserva", "30/09/2026", "Complemento condicionado. Primero conciliar los consumos incluidos en Costos.", "5, 7"], [19, "Activos Fijos", "Activos y depreciación no cubiertos", "En reserva", "30/09/2026", "Complemento condicionado. Corroborar la depreciación incluida antes de añadir rubros.", "5, 7"], [20, "Mantenimiento e Infraestructura", "Espacios y uso de la capacidad", "Parcial", "14/12/2026", "El REPS describe capacidad registrada. Verificar uso, planos y disponibilidad física.", "3, 6"]],textoContrato=[[1, "Alistamiento", "Realizar el alistamiento y validar con la supervisión el alcance y las unidades funcionales objeto de análisis, el cronograma, las fuentes prioritarias, los responsables institucionales y la matriz de requerimiento de información.", "#contrato, #ruta y #metodo. Hoja Solicitudes.", "Confirmar con supervisión las siete sedes, los responsables y el calendario."], [2, "Auditoría", "Auditar, depurar y documentar las fuentes institucionales suministradas oportunamente por la E.S.E., verificando períodos, calidad, completitud, consistencia y trazabilidad. La actividad no comprende la reconstrucción de bases inexistentes o no entregadas.", "#metodo y #fuentes. Series de apoyo, controles de consistencia y cobertura.", "Aclarar códigos, períodos faltantes y filtros de extracción por sistema."], [3, "Caracterización", "Caracterizar comparativamente las unidades objeto de análisis de la red en sus dimensiones asistencial, epidemiológica, operativa, financiera, territorial y de capacidad instalada, mediante fichas gerenciales construidas con la información disponible; esta actividad no constituye una auditoría exhaustiva de cada servicio o sede.", "#ficha, #red, #oferta y #bi. Perfiles, demografía y estados institucionales.", "Verificar horas, turnos, producción efectiva y correspondencias entre sedes y centros."], [4, "Demanda", "Analizar el perfil epidemiológico y la información RIPS/CIE-10, incluyendo las principales condiciones y episodios, recurrencia, estacionalidad, demanda, remisiones y brechas de resolutividad, con el nivel de detalle que permita la información disponible y que resulte suficiente para soportar decisiones de red y oportunidades para el CAIMI.", "#ficha y #metodo. Hojas Acceso, Perfiles, CUPS y CIE-10.", "Ampliar las remisiones ambulatorias y confirmar el desenlace de las solicitudes."], [5, "Finanzas", "Realizar el análisis económico-financiero institucional y por unidad funcional, integrando producción, facturación, glosas, costos directos e indirectos, costo unitario y resultado gerencial cuando exista trazabilidad suficiente, aplicando como metodología base el costeo por absorción utilizado por la E.S.E.", "#bi para el resultado de la ESE, #costos para los centros y #facturacion para el control documental.", "Conciliar la cápita, las glosas, la distribución secundaria y la producción por unidad funcional."], [6, "Mercado y habilitación", "Realizar una prefactibilidad documental de mercado y habilitación para las oportunidades que resulten seleccionadas, considerando, según la información disponible, pagadores/EPS, oferta competidora, REPS, infraestructura, talento humano, equipos, interdependencias, CAPEX de referencia y tiempos estimados. Esta actividad no incluye negociación directa con EPS, estudios de mercado primario ni certificación formal de habilitación.", "#piloto, #oferta y #nota. Alternativas y condiciones documentales.", "Verificar pagadores, oferta comparable, habilitación, recursos e inversión inicial."], [7, "Modelación", "Elaborar ejercicios de modelación financiera de prefactibilidad para las oportunidades que resulten priorizadas, siempre que la información disponible y validada permita realizar estimaciones razonables. Según corresponda, los ejercicios podrán incorporar ingresos esperados, estructura de costos, margen de contribución, punto de equilibrio y escenarios básicos de sensibilidad. El número y nivel de detalle de los modelos dependerán de la suficiencia, calidad y trazabilidad de la información disponible dentro del plazo contractual.", "#nota, #costos y #energia. Modelos ilustrativos en Nota EPS y Solar.", "Sustituir ejemplos por cifras validadas de demanda, costos, remuneración y capacidad."], [8, "Portafolio", "Estructurar un portafolio priorizado de oportunidades para el CAIMI con base en los resultados obtenidos, señalando su nivel de viabilidad, principales condiciones de implementación y recomendaciones generales. El número final de oportunidades incluidas dependerá de la evidencia disponible y de los filtros técnicos y financieros aplicados; no existe obligación de recomendar un número mínimo de servicios ni de incluir alternativas que no cuenten con sustento suficiente.", "#piloto y #ruta. Portafolio asistencial condicionado. El piloto solar se analiza por separado.", "Aprobar solo opciones respaldadas por evidencia de capacidad, seguridad y efecto neto en la red."], [9, "Entrega", "Entregar el paquete final de consultoría compuesto por informe consolidado, presentación ejecutiva, matriz de trazabilidad, hoja de ruta general de implementación y los anexos técnicos y financieros que soporten los análisis efectivamente desarrollados. Cuando resulte pertinente y viable con la información disponible, se incorporarán archivos Excel de soporte y/o un tablero gerencial básico en Excel o herramienta equivalente, junto con la socialización institucional de los resultados.", "#entregables, #contrato y #ruta. Informe, presentación, hoja de ruta, matriz y anexos.", "Documentar revisión institucional, entrega y socialización."]];
const jump=(to,h,t)=>`<a class="vjump" href="#${to}"><i>${icon(nav.find(x=>x[1]===to)?.[2]||'arrow-right')}</i><div><strong>${h}</strong><small>${t}</small></div>${icon('arrow-right')}</a>`;
const vv={solyear:0,program:0,mode:0,service:3,example:{},solar:{},eps:{},checks:{}};
const price=v=>v==null?'ND':cash(v),n2=v=>fmt(v,2),vpercent=v=>fmt(v,1)+' %';
const tagrow=(a,n=0)=>`<div class="vhigh">${a.map(([label,value,sub],j)=>`<div class="vhi theme${(j+n)%5}"><small>${label}</small><b>${value}</b><span>${sub}</span></div>`).join('')}</div>`;
const optV=(k,options)=>`<div class="tabs vopts">${options.map((t,i)=>`<button class="${i===vv[k]?'active':''}" data-vsel="${k}" data-key="${i}" aria-pressed="${i===vv[k]}">${t}</button>`).join('')}</div>`;
const resource=(h,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="link">${h} ${icon('external-link')}</a>`;
const vbar=(items,limit)=>`<div class="vbars">${items.map(([k,n,txt],i)=>`<div><small>${k}</small><div><i style="width:${100*Math.min(n/limit,1)}%"></i></div><b>${txt}</b></div>`).join('')}</div>`;
const stampV=(h,d)=>`<div class="vstamp"><strong>${h}</strong><p>${d}</p></div>`;
const vhelp=(h,d,items)=>box(h,d,items.map(([h,t],i)=>item(String(i+1).padStart(2,'0'),h,t)).join(''));
function v2downloads(){return box('Anexos de la versión 4','20 de diciembre de 2026 · Datos de apoyo y criterios de decisión',`<div class="pair">${stampV('Series de apoyo','Incluye auditoría financiera, 34 hojas de facturación, comparativos por sede, CIE-10, costos y valores por servicio.') }${stampV('Fichas de decisión · 22 hojas','Conciliación de diciembre de 2024, seguimiento contractual, escenarios por servicio y modelos para EPS y energía.')}</div><div class="actions">${download('series-de-apoyo.zip','Series CSV')}${download('decisiones.xlsx','Decisiones en Excel')}${link('metodo','Fuentes y método')}</div>`)}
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
 jump('valor','Comparar ocho servicios por contribución y acceso','Comparar agendas de ecografía y consultas a precios hipotéticos editables.')+box('Orden de evaluación','Seleccione una línea para revisar evidencia, condiciones y decisión.',optV('program',programs.map(p=>p[0]))+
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
 return top('Método, fuentes e Índigo','Trazabilidad de la versión 4 · Uso de reportes institucionales',link('fuentes','Áreas participantes'))+
 box('Seguimiento de la atención','La ESE comunicó la actualización de Índigo el 4 de diciembre. Esta aplicación analiza exportaciones agregadas y funciona sin conexión al sistema clínico.',
 `<div class="vchain">${[['calendar-days','Agenda','Cupos y horas'],['activity','Atención','Sede y CUPS'],['file-text','RIPS','Soporte clínico'],['microscope','Validación','Calidad del dato'],['clipboard-check','Seguimiento','Acceso y resolución']].map(([i,a,b])=>`<div>${icon(i)}<b>${a}</b><small>${b}</small></div>`).join('')}</div>`+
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


// Todas las ventanas conservan los cortes de cada fuente.
const F=D3, docs4=DOCUMENTOS, costSeries4=CENTROS;
const newState4=(s,k)=>({s,k,y:0,w:3,month:0,sheet:11,cmp:false,hidden:new Set(),bench:0});
const care4=newState4(2,0), billing4=newState4(0,5), costs4=newState4(0,12);
let sel3=care4;
const clinicalMetrics=[0,1,2,3], billingMetrics=[5,4,14,6,13,15,16], costMetrics=[12,7,8,9,10,11];
function selectDomain4(page){
 sel3=['facturacion','muestra','conciliar'].includes(page)?billing4:page==='finanzas'?costs4:care4;
 if(!metricList().includes(sel3.k)){sel3.k=metricList()[0];sel3.hidden.clear()}
}
function metricList(){return sel3===billing4?billingMetrics:sel3===costs4?costMetrics:clinicalMetrics}
const vyears=['2026 al corte','2025','2024','Consolidado 2024–2026'],win3=['Ene – sep','Ene – jun','Jul – sep','Vigencia disponible'];
const classes3=['Consultas AC','Procedimientos AP','Hospitalización AH','Urgencias AU','Facturas CEO · número','Facturación CEO · COP','Controles ESE · número','Mano de obra','Gastos generales','Consumo','Activos fijos','Dispensación','Costos · COP','W por líneas · COP','Control ESE · COP','W por documento · COP','Detalle AF · COP'];
const years3=[2026,2025,2024], yy3=i=>i===3?'2024–2026':years3[i],name3=(s=sel3.s)=>F.areas[s],q3=n=>n==null?'ND':n==='<10'?'&lt;10':fmt(n);
const options3=F.areas.map((n,i)=>i===0?'Total institucional':n);
const month3=p=>months[+p.slice(-2)-1]+' '+p.slice(0,4);
function dates3(i=sel3.y,w=sel3.w){
 return F.periods.filter(p=>(i===3||+p.slice(0,4)===years3[i])&&(w===3|| +p.slice(-2)<=[9,6,9][w]&&(w!==2||+p.slice(-2)>6)));
}
const pos3=(p,k,s=sel3.s)=>{
 const month=F.periods.indexOf(p);
 if(k<4)return F.m[s][month]?.[k]??null;
 if(k>=7&&k<=12)return costSeries4[s][month]?.[k-7]??null;
 return docs4.m[s][month]?.[billingMetrics.indexOf(k)]??null
};
const cop3=k=>k>=5&&k!==6, pretty3=(k,n,short=false)=>n==null||typeof n==='string'?q3(n):!cop3(k)?fmt(n):short?mill(n):k<=12&&k>=7?'$'+fmt(n,2):cash(n);
function grouped3(s,y,pr,w=sel3.w,month=0){
 const group=y===3?years3:[years3[y]],t=dates3(y,w);
 let source=(month?[t[month-1]]:w===3?group:t).map(p=>docs4.f[s+'-'+p][pr]);
 return Object.fromEntries(docs4.keys.map((key,i)=>[key,total(source.map(r=>r[i]))]));
}
function measure3(k,s=sel3.s,y=sel3.y,w=sel3.w){
 const series=dates3(y,w);let xs=series.map(p=>pos3(p,k,s));
 let obs=xs.filter(Number.isFinite),non=xs.some(n=>n==='<10');
 let value=obs.length&&!non?total(obs):null;
 if(k>=7&&k<=12&&value!=null)value/=100;
 if([4,5,6,13,14,15,16].includes(k)){
  const v=grouped3(s,y,k===4||k===5?'CEO':k===6||k===14?'ESE':'TOTAL',w);
  value=v[({4:'documentos',5:'wUnico',6:'documentos',13:'wBruto',14:'wUnico',15:'wUnico',16:'afBruto'})[k]]
 }
 if(k<4)value=F.partial[s+'-'+y+'-'+w][k];
 const n=xs.filter(x=>x!=null&&x!=='ND').length;
 const len=y===3?series.length-Number(w===3&&(k<4||k>=7&&k<=12)):y===0&&w===3?(k<4||k>=7&&k<=12?9:10):series.length;
 const flagged=n<len, reserved=k>=4&&value==null;
 const cover=reserved?'Desglose reservado':y===3||flagged?`${n} de ${len} meses${value==='<10'?' · reserva':''}`:months[+series[0].slice(-2)-1]+' – '+months[+series[n-1].slice(-2)-1]+' '+yy3(y);
 return {value,cover,flagged,series,xs,n,non,reserved}
}
function profile3(y=sel3.y,s=sel3.s,w=sel3.w){
 const yr=years3[y],tag=y===3?'Consolidado '+w:yr+'-'+(w===2?'07':'01')+' a '+yr+'-'+(w===1?'06':w===3&&y===1?'12':'09');
 return F.r[s][F.labels.indexOf(tag)]
}
function rangeLabel4(){
 const y=sel3.y,w=sel3.w,ps=dates3().filter(p=>sel3===billing4||p!=='202610');
 if(y===3&&w!==3)return win3[w]+' de cada año · 2024–2026';
 return month3(ps[0])+' – '+month3(ps.at(-1))
}
const filter3=(skip=false)=>`<div class="zfilters">${choose('zsite','Sede o conjunto',options3,sel3.s,'map-pin')}${choose('zyear','Vigencia',vyears,sel3.y,'calendar-days')}${skip?'':choose('zrange','Período de cada año',win3,sel3.w)}</div>`;
const heads3=(h,sub)=>`<div class="ztitle"><div><h1>${h}</h1><p>${sub}</p></div>${filter3()}</div>`;
function zstats(keys){
 const labels=['Consultas','Procedimientos','Hospitalizaciones','Urgencias'];
 return `<div class="stats zstats">${keys.map((k,i)=>{
 const {value,cover,xs,flagged,non}=measure3(k);
 let ov=xs.filter(Number.isFinite);
 const s1='Registros';
 const detail=pretty3(k,value);
 let delta=sel3.y<2?'<span class="zdelta">Sin base comparable</span>':'';
 if(sel3.y<2){
 const prior=measure3(k,sel3.s,sel3.y+1,sel3.w);
 const comp=prior.series.filter(p=>sel3.y===1||sel3.w!==3||+p.slice(4)<=(k<4||k>=7&&k<=12?9:10));
 const pv=comp.map(p=>pos3(p,k));
 if(!flagged&&Number.isFinite(value)&&pv.length===ov.length&&pv.every(Number.isFinite)&&total(pv)>0){
 const old=total(pv)/(k>=7&&k<=12?100:1);
 delta='<span class="zdelta">'+pct(value,old)+' vs. '+yy3(sel3.y+1)+' · mismos meses</span>'
 }
 }
 return `<button class="stat s${i}" data-zmetric="${k}" aria-pressed="${sel3.k===k}" title="${labels[k]} · ${detail} · ${s1}"><span class="stathead"><span class="symbol">${icon(['stethoscope','activity','hospital','heart-pulse'][i])}</span>${labels[k]}</span><span class="money"><strong>${pretty3(k,value,true)}</strong>${ov.length>1&&!flagged&&ov.length===xs.filter(n=>n!=null).length?spark(ov,i):''}</span><span class="delta"><b class="${flagged?'zpart':''}">${cover}</b>${flagged&&value!=null?' · Parcial':cop3(k)&&value!=null?' · '+detail:''}</span>${delta}</button>`
 }).join('')}</div>`
}
const sync3=()=>{if(sel3!==care4)return;ui.site=sel3.s>=3&&sel3.s<=9?sel3.s-3:7;ui.interval=({3:0,0:0,1:2,2:1})[sel3.w];window.ripsPeriodo(name3(),sel3.y,sel3.w)};
document.addEventListener('click',e=>{if(e.target.closest('a[href="#ficha"]')&&['red','resumen','rips'].includes(ui.page))sync3()});
window.sincronizarV3=(s,y,w)=>{sel3.s=s==='Todos los códigos'?0:F.areas.indexOf(s);sel3.y=y;sel3.w=w;sel3.month=0;sel3.hidden.clear();ui.site=sel3.s>=3&&sel3.s<=9?sel3.s-3:7};
function chart3(){
 const k=sel3.k,y=sel3.y,cmp=sel3.cmp&&y!==3;
 const cohorts=y===3?[3]:cmp?[y,...[0,1,2].filter(j=>j!==y)]:[y];
 const xx=cmp?dates3(1).map(p=>p.slice(4)):dates3().filter(p=>p!=='202610'||!(k<4||k>=7&&k<=12));
 const unit=k>=7&&k<=12?100:1;
 const data=cohorts.map(j=>xx.map(p=>{const val=pos3(cmp?years3[j]+p:p,k);return typeof val==='number'?val/unit:val}));
 const ticks=xx.map(p=>p.length===2?months[+p-1]:month3(p));
 return {cohorts,data,ticks,cmp}
}
const palette3=['var(--royal)','var(--teal)','var(--slate)'];
function ztrend(){
 const k=sel3.k,{cohorts,cmp}=chart3(),options=metricList();
 const legend=cohorts.map((y,i)=>`<button class="key ${sel3.hidden.has(i)?'off':''}" style="--key:${palette3[i]}" data-zlegend="${i}" aria-pressed="${!sel3.hidden.has(i)}">${yy3(y)}</button>`).join('');
 return box('Evolución mensual',options3[sel3.s]+' · '+(sel3===care4?'':rangeLabel4()+' · ')+(cop3(k)?'Millones de COP':k===4||k===6?'Documentos':'Registros'),
 `<div class="legend zlegend">${legend}${sel3.y!==3?`<button class="btnlink" data-zcmp aria-pressed="${cmp}">${cmp?'Solo '+yy3(sel3.y):'Comparar años'}</button>`:''}</div><div id="chart" class="chart"></div><div class="bottomline"><span>${k===13?'W repite la cabecera en cada línea':k===4?'Cuenta de facturas, sin controles ESE':k===5?'W una vez por factura CEO':'Los vacíos indican datos sin soporte o reservados'}</span><button class="btnlink" data-ztable>${icon('table-2')}Ver tabla</button></div>`,choose('zmetric','Indicador de la gráfica',options.map(j=>classes3[j]),options.indexOf(k)),'chartbox')
}
function zdraw(){
 const el=$('#chart');if(!el)return;
 const k=sel3.k,{cohorts,data,ticks,cmp}=chart3(),active=cohorts.map((_,i)=>i).filter(i=>!sel3.hidden.has(i)),div=cop3(k)?1e6:1;
 let obs=active.flatMap(i=>data[i]).filter(Number.isFinite).map(x=>x/div);
 if(!obs.length){el.innerHTML=stampV('Sin serie mensual para esta selección','Revise la cobertura del período. Los grupos pequeños se muestran por intervalos o se reservan.');return}
 const max=Math.max(.001,...obs),min=Math.min(0,...obs);
 const mag=10**Math.floor(Math.log10((max-min)/4)),st=Math.ceil((max-min)/4/mag*2)*mag/2,base=Math.floor(min/st)*st,steps=Math.ceil((max-base)/st);
 const W=el.clientWidth,H=el.clientHeight,left=W<410?45:60,right=W-24,bt=H-29,top=12;
 if(W<100||H<40)return;
 const px=i=>left+(right-left)*i/(ticks.length-1),py=v=>bt-(bt-top)*(v/div-base)/(steps*st),stride=Math.max(1,Math.ceil(ticks.length*(sel3.y===3?64:31)/(right-left)));
 const axis=list(0,steps).map(i=>`<line class="track" x1="${left}" x2="${right}" y1="${py((base+i*st)*div)}" y2="${py((base+i*st)*div)}"/><text x="${left-7}" y="${py((base+i*st)*div)+4}" text-anchor="end">${fmt(base+i*st,Math.max(0,-Math.floor(Math.log10(st))+(st%1?1:0)))}</text>`).join('')+
 ticks.map((t,i)=>{let last=i===ticks.length-1;return last||i%stride===0&&ticks.length-1-i>=stride?`<text text-anchor="middle" x="${px(i)}" y="${H-4}">${sel3.y===3?t.replace(' 20',' ’'):t.slice(0,3)}</text>`:''}).join('');
 const strokes=active.slice().reverse().map(i=>{
 let line='',dots='',start=true;
 data[i].forEach((v,j)=>{if(!Number.isFinite(v)){start=true;return}
 line+=(start?' M':' L')+px(j)+' '+py(v);start=false;dots+=`<circle cx="${px(j)}" cy="${py(v)}" r="${ticks.length>20?3.1:4.3}" fill="${palette3[i]}"/>`});
 return (!i&&data[i].every(Number.isFinite)?`<path d="${line} V${bt} H${left}Z" fill="url(#area)"/>`:'')+`<path d="${line}" stroke="${palette3[i]}" stroke-width="${i?2.1:3}" fill="none" ${i===2?'stroke-dasharray="6 5"':''}/>${dots}`
 }).join('');
 const hints=ticks.map((t,j)=>{const x=px(j),l=j?(px(j-1)+x)/2:x-15,r=j===ticks.length-1?W:(px(j+1)+x)/2;
 const desc=active.map(i=>(cmp?yy3(cohorts[i])+' · ':'')+pretty3(k,data[i][j]));
 return `<div class="point" role="img" tabindex="0" aria-label="${t+' · '+desc.join(' / ')}" style="left:${l}px;width:${r-l}px;--p:${x-l}px;--tip:${Math.max(0,Math.min(W-190,x-95))-l}px"><span class="hint">${t}<br>${desc.join('<br>')}</span></div>`}).join('');
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-label="${classes3[k]+' de '+name3()}" role="img"><defs><linearGradient id="area" x2="0" y2="100%"><stop stop-color="var(--royal)" stop-opacity=".16"/><stop offset="1" stop-color="var(--royal)" stop-opacity=".01"/></linearGradient></defs>${axis}${strokes}</svg>${hints}`
}
function zrank(){
 const k=sel3.k,g=sel3.s===2||sel3.s>=3&&sel3.s<=9?2:1,ids=list(3,g===2?9:16);
 const a=ids.map(j=>[j,measure3(k,j).value]).sort((a,b)=>(b[1]??-1)-(a[1]??-1));
 const max=Math.max(1,...a.map(v=>v[1]).filter(Number.isFinite));
 return box(classes3[k].split(' · ')[0]+' por sede',name3(g)+' · '+measure3(k,g).cover+(measure3(k,g).flagged?' · Parcial':''),
 `<div class="rank zrank">${a.map(([j,v])=>`<button class="bar ${j===sel3.s||sel3.s<3&&j===9?'selected':''}" data-zsite="${j}" aria-label="${name3(j)+' · '+pretty3(k,v)}"><span>${name3(j)}</span><span class="rail"><i style="width:${Number.isFinite(v)?Math.max(0,v*100/max):0}%"></i></span><b>${pretty3(k,v,true)}</b></button>`).join('')}</div><div class="bottomline"><span>${pretty3(k,measure3(k,g).value,true)} · ${name3(g).toLowerCase()}</span>${k<4?link('red','Comparar sedes'):''}</div>`,'','rankbox')
}
const zrow=(y,s=sel3.s)=>clinicalMetrics.map(k=>{const m=measure3(k,s,y);return pretty3(k,m.value)+(m.flagged&&m.value!=null?' *':'')});
const careLimits4=()=>fine('Se excluyó el último trimestre de 2024 por fechas incompatibles. Ese año faltan procedimientos y urgencias de abril, mayo, julio y agosto. En abril de 2025 faltan urgencias. Los registros se presentan por tipo de atención y pueden corresponder al mismo paciente.');
function zcompare(rips=false){
 const rows=[2,1,0,3].map(y=>{const p=profile3(y);return [yy3(y),...zrow(y),...(rips?[q3(p[2])]:[]),q3(p[1]),q3(p[6])]});
 return box(rips?'Demanda y episodios':'Actividad por vigencia',options3[sel3.s]+' · '+win3[sel3.w],
 table(['Vigencia','Consultas','Procedimientos','Hospitalización','Urgencias',...(rips?['Claves AC']:[]),'Documentos AC','Episodios AC'],rows,1,[2,1,0,3].indexOf(sel3.y))+
 fine('* Total parcial de los meses disponibles. ND indica falta de datos o reserva. Los documentos de usuario y episodios de consulta se recalculan para el conjunto del período. Evite sumar las filas.')+careLimits4(),exportBtn())
}
function coverage4(){
 const {s,k,y,w}=sel3,years=y===3?[2,1,0]:[y];
 const key=['consultas','procedimientos','hospitalizaciones','urgencias'][k];
 const lines=years.map(i=>{
 const ticks=dates3(i).filter(p=>p!=='202610');
 return `<div class="yr4"><strong>${yy3(i)}</strong><div>${months.map((m,j)=>{
 const active=ticks[j],v=active?pos3(active,k):null;
 const present=active&&v!=null&&v!=='ND';
 return `<span role="img" class="${!active?'out4':present?'ok4':'gap4'}" title="${m+' '+yy3(i)+' · '+(!active?'Fuera del período':present?pretty3(k,v):'Sin soporte')}" aria-label="${m+' '+yy3(i)+' · '+(!active?'Fuera del período':present?'Disponible':'Sin soporte')}">${m}</span>`
 }).join('')}</div></div>`
 }).join('');
 const current=measure3(k);
 const title=current.flagged?'Cobertura parcial':'Cobertura del período';
 const hint=`<div class="key4"><span>Con datos</span><span>Sin soporte</span><span>Fuera de selección</span></div>`;
 return box(title+' · '+key,options3[s]+' · '+current.cover,lines+hint+fine('Cada mes se clasifica por disponibilidad de la fuente. Una casilla sin soporte queda fuera del subtotal. Para interpretar los cambios, revise la cobertura antes de comparar.'),w!==0||!sel3.cmp||y===3?'<button class="btnlink" data-zsame>Comparar enero a septiembre '+icon('arrow-right')+'</button>':'')
}
function insight4(){
 const {s,k}=sel3,{value,flagged}=measure3(k),g=s<3?s:s<=9?2:1;
 const leaders=list(3,g===2?9:16).map(j=>[j,measure3(k,j).value]).filter(a=>Number.isFinite(a[1])).sort((a,b)=>b[1]-a[1]);
 const [site,amount]=s<3?(leaders[0]||[]):[s,value],den=measure3(k,g).value;
 const label=['consultas','procedimientos','hospitalizaciones','urgencias'][k];
 const base=g===0?'del total institucional':g===1?'de las 14 sedes':'de las 7 sedes';
 const title=Number.isFinite(amount)&&den>0?`<span><b>${name3(site)}</b> registró el <b>${fmt(amount/den*100,1)} %</b> de las ${label} ${base}${flagged?' en los meses disponibles':''}.</span>`:`<span>${options3[s]} · Revise la cobertura de ${label} para este período.</span>`;
 return `<div class="signal4">${icon('chart-pie')}${title}${link('ficha','Ver perfil clínico')}</div>`
}
function careFlow4(){
 const path=[['red','Comparar sedes','Actividad de la red y unidades de atención'],['ficha','Conocer la demanda','Diagnósticos, edades y episodios'],['oferta','Revisar la capacidad','Servicios, espacios y talento humano'],['piloto','Evaluar el piloto','Acceso y especialidades del CAIMI']];
 return box('De la atención a las decisiones','Recorrido por la red asistencial',`<div class="journey4">${path.map(([to,title,hint],j)=>`<a class="step4 theme${j}" href="#${to}"><span>0${j+1} ${icon('arrow-up-right')}</span><b>${title}</b><small>${hint}</small></a>`).join('')}</div>`,link('contrato','Consultar el alcance'))
}
function zover(){
 return heads3('Resumen ejecutivo','Actividad asistencial · 14 sedes de la red · 7 principales')+zstats(clinicalMetrics)+insight4()+
 `<div class="split">${ztrend()}${zrank()}</div>`+
 coverage4()+zcompare()+careFlow4()
}

function zdemand(){
 const p=profile3();
 return heads3('Demanda y RIPS','Fecha de atención · Consultas, procedimientos, hospitalización y urgencias')+zstats([0,1,2,3])+
 jump('ficha','Explorar la ficha de '+name3(),'Diagnóstico CIE-10, episodios y cursos de vida para la selección actual.')+zcompare(true)+
 `<div class="split">${ztrend()}${zrank()}</div>`+
 box('Frecuencia y recurrencia',options3[sel3.s]+' · '+yy3(sel3.y),mini([['Días por condición',q3(p[5])],['Episodios estimados',q3(p[6])],['Documentos con repetición',q3(p[7])],['Con recurrencia',q3(p[8])]])+fine('El mismo documento y grupo principal de diagnóstico inician otro episodio después de más de 30 días. Los períodos sin datos pueden fragmentar episodios.'))+
 zmonthly([0,1,2,3])
}
function zmonthly(keys){
 return box('Detalle mensual',options3[sel3.s]+' · '+yy3(sel3.y),table(['Mes',...keys.map(k=>classes3[k])],dates3().filter(p=>p!=='202610').map(p=>[month3(p),...keys.map(k=>{let v=pos3(p,k);return pretty3(k,v!=null&&k>=7&&k<=12?v/100:v)})]))+fine((keys[0]<4?'RIPS por fecha de atención. ':'Importes en pesos. ')+'Un cero corresponde a una fuente disponible. ND y los recuentos inferiores a diez no se convierten en cero.'),exportBtn())
}
function zred(){
 const j=sel3.s<3?9:sel3.s,t=F.mapa[j-3],s=sites[j-3],p=profile3(sel3.y,j);
 return heads3('Red de atención','Seleccione una sede para consultar su ficha')+
 box('Actividad asistencial por sede',vyears[sel3.y]+' · '+win3[sel3.w]+' · RIPS',
 table(['Ámbito','Consultas','Procedimientos','Hospitalización','Urgencias','Documentos AC','Episodios AC'],F.areas.map((t,i)=>{const r=profile3(sel3.y,i);return [`<button class="btnlink" data-zsite="${i}">${options3[i]}</button>`,...zrow(sel3.y,i),q3(r[1]),q3(r[6])]}),1,sel3.s)+fine('Las tres primeras filas son grupos superpuestos. Un documento puede figurar en varias sedes. Los perfiles del grupo se calculan sobre el conjunto. * Cobertura parcial. ND indica reserva o falta de datos.')+careLimits4(),exportBtn())+
 box('Ficha de '+t.sede,'REPS '+t.reps+' · Centro de atención '+t.centro,mini([['Consultas AC',q3(p[0])],['Documentos AC',q3(p[1])],['Episodios',q3(p[6])],...(s?[['Servicios declarados en julio',s.capacity[0]],['Consultorios externos',s.capacity[1]],['Registros de planta',s.capacity[7]]]:[])])+
 `<div class="actions"><button class="btnlink" data-zopen="ficha" data-zid="${j}">Ver ficha RIPS</button>${s?`<button class="btnlink" data-go="oferta" data-id="${j-3}">Servicios y capacidad</button>`:''}</div>`,tag(sel3.s<3?'Ficha destacada':'Sede seleccionada','teal'))+
 box('Identificación de unidades','Códigos por sistema · Capacidad de las siete principales al 14 dic 2026',table(['Sede','Zona propuesta','REPS','Centro','Consultorios externos','Urgencias'],F.mapa.map((r,i)=>[r.sede,sites[i]?.zone||'Rural',r.reps,r.centro,sites[i]?.capacity[1]??'ND',sites[i]?.capacity[2]??'ND']),2,j-3)+fine('La selección de las siete sedes y la zona del CAIMI requieren confirmación de supervisión. ND indica que la ficha detallada de capacidad está pendiente.'),exportBtn())
}
const recon3=(a,b,c)=>table(['Concepto','Total','CEO · facturas','ESE · controles'],[['Líneas','filas',fmt],['W · Suma de líneas','wBruto',cash],['Menos W repetido','wRepetido',cash],['W · Una vez por B','wUnico',cash],['Documentos distintos','documentos',fmt],['Detalle AF','afBruto',cash],...(a.excesoAF==null?[]:[['Posible exceso AF','excesoAF',cash],['AF ajustado','afAjustado',cash],['Diferencia AF ajustado − W único','delta',cash],['Documentos con diferencia','diferencias',fmt]])].map(([h,k,fn])=>[h,...[a,b,c].map(r=>fn(r[k]))]),1,3);
function bridge3(a,b,c){
 return `<div class="zbridge">${[['Suma de W',a.wBruto,fmt(a.filas)+' líneas'],['Menos W repetido',a.wRepetido,fmt(a.filasRepeticionW)+' posiciones adicionales'],['Total por documento',a.wUnico,fmt(a.documentos)+' documentos B']].map(([h,v,l],i)=>`<div class="theme${i===1?4:i===2?1:0}">${i?'<b>'+(i===1?'−':'=')+'</b>':''}<span>${h}<strong>${cash(v)}</strong><small>${l}</small></span></div>`).join('')}</div>`+
 `<div class="zdistribution"><div><strong>Facturas CEO</strong><b>${cash(b.wUnico)}</b>${fmt(b.documentos)} documentos</div><div><strong>Controles ESE</strong><b>${cash(c.wUnico)}</b>${fmt(c.documentos)} documentos</div></div>`+
 fine('Cada línea puede corresponder a un servicio distinto con el mismo total de cabecera. Al contar W una vez por número B se conservan esos servicios. Los controles de capitación requieren la liquidación contractual para determinar el ingreso.')
}
function zfact(){
 const ps=dates3(),m=sel3.month,group=['TOTAL','CEO','ESE'].map(pr=>grouped3(sel3.s,sel3.y,pr,sel3.w,m)),[a,b,c]=group;
 const periods=m?[ps[m-1]]:ps;
 return box('Documentos por prefijo',options3[sel3.s]+' · '+(m?month3(periods[0]):rangeLabel4())+' · COP',
 `<div class="duo4">${[b,c].map((r,i)=>`<div class="theme${i}"><span>${icon(i?'clipboard-list':'receipt-text')}${i?'Controles ESE':'Facturas CEO'}</span><strong>${cash(r.wUnico)}</strong><small>${fmt(r.documentos)} documentos · ${i?'Valor de control de cápita':'Valor de cabecera sin repetición'}</small></div>`).join('')}</div>`+
 fine('El cálculo utiliza la fecha X y el número de documento B con prefijo. ND indica falta de datos o reserva del desglose.')+`<div class="actions">${link('conciliar','Ver las 34 hojas de Excel')}${link('muestra','Consultar la muestra por CUPS')}</div>`,
 choose('zmonth','Filtrar facturación por mes',['Todo el período',...ps.map(month3)],m,'calendar-days'))+
 box('Conciliación por fecha de factura',options3[sel3.s]+' · '+(m?month3(periods[0]):rangeLabel4())+' · COP',
 recon3(...group)+fine('El estado «Facturado» aparece en los dos prefijos. La columna E distingue la clase de documento. El ajuste de AF exige indicios de copia de todo el detalle. Es independiente de la repetición de W.')+
 fine('W conserva el valor de cabecera en cada línea. W por documento elimina esa repetición. La columna Total reúne documentos de los dos tipos solo para reproducir el Excel.'),exportBtn())+
 box('Factura y control por mes','Diferencia = AF ajustado − W por documento · COP',table(['Mes','Líneas','W sin depurar','W único','N.º CEO','Valor CEO','N.º ESE','Control ESE','AF bruto','Diferencia'],periods.map(p=>{let [t,e,f]=['TOTAL','CEO','ESE'].map(pr=>grouped3(sel3.s,sel3.y,pr,sel3.w,ps.indexOf(p)+1));return [month3(p),fmt(t.filas),cash(t.wBruto),cash(t.wUnico),fmt(e.documentos),cash(e.wUnico),fmt(f.documentos),cash(f.wUnico),cash(t.afBruto),cash(t.delta)]}))+fine('Se reservan los importes por prefijo en grupos pequeños. Los totales anuales se calculan en origen. Si la ventana no cuenta con información suficiente se indica ND.'),exportBtn())+
 note('Cobertura histórica.','Entre enero de 2024 y junio de 2026 se identificaron 57.735 documentos del CAIMI exclusivos del detalle histórico de Fase I. Se conservan fuera de los libros de Fase II hasta conciliar los filtros de origen.','warn')
}
function zreconcile(){
 const h=docs4.h[sel3.sheet],g=['TOTAL','CEO','ESE'].map(pr=>grouped3(0,3,pr,3,sel3.sheet+1));
 const items=[h,h.CEO,h.ESE];
 return top('Conciliación de facturación','Total institucional · Reproducción de Excel por hoja física',choose('zsheet','Hoja original',docs4.h.map(t=>t.nombre+' '+t.periodo.slice(0,4)),sel3.sheet,'file-spreadsheet'))+
 box(h.nombre+' '+h.periodo.slice(0,4)+' · '+h.rango,'Libro de Facturación · W, Total Factura · COP',bridge3(...items)+recon3(...items)+fine('El total conjunto solo sirve para reproducir la hoja física. La columna B conserva el prefijo como parte del número de documento. Se incluyen filas ocultas. No sume las cabeceras de hojas distintas, pues hay documentos que aparecen en más de una.')+
 `<div class="actions"><button data-zdate class="primary">Abrir este mes por fecha de factura ${icon('arrow-right')}</button>${exportBtn()}</div>`)+
 box('Hoja de Excel y fecha de factura','Mismo mes nominal · Total institucional',table(['Medida','Hoja física','Fecha X','Fecha menos hoja'],[['Filas','filas',fmt],['Suma de W','wBruto',cash],['N.º de documentos','documentos',fmt],['W por documento','wUnico',cash],['CEO por documento','wUnico',cash,1],['Controles ESE','wUnico',cash,2],['Detalle AF','afBruto',cash]].map(([t,k,op,j=0])=>[t,op(items[j][k]),op(g[j][k]),op(g[j][k]-items[j][k])]))+
 fine('En esta hoja hay '+fmt(h.fueraMes)+' líneas con fecha fuera de mes. El tablero asigna el mes con X y depura B sobre todos los libros. En FEBRERO 2025 hay 109.416 líneas de enero. En MAYO 2026 hay 14.029 de julio.'),exportBtn())+
 box('Conciliación de los 34 meses','Todos los centros · 1 ene 2024 al 31 oct 2026 · COP',recon3(...['TOTAL','CEO','ESE'].map(pr=>grouped3(0,3,pr,3)))+
 fine('Se examinaron 7.305.327 líneas. Hay 635.985 posibles copias de detalle en documentos con AF equivalente al doble o triple de W y multiplicidad coincidente de los atributos de línea. Tras el ajuste analítico quedan 22 documentos con diferencias por un neto de −$161.417. El análisis conserva W una vez por B. Se requiere revisión de Facturación para resolver las diferencias.')+fine('Los 43.826 documentos entre hojas se cuentan una vez al consolidar por fecha. Los controles ESE no se reconocen como ventas a partir de esta exportación.'),exportBtn())+
 box('Control hoja por hoja','Abra una pestaña para reproducir su suma de Excel.',table(['Hoja','Rango','Líneas','W bruto','W por B en la hoja','AF bruto','Fuera del mes'],docs4.h.map((r,i)=>[`<button class="btnlink" data-zsheet="${i}">${month3(r.periodo)}</button>`,r.rango,fmt(r.filas),cash(r.wBruto),cash(r.wUnico),cash(r.afBruto),fmt(r.fueraMes)]),2,sel3.sheet),exportBtn())+
 box('Soportes de la revisión','Archivos por área y período, con valores de control y observaciones.',`<div class="actions">${download('series-de-apoyo.zip','Descargar anexos de auditoría')}${link('facturacion','Facturas y controles por sede')}</div>`)
}
const finLabels=['Costos por centro','Cartera y glosas','Estados financieros','Presupuesto'];
const finTabs4=()=>tabs('fin',finLabels);
function zdocuments(){
 const z=heads3('Facturas y controles','Facturación · Documentos por fecha de expedición')+
 tabs('docsView',['Detalle por fecha','Tendencia','Por sede','Por vigencia'])+
 note('Control documental.','El prefijo CEO identifica facturas y el prefijo ESE identifica controles de capitación. Para conocer el ingreso por cápita se requiere la liquidación de cada acuerdo. Las cifras de este módulo no miden ingreso reconocido, recaudo ni resultado operacional.');
 if(ui.docsView===0)return z+zfact();
 if(ui.docsView===1)return z+ztrend()+fine('Las cantidades corresponden a documentos, excepto el detalle AF y la suma de la columna W por líneas. Puede consultar la tabla de la serie seleccionada.');
 const sitesOnly=ui.docsView===2;
 const subset=sitesOnly?options3:[2,1,0,3].map(yy3);
 const rows=subset.map((label,i)=>{
 const y=sitesOnly?sel3.y:[2,1,0,3][i],s=sitesOnly?i:sel3.s;
 return [sitesOnly?`<button class="btnlink" data-zsite="${i}">${label}</button>`:label+(y===0&&sel3.w===3?' · ene–oct':''),...[4,5,6,14].map(k=>pretty3(k,measure3(k,s,y).value))]
 });
 return z+box(sitesOnly?'Documentos por sede':'Documentos por vigencia',(sitesOnly?rangeLabel4():options3[sel3.s]+' · '+win3[sel3.w])+' · COP',
 table([sitesOnly?'Sede o conjunto':'Vigencia','N.º facturas CEO','Valor CEO','N.º controles ESE','Valor de control ESE'],rows,1,sitesOnly?sel3.s:[2,1,0,3].indexOf(sel3.y))+
 fine('Se cuenta una vez cada número completo con su prefijo. ND indica que falta información o que hay pocos documentos para publicar el detalle. '+(sitesOnly?'Los primeros tres grupos se superponen. Elija una sede y abra Detalle por fecha para ver su serie.':'El consolidado ya incluye las vigencias anteriores.')),exportBtn())
}
function zsample(){
 const current=docs4.cs.filter(r=>!sel3.bench||r[12]!=null);
 return top('Muestra por CUPS','Facturación · CAIMI · Centro 0547 · Enero a septiembre de 2026',choose('zbench','Tipo de muestra',['Muestra CEO · 8 servicios','Con contrato · 6 servicios'],sel3.bench))+
 note('Análisis de líneas de factura.','La mediana describe el valor unitario en esta muestra. Para negociar se requieren los precios, exclusiones y condiciones del acuerdo vigente. Los precios del simulador se introducen por separado.')+
 box(sel3.bench?'Líneas clasificadas con contrato':'Referencia unitaria de las líneas CEO','Fecha de factura X · Valores en COP',
 (sel3.bench?table(['Prestación','CUPS','Documentos con contrato','Mediana unitaria'],current.map(r=>[r[1],r[0],fmt(r[11]),cash(r[12])]),2):
 table(['Prestación','CUPS','Documentos CEO','Mediana','Mínimo','Máximo'],current.map(([c,t,r,d,m,a,b])=>[t,c,fmt(d),cash(m),cash(a),cash(b)]),2))+
 fine('De 70.874 facturas CEO institucionales, 61.342 concilian en bruto antes de seleccionar sede y CUPS. Se exige suma de AF igual a W por B, AF y AD positivos y al menos diez documentos por código. La mediana corresponde a AF dividido por AD en cada línea.')+
 (sel3.bench?fine('La columna E identifica la clase con contrato. Los dos códigos pediátricos tienen menos de diez documentos en esta selección.'):''),exportBtn())+
 box('Concentración por entidad','Muestra CEO completa · Porcentaje de AF para el mayor pagador por CUPS',
 table(['CUPS','Entidades','Mayor % de AF','Mediana sin la mayor','Docs. con contrato','Mediana con contrato'],docs4.cs.map(r=>[r[0],r[8],fmt(r[9],2)+' %',cash(r[10]),fmt(r[11]),cash(r[12])]))+
 fine('Se usa el código de entidad AI. En siete servicios se conserva la mediana al retirar al principal pagador. ND indica menos de diez documentos. En la submuestra con contrato se mantienen seis medianas con base suficiente.')+
 note('Riesgo de concentración.','Entre las líneas con contrato, un pagador por código representa el 93,99 % del valor de abdomen total y el 90,67 % del de vías urinarias. En la muestra general, 96 de 163 líneas de abdomen y 101 de 152 de vías urinarias figuran sin contrato.','warn'),exportBtn())
}
function centerTable4(){
 return box('Acumulado por centro operativo',rangeLabel4()+' · COP',
 table(['Ámbito','Mano de obra','Generales','Consumo','Activos fijos','Dispensación','Total'],options3.map((label,i)=>[`<button class="btnlink" data-zsite="${i}">${label}</button>`,...[7,8,9,10,11,12].map(k=>pretty3(k,measure3(k,i).value))]),1,sel3.s)+
 fine('Las primeras tres filas corresponden a ámbitos superpuestos. La institución incluye centros administrativos, extramurales y otros operativos. Los grupos de sedes incluyen únicamente los centros operativos de esas unidades.'),exportBtn())
}

function zfinance(){
 if(ui.fin)return finHistorico();
 const z=heads3('Series financieras','Costos por centro · Antes del reparto secundario')+finTabs4();
 return z+box('Costo por componente',options3[sel3.s]+' · '+win3[sel3.w]+' · COP',table(['Componente','2024','2025','2026','Acumulado'],[7,8,9,10,11,12].map(m=>[m===12?'Total':classes3[m],...[2,1,0,3].map(y=>pretty3(m,measure3(m,sel3.s,y).value))]),1,5)+fine('En Vigencia disponible se incluyen doce meses en 2024 y 2025 y nueve en 2026. Los demás filtros limitan cada año al mismo período. La institución incluye costos de administración, otros operativos y extramurales. Los grupos de sedes solo incluyen los centros operativos identificados sin extramurales.'),exportBtn())+
 ztrend()+centerTable4()+zmonthly([7,8,9,10,11,12])+jump('costos','Centro de costos y simulador','Analizar por cuenta y estimar costos por prestación.')+
 note('Revisión pendiente.','En dos centros administrativos hay 102 coincidencias entre Consumo y Dispensación por centro, cuenta, mes, tercero e importe. Un lado de los pares suma $83.508.275,16. No se descontaron del total institucional.')
}
const proposals4=[
 ['881302','Eco abdomen total',354956],['881332','Eco vías urinarias',214902],['881432','Eco obstétrica transvaginal',187332],['881401','Eco pélvica ginecológica transvaginal',124958],
 ['881431','Eco obstétrica transabdominal',120240],['890250','Ginecobstetricia primera',79042],['890283','Pediatría primera',79000],['890383','Pediatría control',87400]
];
const hypothesis=[['Horas del bloque',4,.01,24],['Costo profesional · COP/h',120000,0,1e8],['Apoyo fijo por bloque · COP',60000,0,1e10],['Eventos nuevos por bloque',8,1,1000],['Reconocimiento del precio · %',90,0,100],['Variable por ecografía · COP',15000,0,1e8],['Variable por consulta · COP',5000,0,1e8],['Otras cargas por bloque · COP',0,0,1e10],...proposals4.map(([code,t,v])=>[code+' · '+t+' (COP)',v,0,1e10])];
let trial=hypothesis.map(r=>r[1]);
function zresult(){
 if(trial.some((n,i)=>n===''||!Number.isFinite(+n)||+n<hypothesis[i][2]||+n>hypothesis[i][3]||i===3&&!Number.isInteger(+n)))return note('Revise los campos.','Use valores válidos. Los eventos requieren un entero positivo y el reconocimiento debe estar entre 0 y 100 %.','warn');
 const [hrs,rate,base,n,net,vi,vc,burden]=trial.map(Number),fixed=hrs*rate+base+burden;
 const values=proposals4.map(([code,t],j)=>{
 const m=+trial[8+j];
 const u=m*net/100-(code.startsWith('88')?vi:vc),amount=u*n-fixed;
 return {code,t,u,amount,eq:u>0?Math.max(0,Math.ceil(fixed/u)):null}
 }).sort((a,b)=>b.amount-a.amount);
 const ceiling=Math.max(1,...values.map(x=>Math.abs(x.amount)));
 return (values[0].amount>0?stampV('Mayor contribución del escenario · '+values[0].t,cash(values[0].amount)+' por bloque con '+n+' eventos. Antes de ofertar, validar tarifa por pagador, capacidad adicional, habilitación y demanda referida.'):stampV('Sin contribución positiva','Ninguna alternativa cubre los costos del escenario. Revise la actividad incremental y los costos.'))+
 `<div class="zscales">${values.map(x=>`<div><span>${x.t}</span><i><b style="background:var(--${x.amount<0?'red':'teal'});width:${100*Math.abs(x.amount)/ceiling}%"></b></i><strong>${cash(x.amount)}</strong></div>`).join('')}</div>`+
 table(['CUPS','Aporte por evento','Equilibrio','6 eventos',n+' · elegido','10 eventos'],values.map(x=>[x.code,cash(x.u),x.eq==null?'Sin margen':fmt(x.eq),cash(6*x.u-fixed),cash(x.amount),cash(10*x.u-fixed)]))+
 fine('Fijos por bloque '+cash(fixed)+'. Aporte por evento = precio supuesto × porcentaje reconocido − costo variable. Contribución = eventos × aporte − fijos. Equilibrio redondeado hacia arriba. La barra representa la magnitud. Un saldo negativo aparece en rojo.')+
 `<div class="actions"><button class="btnlink" data-zsave>${icon('download')}Exportar escenario</button></div>`
}
function zproposal(){
 return top('Valor por servicio','CAIMI · Simulación prospectiva para Neiva y Huila',link('piloto','Ver condiciones del piloto'))+
 box('Qué validar primero','Dos objetivos con indicadores diferentes',`<div class="pair">${stampV('Potencial económico · Ecografía','Verificar primero abdomen total y vías urinarias. En el ejemplo inicial estas agendas muestran la mayor contribución. Confirmar precio, condiciones del pagador, lectura, insumos, mantenimiento y capacidad de respaldo.') }${stampV('Acceso · Ruta materna y Pediatría','Evaluar una agenda de consulta y apoyo diagnóstico con continuidad para gestantes y niños. Distinguir primera vez, control y ecografía, y evitar cobros por separado cuando estén incluidos en un paquete.')}</div>`+fine('El orden de prioridad parte del ejemplo inicial. La simulación permite probar cuánto se sostiene al cambiar los supuestos.'))+
 box('Comparar la contribución por bloque','Ejemplo editable para 2027 · Cada alternativa utiliza un bloque independiente',
 note('Precios hipotéticos.','Los ocho valores iniciales reproducen el ejemplo de la versión 3 y se editan de manera independiente. Sustituya los precios y costos por importes validados. El escenario no recibe datos automáticos de los registros históricos ni estima la utilidad de la ESE.')+
 `<form id="trial3" class="vinputs">${hypothesis.map(([t,v,min,max],i)=>`${i===8?'<h3 class="pricehead4">Precio supuesto por servicio · COP</h3>':''}<label>${t}<input type="number" name="d${i}" value="${esc(trial[i])}" min="${min}" max="${max}" step="${i===3?1:'any'}" required></label>`).join('')}</form>`+
 fine('Se prueban 6, 8 y 10 eventos en una agenda hipotética de 10 cupos. Los tiempos no constituyen un estándar clínico. Cambie el escenario solo con capacidad y demanda adicionales verificables. En otras cargas incluya amortización de equipos, apoyos adicionales y contribución cedida al desplazar actividad.')+
 `<div id="out3" aria-live="polite">${zresult()}</div>`,`<button data-zreset class="secondary">Restablecer ejemplo</button>`)+
 vhelp('Prueba de resolución en red','Criterios propuestos para la ESE y el hospital receptor',[
 ['Validar el servicio y el comprador','Calidad debe confirmar REPS por sede y modalidad, profesionales, equipos y apoyos. Acordar con la EPS el CUPS, tarifa neta, exclusiones de cápita y población. Separar las órdenes nuevas de las atendidas en otra sede de la ESE.'],
 ['Medir la descongestión','Solicitar a Referencia y al hospital receptor la lista ambulatoria depurada por especialidad y destino. Medir la proporción de solicitudes elegibles resueltas en CAIMI sin duplicar atención, el cambio en espera mediana y cuántos cupos se liberaron efectivamente en otra institución.'],
 ['Decidir por resultados','Continuar solo con contribución incremental positiva después de inversiones, oportunidad y seguridad conservadas y reducción documentada de derivaciones. La ocupación global de 2025 no describe cada servicio ni los censos diarios de urgencias.'],
 ['Diferir apertura quirúrgica y alta complejidad','Antes de ofertar herniorrafias se necesita un estudio separado de infraestructura, referencia y costos. Excluir apendicectomías y alta complejidad del piloto ambulatorio. El diagnóstico por sí solo no acredita un procedimiento trasladable.']])+
 box('Fuentes de la comparación','ESE Carmen Emilia Ospina (2026), actividad RIPS del CAIMI. Los valores del escenario son supuestos de trabajo · Consulta externa especializada e imágenes según el servicio aplicable.',normLinks('habi','habilita','decreto','cups')+`<div class="vlinks">${resource('ESE · Acta de gestión 2025, pp. 4–5','https://esecarmenemiliaospina.gov.co/wp-content/uploads/2025/09/Acta-Entrega-gerente-Julio-Cesar-Quintero-Vieda-5-junio-2025.pdf#page=4')}${resource('Hospital Universitario de Neiva · Informe 2025, pp. 31–32','https://hospitalneiva.gov.co/wp-content/uploads/2026/01/INFORME-DE-GESTION-HUN-VIGENCIA-2025-30enero26-v2-1.pdf#page=31')}</div>`,link('nota','Armar la nota EPS'))
}
function zshow(id){
 sync3();render();if(id)$('#'+id)?.focus({preventScroll:true})
}
document.addEventListener('input',e=>{
 if(e.target.closest('#trial3')){trial=Array.from(new FormData($('#trial3')).values());$('#out3').innerHTML=zresult()}
});
document.addEventListener('submit',e=>{if(e.target.id==='trial3')e.preventDefault()});
document.addEventListener('change',e=>{
 const t=e.target,k={zsite:'s',zyear:'y',zrange:'w',zsheet:'sheet',zmonth:'month',zmetric:'k',zbench:'bench'}[t.id];
 if(!k)return;
 sel3[k]=k==='k'?metricList()[+t.value]:+t.value;
 if(!['sheet','month','bench'].includes(k))sel3.month=0;
 sel3.hidden.clear();zshow(t.id)
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if('zopen'in d){sel3.s=+d.zid;sync3();gotoPage(d.zopen)}
 if('zmetric'in d||'zsite'in d||'zcmp'in d||'zlegend'in d){
 if('zmetric'in d&&metricList().includes(+d.zmetric))sel3.k=+d.zmetric;
 if('zsite'in d){sel3.s=+d.zsite;sel3.month=0}
 if('zcmp'in d)sel3.cmp=!sel3.cmp;
 if('zlegend'in d){let i=+d.zlegend;if(sel3.hidden.has(i))sel3.hidden.delete(i);else if(sel3.hidden.size<chart3().cohorts.length-1)sel3.hidden.add(i);else return}
 else sel3.hidden.clear();
 const attr=Object.keys(d).find(k=>k.startsWith('z'));
 zshow();$(`[data-${attr}="${d[attr]}"]`)?.focus({preventScroll:true})
 }
 if('ztable'in d){
  const {ticks,cohorts,data}=chart3();
  show(classes3[sel3.k]+' · '+name3(),table(['Mes',...cohorts.map(yy3)],ticks.map((t,i)=>[t,...data.map(row=>pretty3(sel3.k,row[i]))]))+fine((sel3===care4?'Las series representan registros de atención. ':sel3===billing4?'Control documental. Las cifras en COP no equivalen a ingresos. ':'Registro por centro en COP. ')+'ND indica falta de soporte o reserva.')+'<br>'+exportBtn(),true)
 }
 if('zsame'in d){sel3.y=sel3.y===3?0:sel3.y;sel3.w=0;sel3.cmp=true;sel3.hidden.clear();zshow('zrange')}
 if('zsheet'in d){sel3.sheet=+d.zsheet;zshow('zsheet');window.scrollTo(0,0)}
 if('zdate'in d){const p=docs4.h[sel3.sheet].periodo;sel3.s=0;sel3.y=2026-Number(p.slice(0,4));sel3.month=+p.slice(4);sel3.w=3;sel3.hidden.clear();ui.docsView=0;gotoPage('facturacion')}
 if('zreset'in d){trial=hypothesis.map(r=>r[1]);render()}
 if('zsave'in d)csvFile([['CAIMI · Hipótesis','Sin oferta contractual'],['Origen','Escenario independiente con precios supuestos'],...hypothesis.map((r,j)=>[r[0],trial[j]]),[],...$$('#out3 tr').map(x=>[...x.cells].map(c=>c.innerText))],'contribucion')
});


const pages={facturacion:zdocuments,muestra:zsample,conciliar:zreconcile,valor:zproposal,bi:()=>window.biFinanciero(),costos:()=>window.costosHospitalarios()+costoMetodo(),ficha:()=>window.fichaRips(),energia:solar,piloto:piloto,nota:notaEps,metodo:metodo,resumen:zover,red:zred,rips:zdemand,oferta,finanzas:zfinance,portafolio:portfolio,simulador:simulator,ruta,contrato,fuentes,entregables};
const renderNav=()=>$('#nav').innerHTML=nav.map(([g,id,ic,title])=>(g?`<div class="navlabel">${g}</div>`:'')+`<a class="navitem" href="#${id}" ${id===ui.page?'aria-current="page"':''}>${icon(ic)}${title}</a>`).join('');
function render(){
 tabno=0;
 $('#view').dataset.page=ui.page;$('#view').innerHTML=pages[ui.page]()+`<footer class="foot"><span>CAIMI · Contrato 1048 de 2026</span><span>Insumos · 18 dic 2026    /    Versión 4 · 20 dic 2026</span></footer>`;
 if(['bi','costos'].includes(ui.page))window.activarFinanzas?.();if(ui.page==='ficha')window.activarFichaRips?.();if($('#chart'))draw();if(ui.page==='simulador')calculate();if(['energia','nota'].includes(ui.page))refreshV2()
}
function toggle(flag){document.body.classList.toggle('open',flag);$('#menu').setAttribute('aria-expanded',String(flag));$('#veil').hidden=!flag;$('#menu').setAttribute('aria-label',flag?'Cerrar menú':'Abrir menú')}
function route(){
 ui.page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'resumen';
 selectDomain4(ui.page);
 document.title=nav.find(x=>x[1]===ui.page)[3]+' | CAIMI · Fase II';toggle(false);renderNav();render();if(innerWidth>1115){const side=$('#sidebar'),cur=$('#nav a[aria-current]');if(cur.offsetTop<side.scrollTop||cur.offsetTop+cur.offsetHeight>side.scrollTop+side.clientHeight)side.scrollTop=cur.offsetTop-side.clientHeight/2;}window.scrollTo(0,0);$('#principal').focus({preventScroll:true})
}
function show(title,body,wide=false){$('#dtitle').textContent=title;$('#modal').classList.toggle('wide',wide);$('#bodymodal').innerHTML=body;$('#modal').showModal()}
function csvFile(rows,title){
 const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n');
 const href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
 a.href=href;a.download='CAIMI_'+title+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),5000)
}
function exportTable(root){
 const rows=[...root.querySelectorAll('tr')].filter(r=>!r.hidden).map(r=>[...r.cells].map(c=>c.innerText.trim()));
 const title=root.querySelector('h2')?.textContent||$('#dtitle')?.textContent||ui.page,meta=root.querySelector('.line p')?.textContent;
 const selected=[...$('#view').querySelectorAll('.zfilters select,#zmonth,#zsheet,#site')].map(el=>el.selectedOptions[0].textContent);
 const domain={resumen:'RIPS · Registros de atención',rips:'RIPS · Registros de atención',red:'RIPS · Red asistencial',facturacion:'Control documental · No mide ingresos ni resultado',conciliar:'Control documental · Hojas físicas',muestra:'Muestra documental · Valores de línea',finanzas:finLabels[ui.fin]+' · COP'}[ui.page];
 if(domain){rows.unshift([domain],[title,meta||''],selected,[]);for(const t of root.querySelectorAll('.fine'))rows.push([t.innerText])}
 csvFile(rows,ui.page)
}
function gotoPage(dest){if(dest===ui.page){render();window.scrollTo(0,0)}else location.hash=dest}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.tagName!=='SELECT'||!['metric','cal','site','unit','interval'].includes(el.id))return;
 const v=+el.value;
 if(el.id==='cal')ui.cal=2026-v;
 else ui[el.id==='unit'?'site':el.id]=v;if((el.id==='site'||el.id==='unit')&&sel3===care4){sel3.s=v===7?2:v+3;sel3.month=0;sync3()}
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
 if(ds.preview!==undefined){const [title,file]=docs[+ds.preview];show(title,`<iframe title="${title}" src="${asset4(file)}"></iframe><div class="actions"><a class="link" href="${asset4(file)}" target="_blank" rel="noopener">Abrir en otra pestaña ${icon('external-link')}</a>${download(file,'PDF')}</div>`,true)}
 if(ds.state){if(ds.state==='docsView'&&+ds.index!==0)billing4.month=0;ui[ds.state]=+ds.index;render();$(`[data-state="${ds.state}"][data-index="${ds.index}"]`)?.focus({preventScroll:true})}
 if(ds.place!==undefined){ui.site=+ds.place;const openCard=()=>$('.box:nth-of-type(2)')?.scrollIntoView({block:'center'});if(ui.page!=='red')window.addEventListener('hashchange',openCard,{once:true});gotoPage('red');if(ui.page==='red')openCard()}
 if(ds.go){ui.site=+ds.id;sel3.s=ui.site+3;sel3.month=0;sync3();ui.offer=ui.fin=0;gotoPage(ds.go)}
 if(ds.area!==undefined){let i=+ds.area;ui.offer=({0:3,2:2,8:1})[i]??0;ui.fin=0;window.irFinanzas(({1:'Cartera',3:'Balance',6:'Presupuesto'})[i]);gotoPage(areas[i][3])}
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
