const BANCO_ID = PropertiesService.getScriptProperties().getProperty('BANCO_ID');
const CATEGORIAS = ['TEMARIO','CULTURA GENERAL','ACTUALIDAD'];
function doGet() {
  const url = 'https://raw.githubusercontent.com/tip1045/tip1045.github.io/main/index.html';
  const response = UrlFetchApp.fetch(url, {muteHttpExceptions:true,headers:{'Cache-Control':'no-cache'}});
  if(response.getResponseCode() !== 200) throw new Error('No se pudo cargar OPOS desde GitHub.');
  const html = response.getContentText('UTF-8');
  if(!html.includes('OPOS · Entrenamiento') || !html.includes('google.script.run')) throw new Error('Código OPOS no válido.');
  return HtmlService.createHtmlOutput(html).setTitle('OPOS | Entrenamiento').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function banco_(){return SpreadsheetApp.openById(BANCO_ID);}
function filas_(ss,n){const sh=ss.getSheetByName(n);if(!sh)throw new Error('No existe la hoja '+n);const d=sh.getDataRange().getDisplayValues();const h=d.shift().map(x=>x.trim());return d.filter(r=>r[0]).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]||''])));}
function datos_(ss){
 const exams=Object.fromEntries(filas_(ss,'EXÁMENES').map(e=>[e['ID examen'],{municipio:e.Municipio,fecha:e['Fecha examen'],modelo:e.Modelo,convocatoria:e.Convocatoria}]));
 const questions=CATEGORIAS.flatMap(cat=>filas_(ss,cat).map(r=>{const e=exams[r['ID examen']]||{};return {id:r['ID pregunta'],exam:r['ID examen'],num:r['N.º original'],cat,tema:r.Tema,sub:r.Subtema,q:r['Enunciado original'],opts:['A','B','C','D'].map(k=>r['Opción '+k]),extra:r['Otras opciones'],official:r['Respuesta oficial'],answer:r['Respuesta de estudio'],verification:r['Verificación'],vigencia:r.Vigencia,exp:r['Explicación'],source:r['Fuente de verificación'],repeat:r['Grupo de repetición'],reference:r['Fecha de referencia'],note:r.Observaciones,tipo:r.Tipo,...e};}));
 const cases=filas_(ss,'CASOS PRÁCTICOS').map(r=>({id:r['ID caso'],exam:r['ID examen'],num:r['N.º original'],q:r['Enunciado original'],official:r['Solución oficial'],solution:r['Solución de estudio'],verification:r['Verificación'],source:r.Fuente,note:r.Observaciones,...(exams[r['ID examen']]||{})}));
 const attempts=filas_(ss,'INTENTOS').map(r=>({id:r['ID intento'],date:r.Fecha,qid:r['ID pregunta'],session:r['ID sesión'],given:r['Respuesta dada'],result:r.Resultado,note:r.Observaciones}));
 return {questions,cases,attempts,exams};
}
function cargarBanco(){return datos_(banco_());}
function apta_(q){return q&&q.verification==='Oficial'&&['Vigente','Revisar','Histórica'].includes(q.vigencia)&&['A','B','C','D'].includes(q.answer)&&q.opts.every(Boolean)&&!q.extra&&q.q;}
function guardarSesion(payload){
 if(!payload||!/^WEB-[a-zA-Z0-9-]{8,100}$/.test(payload.session)||!Array.isArray(payload.items)||payload.items.length<1||payload.items.length>200)throw new Error('Sesión no válida.');
 const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{const ss=banco_(),d=datos_(ss),existing=d.attempts.filter(x=>x.session===payload.session);if(existing.length)return {saved:existing.length,already:true};
 const map=new Map(d.questions.map(q=>[q.id,q]));const seen=new Set();const date=Utilities.formatDate(new Date(),'Europe/Madrid','dd/MM/yyyy');
 const rows=payload.items.map((it,i)=>{const q=map.get(it.id);if(!apta_(q)||seen.has(it.id)||!['A','B','C','D',''].includes(it.given))throw new Error('Pregunta no válida o modificada: '+it.id);seen.add(it.id);if(q.answer!==it.expected)throw new Error('La solución ha cambiado desde que empezaste: '+it.id+'. Recarga el banco.');return ['INT-WEB-'+Utilities.getUuid(),date,q.id,payload.session,it.given||'En blanco',!it.given?'En blanco':it.given===q.answer?'Acierto':'Error','Web · '+(i+1)+'/'+payload.items.length+' · correcta '+q.answer];});
 const sh=ss.getSheetByName('INTENTOS');const start=sh.getLastRow()+1;const end=start+rows.length-1;if(end>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),end-sh.getMaxRows());sh.getRange(start,1,rows.length,7).setValues(rows);SpreadsheetApp.flush();return {saved:rows.length,already:false};
 }finally{lock.releaseLock();}
}

