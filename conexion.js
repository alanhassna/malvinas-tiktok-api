'use strict';
const baseLocal='http://127.0.0.1:3765';
async function request(path,body,headers={}){
 const id=sessionStorage.getItem('malvinas.panel');
 if(!id)throw Error();
 const r=await fetch(baseLocal+'/'+path,{method:'POST',credentials:'omit',cache:'no-store',
  redirect:'error',referrerPolicy:'no-referrer',body,headers:{'X-Panel':id,...headers}});
 if(!r.ok)throw Error();
 return r.json()
}
const connect=document.querySelector('#conectar');
if(connect)connect.onclick=async()=>{
 connect.disabled=true;
 try{
  sessionStorage.setItem('malvinas.panel',Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join(''));
  const u=new URL((await request('inicio')).url);
  if(u.origin!=='https://www.tiktok.com'||u.pathname!=='/v2/auth/authorize/'||
    u.searchParams.get('redirect_uri')!==location.origin+'/malvinas-tiktok-api/callback.html'||
    u.searchParams.get('scope')!=='user.info.basic,video.upload')throw Error();
  location.assign(u.href)
 }catch{
  document.querySelector('#aviso').textContent='No se pudo iniciar Login Kit. Revisá el servicio privado de Sandbox y el permiso de acceso a la red local.';
  connect.disabled=false
 }
}
