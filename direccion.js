(()=>{
'use strict';
const extra=location.protocol==='file:'?'':'?v=13';
const doc=(name,label)=>`<a href="${name}${extra}" ${name.endsWith('.pdf')?'target="_blank" rel="noopener"':'download'}>${label} ${name.endsWith('.pdf')?'↗':'↓'}</a>`;
const deck=(n,t)=>`<a href="junta.html?v=13#${n}" target="_blank" rel="noopener">${t} ↗</a>`;
const flow=[
 ['02–04','La red y sus resultados','326.226 consultas','El CAIMI registró 32.992. El resultado operacional de $1.022,3 millones corresponde a toda la E.S.E.','resultados','Ventas y P&G',2],
 ['05–08','Qué puede resolver el CAIMI','Dos rutas de atención','Priorizar gestantes con orden pendiente y niños con seguimiento indicado. Coordinar los casos de alta complejidad con la red receptora.','junta','Alternativas',5],
 ['09–10','Cuánto exige el piloto','63 cupos de agenda','40 primeras consultas y 12,64 controles esperados. La diferencia de $560.547,50 se vuelve negativa si el ingreso baja 5 % y el costo sube 10 %.','institucional','Capacidad registrada',9],
 ['11–13','Qué decidir en la reunión','Tres acuerdos','Validar el piloto, estudiar el ahorro solar en El Caguán y asignar responsables para cerrar las observaciones.','ruta','Hoja de ruta',11]
];
const proofs=[
 ['Alistamiento y alcance','fuentes','trazabilidad.xlsx','Matriz','Ratificar las siete sedes principales, las fuentes y el cronograma con Supervisión.'],
 ['Depuración y trazabilidad','metodo','decisiones.xlsx','Controles','Conservar los cortes, las excepciones y las conciliaciones pendientes.'],
 ['Caracterización de la red','red','oferta-2026.xlsx','Sedes y servicios','14 sedes y tres itinerarios rurales por confirmar. Verificar turnos y novedades.'],
 ['Demanda y resolutividad','ficha','perfil-red.pdf','Perfil epidemiológico','La agrupación de episodios aproxima la recurrencia. Auditar la indicación y el retorno antes de abrir cupos.'],
 ['Economía de la prestación','resultados','anexo-financiero.xlsx','Anexo financiero','Separar la venta reconocida, el recaudo y la facturación. Conciliar la distribución secundaria del CAIMI.'],
 ['Mercado y habilitación','comercial','oferta-2026.pdf','Contraste de oferta','Confirmar REPS vigente, equipo y talento por turno, inversiones y acuerdos con cada EPS.'],
 ['Prefactibilidad financiera','junta','ficha-actuarial.xlsx','Modelo actuarial','Validar asistencia, costo incremental, controles y tarifa. Los valores de la cohorte corresponden a una simulación.'],
 ['Portafolio priorizado','piloto','portafolio.pdf','Propuesta 2027','Las rutas propuestas amplían el acceso. El REPS disponible no acredita cirugía ni alta complejidad local.'],
 ['Entrega y socialización','entregables','entregables.zip','19 archivos','Registrar asistentes, productos, observaciones y responsables. La certificación de cumplimiento corresponde a la supervisión.']
];
window.DireccionCEO=()=>`<section class="dc">
<div class="dc-hero"><div><div class="dc-over">GERENCIA Y DIRECTIVOS &nbsp; / &nbsp; 28 DIC 2026</div><h1>Decisiones para la red y el CAIMI</h1><p>Evaluación de las 14 sedes de la E.S.E. Carmen Emilia Ospina y portafolio priorizado para 2027.</p>
<div class="dc-actions">${deck(1,'Iniciar presentación')}${doc('junta.pptx','PowerPoint con notas')}${doc('junta.pdf','PDF')}</div></div>
<div class="dc-sched"><b>Ruta de exposición</b><span>13 diapositivas y 3 anexos</span><span>← → Navegar &nbsp; · &nbsp; F Pantalla completa</span>${deck(13,'Ir a las decisiones')}</div></div>
<div class="dc-heading"><h2>Del diagnóstico a la decisión</h2><span>RIPS y P&amp;G · enero a septiembre de 2026</span></div>
<div class="dc-cards">${flow.map(([pg,h,x,t,r,l,n])=>`<article><div class="dc-over">${pg} &nbsp; / &nbsp; ${h}</div><h3>${x}</h3><p>${t}</p><div class="dc-actions">${deck(n,'Presentar')}<a href="#${r}">${l} →</a></div></article>`).join('')}</div>
<div class="dc-head"><div><div class="dc-over">CONTRATO 1048 DE 2026 &nbsp; / &nbsp; FASE II</div><h2>Evidencia por actividad contractual</h2></div><div class="dc-actions">${doc('informe.pdf','Informe')}${doc('trazabilidad.xlsx','Trazabilidad')}${doc('entregables.zip','Paquete completo')}</div></div>
<div class="dc-proofs">${proofs.map(([h,r,f,l,t],n)=>`<article><b>0${n+1}</b><div><a href="#${r}">${h} →</a><p>${t}</p></div><div class="dc-actions">${doc(f,l)}</div></article>`).join('')}</div>
<small>El corte técnico de los anexos del 22 de diciembre se conserva. La presentación del 28 de diciembre incorpora el recorrido de entrega. El recibo y las decisiones institucionales requieren constancia de la E.S.E.</small></section>`;
})();
