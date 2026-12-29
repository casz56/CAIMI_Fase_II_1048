(()=>{
'use strict';
const extra=location.protocol==='file:'?'':'?v=16';
const doc=(name,label)=>`<a href="${name}${extra}" ${name.endsWith('.pdf')?'target="_blank" rel="noopener"':'download'}>${label} ${name.endsWith('.pdf')?'↗':'↓'}</a>`;
const deck=(n,t)=>`<a href="junta.html?v=16#${n}" target="_blank" rel="noopener">${t} ↗</a>`;
const flow=[
 ['02–04','La red y sus resultados','326.226 consultas','El CAIMI registró 32.992. El resultado operacional de $1.022,3 millones corresponde a toda la E.S.E.','resultados','Ventas y P&G',2],
 ['05–08','Qué puede resolver el CAIMI','Dos rutas de atención','Priorizar gestantes con orden pendiente y niños con seguimiento indicado. Coordinar los casos de alta complejidad con la red receptora.','junta','Alternativas',5],
 ['09–10','Cómo organizar el retorno','159 de 266 registros','Medicina Interna y Pediatría concentran el 59,77 % de los registros del CAIMI al Moncaleano. Validar el plan de egreso.','referencia','Remisiones y talento',9],
 ['11–12','Cuánto exige el piloto','63 cupos de agenda','40 primeras consultas y 12,64 controles esperados. La diferencia de $560.547,50 se vuelve negativa si el ingreso baja 5 % y el costo sube 10 %.','institucional','Capacidad registrada',11],
 ['19–20','Paquetes para 2027','Cinco canastas y precios','Validar parto, seguimiento y psicoterapia. Cotizar herniorrafia y apendicectomía en la red habilitada.','paquetes','Comparar precios',19],
 ['13–15','Qué decidir en la reunión','Tres acuerdos','Validar el piloto, estudiar el ahorro solar en El Caguán y asignar responsables para cerrar las observaciones.','ruta','Hoja de ruta',13]
];
const proofs=[
 ['Alistamiento y alcance','fuentes','trazabilidad.xlsx','Matriz','Ratificar las siete sedes principales, las fuentes y el cronograma con Supervisión.'],
 ['Depuración y trazabilidad','metodo','decisiones.xlsx','Controles','Conservar los cortes, las excepciones y las conciliaciones pendientes.'],
 ['Caracterización de la red','red','oferta-2026.xlsx','Sedes y servicios','14 sedes y tres itinerarios rurales por confirmar. Verificar turnos y novedades.'],
 ['Demanda y resolutividad','referencia','referencia.pdf','Remisiones y talento','La agrupación de episodios aproxima la recurrencia. Auditar la indicación y el retorno antes de abrir cupos.'],
 ['Economía de la prestación','resultados','anexo-financiero.xlsx','Anexo financiero','Separar la venta reconocida, el recaudo y la facturación. Conciliar la distribución secundaria del CAIMI.'],
 ['Mercado y habilitación','comercial','oferta-2026.pdf','Contraste de oferta','Confirmar REPS vigente, equipo y talento por turno, inversiones y acuerdos con cada EPS.'],
 ['Prefactibilidad financiera','junta','ficha-actuarial.xlsx','Modelo actuarial','Validar asistencia, costo incremental, controles y tarifa. Los valores de la cohorte corresponden a una simulación.'],
 ['Portafolio priorizado','paquetes','paquetes.pdf','Paquetes 2027','Las rutas propuestas amplían el acceso. El REPS disponible no acredita cirugía ni alta complejidad local.'],
 ['Entrega y socialización','entregables','entregables.zip','23 archivos','Registrar asistentes, productos, observaciones y responsables. La certificación de cumplimiento corresponde a la supervisión.']
];
window.DireccionCEO=()=>`<section class="dc">
<div class="dc-hero"><div><div class="dc-over">29 DIC 2026 &nbsp; / &nbsp; GERENCIA 11:45 A. M. · JUNTA 2:00 P. M.</div><h1>Decisiones para la red y el CAIMI</h1><p>E.S.E. Carmen Emilia Ospina · 14 sedes. Evaluar los paquetes del CAIMI, el seguimiento después del alta y los servicios que requieren una red aliada.</p>
<div class="dc-actions">${deck(1,'Iniciar presentación')}${doc('junta.pptx','PowerPoint con notas')}${doc('junta.pdf','PDF')}</div></div>
<div class="dc-sched"><b>Ruta de exposición</b><span>15 diapositivas y 5 anexos</span><span>← → Navegar &nbsp; · &nbsp; F Pantalla completa</span>${deck(15,'Ir a las decisiones')} ${deck(19,'Paquetes y precios')}</div></div>
<a class="pk-link" href="#paquetes"><b>Paquetes 2027 · Costos y precios</b><span>Qué incluye cada precio y cómo se compara en Neiva y Huila</span><b>Comparar 5 opciones →</b></a><a class="rf-banner" href="#referencia"><div><strong>Remisiones y talento humano</strong><span>CAIMI · 1.553 ubicaciones efectivas en 2.076 trámites (jun 2025–nov 2026). Matriz 2026 con 47 asignaciones.</span></div><b>Ver evidencia →</b></a><div class="dc-heading"><h2>Del diagnóstico a la decisión</h2><span>RIPS y P&amp;G · ene–sep 2026. Referencia · jun 2025–nov 2026.</span></div>
<div class="dc-cards">${flow.map(([pg,h,x,t,r,l,n])=>`<article><div class="dc-over">${pg} &nbsp; / &nbsp; ${h}</div><h3>${x}</h3><p>${t}</p><div class="dc-actions">${deck(n,'Presentar')}<a href="#${r}">${l} →</a></div></article>`).join('')}</div>
<div class="dc-head"><div><div class="dc-over">CONTRATO 1048 DE 2026 &nbsp; / &nbsp; FASE II</div><h2>Evidencia por actividad contractual</h2></div><div class="dc-actions">${doc('informe.pdf','Informe')}${doc('trazabilidad.xlsx','Trazabilidad')}${doc('entregables.zip','Paquete completo')}</div></div>
<div class="dc-proofs">${proofs.map(([h,r,f,l,t],n)=>`<article><b>0${n+1}</b><div><a href="#${r}">${h} →</a><p>${t}</p></div><div class="dc-actions">${doc(f,l)}</div></article>`).join('')}</div>
<small>Actualización del 29 de diciembre con Referencia y Talento Humano. Se mantienen los cortes financieros y de producción originales. El recibo y las decisiones institucionales requieren constancia de la E.S.E.</small></section>`;
})();
