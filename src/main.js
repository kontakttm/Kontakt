import { createClient } from '@supabase/supabase-js';
import {loadWorkspace,persistWorkspace,legacyKey,readJSON} from './workspace.js';
async function bootstrap(){
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const callback=new URL(location.href);
let recovery=new URLSearchParams(callback.hash.slice(1)).get('type')==='recovery';
const recoveryRequested=callback.searchParams.get('auth')==='recovery';
let client=null,user=null,row=null,error='',ready=false,activeUid=null;
// Reject secret keys, including legacy JWT service_role, before initializing the SDK.
function isPublicKey(k){if(!k||k.startsWith('sb_secret_'))return false;if(k.startsWith('sb_publishable_'))return true;try{const p=JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return p.role==='anon'}catch{return false}}
try{
  if(!url||!isPublicKey(key))throw Error('Настройте VITE_SUPABASE_URL и публичный VITE_SUPABASE_ANON_KEY.');
  client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
  client.auth.onAuthStateChange((event,session)=>{
    if(event==='PASSWORD_RECOVERY'){recovery=true;if(ready){window.KontaktAuthBoot.recovery=true;setTimeout(()=>window.kontaktShowRecovery?.(),0)}}
    // Never call async Supabase methods from inside the auth event callback.
    if(ready&&event!=='INITIAL_SESSION'&&event!=='PASSWORD_RECOVERY'&&(session?.user?.id||null)!==activeUid&&!window.KontaktAuthBoot.busy){setTimeout(()=>location.reload(),0)}
  });
  const sessionResult=await client.auth.getSession();
  if(sessionResult.error)throw sessionResult.error;
  if(sessionResult.data.session){
    const result=await client.auth.getUser();if(result.error)throw result.error;user=result.data.user;
    const p=await client.from('kontakt_profiles').select('*').eq('id',user.id).single();
    if(p.error)throw Error('Не удалось загрузить профиль. Проверьте SQL и подключение к Supabase.');row=p.data;
  }
}catch(e){error=e.message||'Ошибка подключения';}
activeUid=user?.id||null;
const boot=window.KontaktAuthBoot={client,user,row,error,recovery,recoveryRequested,busy:false,workspace:loadWorkspace(localStorage,user,row),
  saveWorkspace(db){if(!user||!row)return;try{persistWorkspace(localStorage,user,db)}catch{window.toast?.('Не удалось сохранить локальные данные. Проверьте свободное место.')}},
  legacyBackup(){return readJSON(localStorage,legacyKey)},
  isAdmin:!!(user&&row&&user.app_metadata?.kontakt_admin===true)
};
function script(name){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=import.meta.env.BASE_URL+name;el.onload=resolve;el.onerror=()=>reject(Error('Не удалось загрузить '+name));document.body.appendChild(el)})}
try{await script('app.js');await script('profession-catalog.js');await script('supabase-ui.js');ready=true;window.kontaktAuthReady();}catch(e){document.querySelector('#app').textContent='Ошибка запуска: '+e.message;}

}
bootstrap().catch(e=>{document.querySelector('#app').textContent='Ошибка запуска: '+e.message;});
