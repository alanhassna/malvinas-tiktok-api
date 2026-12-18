'use strict';
const baseLocal='http://127.0.0.1:3765';
async function request(path,body,headers={}){
 const id=sessionStorage.getItem('malvinas.panel');
 if(!id)throw Error();
 const r=await fetch(baseLocal+'/'+path,{method:'POST',credentials:'omit',cache:'no-store',
  signal:AbortSignal.timeout(path==='inicio'?15000:180000),redirect:'error',referrerPolicy:'no-referrer',body,headers:{'X-Panel':id,...headers}});
 if(!r.ok)throw Error(String(r.status));
 return r.json()
}
const connect=document.querySelector('#conectar');
if(connect)connect.onclick=async()=>{
 const aviso=document.querySelector('#aviso');
 connect.disabled=true;
 connect.textContent='Conectando…';
 aviso.textContent='Contactando al servidor de Sandbox. Si Chromium pide acceso a la red local, revisá el permiso.';
 let etapa='almacenamiento';
 try{
  sessionStorage.setItem('malvinas.panel',Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join(''));
  etapa='red';
  const u=new URL((await request('inicio')).url);
  etapa='respuesta';
  if(u.origin!=='https://www.tiktok.com'||u.pathname!=='/v2/auth/authorize/'||
    u.searchParams.get('redirect_uri')!==location.origin+'/malvinas-tiktok-api/callback.html'||
    u.searchParams.get('scope')!=='user.info.basic,video.upload')throw Error();
  aviso.textContent='Abriendo la autorización de TikTok…';
  location.assign(u.href)
 }catch(e){
  const errores={'503':'El servidor se inició sin OAuth.','403':'El servidor rechazó el origen de la página.','409':'La configuración de Sandbox requiere revisión.','429':'El servidor está ocupado. Esperá unos segundos.'};
  aviso.textContent=errores[e.message] || (etapa==='almacenamiento'?'Habilitá JavaScript y el almacenamiento de sesión para este sitio.':etapa==='respuesta'?'Se bloqueó una dirección de autorización inesperada.':e.name==='TimeoutError'?'El servidor local no respondió en 15 segundos. Revisá la terminal de Linux.':'No se pudo contactar a 127.0.0.1:3765. Revisá el permiso de red local y que el servidor esté activo en Linux.');
  connect.textContent='Volver a conectar';
  connect.disabled=false
 }
}
