export const legacyKey = 'kontakt-v1';
export const workspaceKey = uid => `kontakt-v2:${uid}`;
export const blankProfile = () => ({name:'',handle:'',email:'',description:'',location:'Ашхабад',phone:'',avatar:'',visible:true});
export function emptyWorkspace(){return {
  services:[],goods:[],orders:[],posts:[],likes:[],saves:[],follows:[],chats:{},complaints:[],applications:[],users:[],logs:[],deletedChats:[],
  categories:[],professions:[],pendingServices:[],pendingGoods:[],sellerApplications:[],followers:[],peopleFollows:[],personReviews:[],adminTeam:[],
  roleStatus:{master:true,seller:true},profile:blankProfile(),auth:{verified:false},
  catalogResetVersion:1,cleanWorkspaceVersion:1,cleanProfileVersion:1,serviceModerationMigration:1,serviceTaxonomyFixVersion:1
};}
export function readJSON(storage,key){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
export function profileFromRow(row,user){return {...blankProfile(),name:row.display_name||'',handle:row.handle?'@'+row.handle:'',location:row.city||'Ашхабад',description:row.description||'',phone:row.phone||'',avatar:row.avatar||'',visible:row.visible!==false,email:user.email||''};}
export function loadWorkspace(storage,user,row){
  const base=emptyWorkspace();
  if(!user||!row)return base;
  const previous=readJSON(storage,workspaceKey(user.id));
  const db={...base,...(previous||{}),catalogResetVersion:1,cleanWorkspaceVersion:1,cleanProfileVersion:1,serviceModerationMigration:1,serviceTaxonomyFixVersion:1};
  db.profile=profileFromRow(row,user);db.auth={verified:true,email:user.email||'',uid:user.id};
  // Match by immutable auth UID, never claim a legacy user merely by name.
  const own=db.users.find(u=>u.authUid===user.id);
  if(own)Object.assign(own,{name:db.profile.name,handle:db.profile.handle,location:db.profile.location,description:db.profile.description,avatar:db.profile.avatar});
  else db.users.push({authUid:user.id,name:db.profile.name,handle:db.profile.handle,role:'Клиент',active:true,verified:true,location:db.profile.location});
  return db;
}
export function persistWorkspace(storage,user,db){
  if(!user)return;
  const {auth,profile,...local}=db;
  // Supabase owns the session and profile. Do not persist a second auth flag or profile.
  storage.setItem(workspaceKey(user.id),JSON.stringify(local));
}
