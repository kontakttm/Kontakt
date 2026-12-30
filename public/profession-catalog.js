// The registration catalog is shared between the demo applicant and admin screens.
const defaultCategories=[
 {id:'construction',name:'Строительство и ремонт',icon:'🏗️'},
 {id:'home-services',name:'Бытовые услуги',icon:'🛠️'},
 {id:'beauty',name:'Красота и уход',icon:'💄'},
 {id:'auto',name:'Автоуслуги',icon:'🚗'},
 {id:'education',name:'Образование',icon:'📚'},
 {id:'creative',name:'Дизайн и творчество',icon:'🎨'}
];
const defaultProfessions=[
 ['construction','Сантехник','🚰'],['construction','Электрик','💡'],['construction','Плиточник','🧱'],['construction','Маляр','🖌️'],['construction','Сварщик','⚙️'],
 ['home-services','Мастер на час','🧰'],['home-services','Клинер','🧹'],['home-services','Сборщик мебели','🪑'],
 ['beauty','Косметолог','🧴'],['beauty','Визажист','💄'],['beauty','Парикмахер','✂️'],['beauty','Мастер маникюра','💅'],
 ['auto','Автомеханик','🔧'],['education','Репетитор','📖'],['creative','Дизайнер интерьера','🏠']
].map((x,i)=>({id:'job-'+i,categoryId:x[0],name:x[1],icon:x[2]}));
db.goods=(db.goods||[]).map((x,i)=>({...x,description:x.description||'Качественный товар в хорошем состоянии. Можно посмотреть перед покупкой.',dimensions:x.dimensions||'Уточняются у продавца',brand:x.brand||'—',sellerName:x.sellerName||'Техника Ашхабад',sellerId:x.sellerId||0}));
db.sellerApplications=db.sellerApplications||[];
db.pendingServices=db.pendingServices||[];
db.pendingGoods=db.pendingGoods||[];
db.categories??=structuredClone(defaultCategories);
db.professions??=structuredClone(defaultProfessions);
if(db.catalogResetVersion!==1){db.categories=[];db.professions=[];db.catalogResetVersion=1;save();}
const professionIcons=['🏗️','🛠️','🧰','🚰','💡','🧱','🖌️','⚙️','🛋️','🧹','🪑','💄','🧴','✂️','💅','🚗','🔧','📚','📖','🎨','🏠','💻','📷','🌱','🐾','🎵','🧵','🍰','💼','📦'];
const catById=id=>db.categories.find(x=>x.id===id);
const jobById=id=>db.professions.find(x=>x.id===id);
const normTitle=x=>String(x||'').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/\s+/g,' ');
const byName=(list,name)=>list.find(x=>normTitle(x.name)===normTitle(name));
const idFor=prefix=>prefix+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
const opt=(value,name,selected)=>'<option value="'+esc(value)+'" '+(value===selected?'selected':'')+'>'+esc(name)+'</option>';
function taxonomyArt(item){return '<span class="taxonomy-art">'+(item?.image?'<img alt="" src="'+esc(item.image)+'">':'<span>'+esc(item?.icon||'📁')+'</span>')+'</span>'}
function taxonomyTile(item,action){return '<button class="taxonomy-tile" onclick="'+action+'">'+taxonomyArt(item)+'<b>'+esc(item.name)+'</b></button>'}
function taxonomyNew(text,action){return '<button class="taxonomy-tile taxonomy-new" onclick="'+action+'"><span class="taxonomy-art">'+ic('plus','lg')+'</span><b>'+text+'</b></button>'}
let flow=null;
function businessRegistrationLink(){
 const recent=db.applications[0];
 if(s.role==='master' && db.roleStatus.master===false) return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('user')+'</span><span class="spacer col"><b>Роль мастера отключена</b><span class="small muted">Можно снова подать заявку через поддержку</span></span></div>';
 if(s.role==='master') return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('verified')+'</span><span class="spacer col"><b>Профиль мастера подтверждён</b><span class="small muted">Каталог услуг и записи клиентов доступны</span></span><span class="small green">✓</span></div>';
 if(s.role==='seller' && db.roleStatus.seller===false) return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('user')+'</span><span class="spacer col"><b>Роль продавца отключена</b><span class="small muted">Можно снова подать заявку через поддержку</span></span></div>';
 if(s.role==='seller') return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('verified')+'</span><span class="spacer col"><b>Профиль продавца подтверждён</b><span class="small muted">Каталог товаров и заказы покупателей доступны</span></span><span class="small green">✓</span></div>';
 return '<button class="business-join card row wide" onclick="startProfessionApplication()"><span class="taxonomy-small">'+ic('verified')+'</span><span class="spacer col"><b>Стать мастером</b><span class="small muted">'+(recent?.status==='Ожидает звонка'?'Заявка на проверке':recent?.status==='Одобрено'?'Добавить профессию':'Выбрать категорию и профессию')+'</span></span>'+ic('right','sm')+'</button>';
}
function startProfessionApplication(){
 s.view='apply';flow=null;render(true);
}
function initFlow(){return {step:1,categoryId:'',categoryName:'',jobId:'',jobName:'',name:'',phone:'',about:''}}
function newProfessionApplication(){flow=initFlow();render(true)}
function selectApplyCategory(id){flow.categoryId=id;flow.categoryName=catById(id)?.name||'';flow.jobId='';flow.jobName='';flow.step=2;render(true)}
function selectApplyJob(id){flow.jobId=id;flow.jobName=jobById(id)?.name||'';flow.step=3;render(true)}
function applyGoBack(){
 if(!flow||flow.step===1){flow=null;s.view='';render(true);return}
 flow.step--;render(true);
}
function applyMaster(){
 const recent=db.applications[0];
 if(!flow&&recent){
  let pending=recent.status==='Ожидает звонка';
  return header('Стать мастером','',"s.view='';render(true)")+'<div class="content"><div class="card"><div class="row"><span class="taxonomy-small">'+ic(recent.status==='Одобрено'?'verified':'clock')+'</span><div class="col"><h3>'+esc(recent.status)+'</h3><span class="small muted">'+esc(recent.categoryName||'')+' · '+esc(recent.job)+'</span></div></div><p style="margin-top:12px;line-height:1.55">'+(pending?'Администратор свяжется с вами для проверки. Новая профессия появится в каталоге только после одобрения.':recent.status==='Одобрено'?'Профессия одобрена и доступна в каталоге.':'Можно подать новую заявку.')+'</p></div>'+(pending?button('Вернуться в бизнес',"s.view='';go('business')",'btn wide'):button('Подать новую заявку','newProfessionApplication()','btn wide'))+'</div>';
 }
 if(!flow)flow=initFlow();
 let f=flow,body='';
 if(f.step===1){
  body='<h2 class="taxonomy-heading">Выберите категорию</h2><div class="taxonomy-grid">'+db.categories.map(c=>taxonomyTile(c,"selectApplyCategory('"+c.id+"')")).join('')+taxonomyNew('Нет моей категории',"selectApplyCategory('new')")+'</div>';
 }else if(f.step===2){
  body='<p class="small orange">'+esc(catById(f.categoryId)?.name||'Новая категория')+'</p><h2 class="taxonomy-heading">Выберите профессию</h2>'+(f.categoryId==='new'?'<div class="notice">Укажите название новой категории. Администратор проверит заявку и оформит её в каталоге.</div><div class="field"><label>Название категории</label><input value="'+esc(f.categoryName)+'" placeholder="Например, Уход за животными" oninput="flow.categoryName=this.value"></div><div class="field"><label>Ваша профессия</label><input value="'+esc(f.jobName)+'" placeholder="Например, Грумер" oninput="flow.jobName=this.value"></div>'+button('Далее','confirmNewSelection()','btn wide'):'<div class="taxonomy-grid">'+db.professions.filter(j=>j.categoryId===f.categoryId).map(j=>taxonomyTile(j,"selectApplyJob('"+j.id+"')")).join('')+taxonomyNew('Нет моей профессии',"selectApplyJob('new')")+'</div>');
 }else {
  let job=jobById(f.jobId);
  body='<div class="card row">'+taxonomyArt(job||{icon:'✍️'})+'<div class="col"><b>'+esc(catById(f.categoryId)?.name||f.categoryName)+'</b><span class="small muted">'+esc(job?.name||f.jobName||'Новая профессия')+'</span></div></div><h2 class="taxonomy-heading">Данные для проверки</h2><div class="notice">Администрация свяжется с вами для личной проверки.</div>'+(!job?'<div class="field"><label>Название профессии</label><input id="applyJob" value="'+esc(f.jobName)+'" placeholder="Введите профессию" oninput="flow.jobName=this.value"></div>':'')+'<div class="field"><label>Имя и фамилия</label><input value="'+esc(f.name)+'" placeholder="Имя и фамилия" oninput="flow.name=this.value"></div><div class="field"><label>Номер телефона</label><input type="tel" value="'+esc(f.phone)+'" placeholder="+993…" oninput="flow.phone=this.value"></div><div class="field"><label>Опыт и примеры работ</label><textarea rows="4" placeholder="Расскажите о себе" oninput="flow.about=this.value">'+esc(f.about)+'</textarea></div>'+button('Отправить заявку','submitApplication()','btn wide');
 }
 return header('Стать мастером','',"applyGoBack()")+'<div class="content"><div class="taxonomy-progress">'+[1,2,3].map(x=>'<span class="'+(x<=f.step?'on':'')+'"></span>').join('')+'</div><p class="small muted">Шаг '+f.step+' из 3</p>'+body+'</div>';
}
function confirmNewSelection(){if(!flow.categoryName.trim()||!flow.jobName.trim()){toast('Укажите категорию и профессию');return}flow.jobId='new';flow.step=3;render(true)}
function submitApplication(){
 let f=flow,category=catById(f.categoryId),job=jobById(f.jobId),cn=category?.name||f.categoryName.trim(),jn=job?.name||f.jobName.trim();
 if(!f.name.trim()||!f.phone.trim()||!cn||!jn){toast('Заполните все обязательные поля');return}
 db.applications.unshift({id:Date.now(),name:f.name.trim(),phone:f.phone.trim(),categoryId:category?.id||'',categoryName:cn,jobId:job?.id||'',job:jn,about:f.about.trim(),status:'Ожидает звонка'});
 save();flow=null;render(true);
}
let adminCat='', adminForm=null, iconDraft={};
function admin(){
 if(s.adminTab!=='Каталог профессий')return legacyAdmin();
 const selected=catById(adminCat);
 return header('Каталог профессий',iconbutton('plus',selected?"editTaxonomy('job')":"editTaxonomy('category')"),"adminCatalogBack()")+'<div class="content">'+(selected?'<div class="row card">'+taxonomyArt(selected)+'<div class="col spacer"><h3>'+esc(selected.name)+'</h3><span class="small muted">'+db.professions.filter(j=>j.categoryId===selected.id).length+' профессий</span></div>'+iconbutton('edit',"editTaxonomy('category','"+selected.id+"')")+'</div><div class="taxonomy-grid">'+db.professions.filter(j=>j.categoryId===selected.id).map(j=>taxonomyTile(j,"editTaxonomy('job','"+j.id+"')")).join('')+taxonomyNew('Добавить профессию',"editTaxonomy('job')")+'</div>':'<div class="row between section-title"><h3>Категории</h3><span class="small muted">'+db.categories.length+'</span></div><div class="taxonomy-grid">'+db.categories.map(c=>taxonomyTile(c,"openAdminCategory('"+c.id+"')")).join('')+taxonomyNew('Добавить категорию',"editTaxonomy('category')")+'</div>')+'</div>';
}
function adminCatalogBack(){if(adminCat){adminCat='';render(true)}else adminTab('home')}
function openAdminCategory(id){adminCat=id;render(true)}
function iconEditor(key){
 let d=iconDraft[key]||{icon:'📁',image:''};
 return '<div class="field"><label>Иконка</label><div class="row">'+taxonomyArt(d)+'<label class="icon-upload">Загрузить фото<input type="file" accept="image/*" onchange="uploadTaxonomyIcon(this,\''+key+'\')"></label></div><div class="taxonomy-icons">'+professionIcons.map(x=>'<button type="button" class="'+(!d.image&&d.icon===x?'selected':'')+'" onclick="chooseTaxonomyIcon(\''+key+'\',\''+x+'\')">'+x+'</button>').join('')+'</div></div>';
}
function refreshIconEditor(key){let el=$('#icon-editor-'+key);if(el)el.innerHTML=iconEditor(key)}
function chooseTaxonomyIcon(key,icon){iconDraft[key]={icon,image:''};refreshIconEditor(key)}
function uploadTaxonomyIcon(input,key){
 let file=input.files[0];if(!file)return;
 if(file.size>5000000){toast('Выберите изображение до 5 МБ');return}
 let fr=new FileReader();fr.onload=()=>{let image=new Image();image.onload=()=>{let c=document.createElement('canvas');c.width=c.height=160;let ctx=c.getContext('2d');ctx.fillStyle='#fff7ee';ctx.fillRect(0,0,160,160);let k=Math.max(160/image.width,160/image.height);ctx.drawImage(image,(160-image.width*k)/2,(160-image.height*k)/2,image.width*k,image.height*k);iconDraft[key]={icon:'📁',image:c.toDataURL('image/jpeg',.78)};refreshIconEditor(key)};image.onerror=()=>toast('Не удалось открыть изображение');image.src=fr.result};fr.readAsDataURL(file);
}
function editTaxonomy(kind,id=''){
 let item=kind==='category'?catById(id):jobById(id);
 adminForm={kind,id:item?.id||'',categoryId:item?.categoryId||adminCat,name:item?.name||''};
 iconDraft.edit={icon:item?.icon||'🛠️',image:item?.image||''};
 sheet('<h3>'+(item?'Редактировать ': 'Добавить ')+(kind==='category'?'категорию':'профессию')+'</h3><div class="field"><label>Название</label><input id="taxonomyName" value="'+esc(adminForm.name)+'" placeholder="Название"></div>'+(kind==='job'?'<div class="field"><label>Категория</label><select id="taxonomyParent">'+db.categories.map(c=>opt(c.id,c.name,adminForm.categoryId)).join('')+'</select></div>':'')+'<div id="icon-editor-edit">'+iconEditor('edit')+'</div>'+button('Сохранить','saveTaxonomy()','btn wide'));
}
function saveTaxonomy(){
 const {kind,id}=adminForm,name=$('#taxonomyName').value.trim(),parent=$('#taxonomyParent')?.value;
 if(!name){toast('Введите название');return}
 let list=kind==='category'?db.categories:db.professions,duplicate=byName(list.filter(x=>x.id!==id),name);
 if(duplicate){toast('Такое название уже есть в каталоге');return}
 let item=list.find(x=>x.id===id);
 if(!item){item={id:idFor(kind)};list.push(item)}
 Object.assign(item,{name,...iconDraft.edit},kind==='job'?{categoryId:parent}:{});
 if(kind==='category')db.applications.filter(a=>a.categoryId===item.id).forEach(a=>a.categoryName=name);
 else db.applications.filter(a=>a.jobId===item.id).forEach(a=>{a.job=name;a.categoryId=parent;a.categoryName=catById(parent)?.name||a.categoryName});
 db.logs.unshift((id?'Обновлено: ':'Добавлено: ')+name);save();closeModal();render(true);toast('Каталог обновлён');
}
let reviewForm=null;
function verifyApplication(i){
 let a=db.applications[i];
 if(!a||['Одобрено','Отклонено'].includes(a.status))return;
 let category=catById(a.categoryId)||byName(db.categories,a.categoryName),job=jobById(a.jobId)||byName(db.professions,a.job);
 if(job&&!category)category=catById(job.categoryId);
 if(job&&category?.id!==job.categoryId)job=null;
 reviewForm={index:i,categoryId:category?.id||'new',jobId:job?.id||'new',categoryName:a.categoryName||'',jobName:a.job||''};
 iconDraft.category={icon:'🗂️',image:''};iconDraft.job={icon:'🧰',image:''};
 sheet('<h3>Проверка специалиста</h3><p style="margin:10px 0">'+esc(a.name)+' · '+esc(a.phone)+'</p><p class="small muted">'+esc(a.categoryName||'Новая категория')+' · '+esc(a.job)+'</p><p style="margin:10px 0">'+esc(a.about)+'</p>'+button(ic('phone')+' Позвонить',"toast('В демо звонок не выполняется')",'btn secondary wide')+['Личность подтверждена','Номер телефона проверен','Квалификация проверена','Примеры работ проверены','Собеседование проведено'].map(t=>'<label class="row" style="margin:14px 0"><input class="verifycheck" type="checkbox" style="width:auto">'+t+'</label>').join('')+'<div class="divider"></div><h3>Категория и профессия</h3><div class="notice" style="margin:9px 0">Выберите готовые позиции или создайте новые. Новые иконки появятся в регистрации после одобрения.</div><div id="review-taxonomy">'+reviewFields()+'</div>'+button('Одобрить мастера','approve('+i+')','btn wide')+'<div style="height:8px"></div>'+button('Отклонить','rejectApply('+i+')','btn danger wide'));
}
function reviewFields(){
 let f=reviewForm,cats=db.categories,jobs=db.professions.filter(j=>j.categoryId===f.categoryId);
 return '<div class="field"><label>Категория</label><select onchange="reviewCategoryChanged(this.value)">'+cats.map(c=>opt(c.id,c.name,f.categoryId)).join('')+opt('new','+ Создать категорию',f.categoryId)+'</select></div>'+(f.categoryId==='new'?'<div class="field"><label>Название новой категории</label><input value="'+esc(f.categoryName)+'" placeholder="Название категории" oninput="reviewForm.categoryName=this.value"></div><div id="icon-editor-category">'+iconEditor('category')+'</div>':'')+'<div class="field"><label>Профессия</label><select onchange="reviewJobChanged(this.value)">'+jobs.map(j=>opt(j.id,j.name,f.jobId)).join('')+opt('new','+ Создать профессию',f.jobId)+'</select></div>'+(f.jobId==='new'?'<div class="field"><label>Название профессии</label><input value="'+esc(f.jobName)+'" placeholder="Название профессии" oninput="reviewForm.jobName=this.value"></div><div id="icon-editor-job">'+iconEditor('job')+'</div>':'');
}
function reviewCategoryChanged(value){reviewForm.categoryId=value;let match=byName(db.professions.filter(j=>j.categoryId===value),reviewForm.jobName);reviewForm.jobId=match?.id||'new';$('#review-taxonomy').innerHTML=reviewFields()}
function reviewJobChanged(value){reviewForm.jobId=value;$('#review-taxonomy').innerHTML=reviewFields()}
function approve(i){
 if(![...document.querySelectorAll('.verifycheck')].every(x=>x.checked)){toast('Пройдите все пункты проверки');return}
 let a=db.applications[i],f=reviewForm;if(!a||a.status==='Одобрено'||f.index!==i)return;
 let category=catById(f.categoryId),job=jobById(f.jobId);
 let cname=category?.name||f.categoryName.trim(),jname=job?.name||f.jobName.trim();
 if(!cname||!jname){toast('Укажите категорию и профессию');return}
 let matchingCategory=byName(db.categories,cname),matchingJob=byName(db.professions,jname);
 if(!category&&matchingCategory){toast('Категория уже есть. Выберите её в списке.');return}
 if(!job&&matchingJob){toast('Профессия уже есть. Выберите её категорию и профессию.');return}
 if(!category){category={id:idFor('category'),name:cname,...iconDraft.category};db.categories.push(category)}
 if(!job){job={id:idFor('job'),categoryId:category.id,name:jname,...iconDraft.job};db.professions.push(job)}
 Object.assign(a,{status:'Одобрено',categoryId:category.id,categoryName:category.name,jobId:job.id,job:job.name});
 db.users.push({name:a.name,role:'Мастер',active:true,verified:true,categoryId:category.id,jobId:job.id});
 db.logs.unshift('Одобрен мастер '+a.name+' · '+category.name+' / '+job.name);
 save();closeModal();render(true);toast('Мастер одобрен. Каталог обновлён');
}
const baseProfileRender=profile;
profile = function(pub){
 let html=baseProfileRender(pub);
 if(!pub){
  html=html.replace('Дмитрий К.',esc(db.profile.name));
  html=html.replace('Сантехника · Электрика · Монтажные работы',esc(db.profile.description));
  html=html.replace('Ашхабад',esc(db.profile.location));
  if(db.profile.avatar) html=html.replace(/<span class="avatar big"[^>]*><\/span>/,img(0,'avatar big',db.profile.avatar));
  const statBlock='<div class="stats clickable-stats"><button onclick="openProfileList(\'orders\')"><strong>124</strong><span>Заказы</span></button><button onclick="openProfileList(\'followers\')"><strong>248</strong><span>Подписчики</span></button><button onclick="openProfileList(\'following\')"><strong>96</strong><span>Подписки</span></button></div>';
  html=html.replace(/<div class="stats">.*?<\/div><p style="line-height:1.55">/s,statBlock+'<p style="line-height:1.55">');
 }
 return html;
};
function openProfileList(kind){
 const titles={orders:'Мои заказы',followers:'Подписчики',following:'Подписки'};
 let rows='';
 if(kind==='orders'){
  rows=db.orders.filter(o=>o.kind==='master').map(o=>'<div class="profile-list-row"><span class="taxonomy-small">'+ic('calendar')+'</span><span class="col spacer"><b>'+esc(o.buyer)+'</b><span class="small muted">'+esc(o.items.map(x=>x.name).join(', '))+' · '+esc(o.date.split('-').reverse().join('.'))+'</span></span><b class="orange">'+money(o.total)+'</b></div>').join('');
 }else{
  const names=kind==='followers'?['Александр М.','Елена А.','Мурад А.','Анна К.']:['Сантехник Ашхабад','Dmitry Design','Interior plus','Елена А.'];
  rows=names.map((n,i)=>'<div class="profile-list-row"><span class="avatar sm">'+(i+1)+'</span><span class="col spacer"><b>'+n+'</b><span class="small muted">'+(kind==='followers'?'Подписчик':'Вы подписаны')+'</span></span>'+button(kind==='followers'?'Подписан':'Открыть','toast(\'Демо-действие\')','btn secondary')+'</div>').join('');
 }
 sheet('<h2>'+titles[kind]+'</h2><p class="small muted" style="margin:5px 0 12px">'+(kind==='orders'?'История заказов и текущие записи':kind==='followers'?'Люди, которые подписались на вас':'Профили, на которые вы подписаны')+'</p>'+(rows||'<div class="empty">Список пока пуст</div>')+button('Закрыть','closeModal()','btn secondary wide'));
}
function openProduct(id){
 const g=db.goods.find(x=>x.id===id);if(!g)return;
 sheet('<div class="product-detail"><div class="product-detail-image">'+img(g.pic,'photo',g.custom)+'</div><div class="row between" style="margin-top:13px"><h2>'+esc(g.name)+'</h2><span class="lineprice">'+money(g.price)+'</span></div><div class="product-detail-section"><b>Описание</b><p>'+esc(g.description)+'</p></div><div class="product-detail-specs"><div><span class="mini muted">Бренд</span><b>'+esc(g.brand)+'</b></div><div><span class="mini muted">Размеры</span><b>'+esc(g.dimensions)+'</b></div></div><button class="seller-link" onclick="closeModal();s.role=\'seller\';openProfile('+g.sellerId+')">'+av(g.sellerId,'sm')+'<span class="col"><b>'+esc(g.sellerName)+'</b><span class="small muted">Открыть профиль продавца</span></span>'+ic('right','sm')+'</button>'+button('Закрыть','closeModal()','btn secondary wide')+'</div>');
}
const baseProductResults=results;
results=function(){
 if(s.mode!=='seller')return baseProductResults();
 const query=s.q.toLowerCase(), goods=db.goods.filter(g=>g.name.toLowerCase().includes(query)||!query);
 return header('Товары',iconbutton('filter',"toast('Фильтры товаров')"),"s.screen='home';render(true)")+'<div class="content">'+searchbox('Название товара',s.q,'resultQuery')+'<div class="row between" style="margin:12px 0"><span class="small muted">'+ic('pin','sm')+' Ашхабад</span><span class="mini muted">'+goods.length+' товара</span></div><div class="service-grid" style="grid-template-columns:repeat(2,1fr)">'+goods.map(g=>'<button class="service" onclick="openProduct('+g.id+')">'+img(g.pic,'photo',g.custom)+'<div class="service-body"><div class="service-name">'+esc(g.name)+'</div><span class="mini muted">'+esc(g.sellerName)+'</span><span class="lineprice">'+money(g.price)+'</span></div></button>').join('')+'</div></div>';
};
function adminCard(title,count,icon,tab){return '<button class="card admin-control-card" onclick="adminTab(\''+tab+'\')"><span class="orange">'+ic(icon)+'</span><strong>'+count+'</strong><span class="small muted">'+title+'</span></button>'}
function adminDashboard(){return '<div class="admin-profile-head"><div class="avatar" style="background:#fff0df">'+ic('shield','lg')+'</div><div class="col"><h2>Главный администратор</h2><span class="small orange">Полный доступ к платформе</span></div></div><div class="admin-grid">'+adminCard('Пользователи',db.users.length,'users','Пользователи')+adminCard('Заявки мастеров',db.applications.filter(a=>a.status==='Ожидает звонка').length,'verified','Заявки мастеров')+adminCard('Заявки продавцов',db.sellerApplications.length,'bag','Заявки продавцов')+adminCard('Услуги на проверке',db.pendingServices.length,'brief','Услуги на проверке')+adminCard('Товары на проверке',db.pendingGoods.length,'bag','Товары на проверке')+adminCard('Жалобы',db.complaints.length,'flag','Жалобы')+adminCard('Публикации',db.posts.length,'grid','Публикации')+adminCard('Каталог',db.categories.length,'paper','Каталог профессий')+'</div><button class="menu-item admin-history-link" onclick="adminTab(\'История действий\')">'+ic('paper')+' <span class="spacer">История действий</span>'+ic('right','sm')+'</button><button class="menu-item admin-history-link" onclick="openChat(\'support\')">'+ic('support')+' <span class="spacer">Открыть чат поддержки</span>'+ic('right','sm')+'</button>'}
function adminListView(title,content){return header('Администратор',ic('shield'),"adminTab('home')")+'<div class="content">'+button('← Назад к панели',"adminTab('home')",'btn secondary wide')+'<div class="section-title">'+title+'</div>'+content+'</div>'}
function adminUsersView(){return adminListView('Пользователи',searchbox('Поиск пользователя',s.adminQ||'','adminUserSearch')+(db.users.filter(u=>!s.adminQ||u.name.toLowerCase().includes(s.adminQ.toLowerCase())).map((u,i)=>'<div class="card"><div class="row between"><b>'+esc(u.name)+'</b><span class="mini '+(u.active?'green':'muted')+'">'+(u.active?'Активен':'Заблокирован')+'</span></div><p class="small muted" style="margin:7px 0">'+esc(u.role)+' '+(u.verified?'· Проверен':'· Не проверен')+'</p>'+button('Управлять профилем','adminUser('+i+')','btn secondary wide')+'</div>').join('')||'<div class="empty">Пользователь не найден</div>'))}
function adminUserSearch(v){s.adminQ=v;render(true)}
function adminApplicationsView(){let rows=db.applications.map((a,i)=>'<div class="card"><div class="row between"><h3>'+esc(a.name)+'</h3><span class="mini orange">'+esc(a.status)+'</span></div><p class="small muted">'+esc(a.categoryName||'Категория не указана')+' · '+esc(a.job)+' · '+esc(a.phone)+'</p><p style="margin:8px 0">'+esc(a.about||'')+'</p>'+(a.status==='Ожидает звонка'?button('Открыть полную проверку','verifyApplication('+i+')','btn outline wide'):'')+'</div>').join('');return adminListView('Заявки мастеров',rows||'<div class="empty">Заявок нет</div>')}
function adminSellerApplicationsView(){let rows=db.sellerApplications.map((a,i)=>'<div class="card"><div class="row between"><h3>'+esc(a.name)+'</h3><span class="mini orange">'+esc(a.status||'На проверке')+'</span></div><p class="small muted">'+esc(a.category||'Категория товара')+' · '+esc(a.phone||'')+'</p><p style="margin:8px 0">'+esc(a.about||'')+'</p>'+(a.status!=='Одобрено'?button('Одобрить продавца','approveSellerApplication('+i+')','btn outline wide'):'')+'</div>').join('');return adminListView('Заявки продавцов',rows||'<div class="empty">Заявок продавцов нет</div>')}
function adminModerationView(kind){let list=kind==='services'?db.pendingServices:db.pendingGoods,title=kind==='services'?'Услуги на проверке':'Товары на проверке';let rows=list.map((x,i)=>'<div class="card"><div class="row"><span class="avatar sm">'+(x.pic!==undefined?img(x.pic,'avatar sm'):ic('image'))+'</span><div class="col spacer"><b>'+esc(x.name)+'</b><span class="small muted">'+esc(x.ownerName||x.sellerName||'Пользователь')+' · '+money(x.price)+'</span></div></div><p class="small" style="margin:9px 0">'+esc(x.description||x.cat||'Без описания')+'</p><div class="row">'+button('Одобрить',kind==='services'?'approvePendingService('+i+')':'approvePendingGood('+i+')','btn wide')+button('Отклонить',kind==='services'?'rejectPendingService('+i+')':'rejectPendingGood('+i+')','btn danger wide')+'</div></div>').join('');return adminListView(title,rows||'<div class="empty">Новых заявок нет</div>')}
function adminCatalogView(){if(adminCat){let c=catById(adminCat);return adminListView('Каталог профессий','<div class="card row">'+taxonomyArt(c)+'<div class="col spacer"><h3>'+esc(c.name)+'</h3><span class="small muted">'+db.professions.filter(j=>j.categoryId===c.id).length+' профессий</span></div>'+button('Изменить',"editTaxonomy('category','"+c.id+"')",'btn secondary')+'</div><div class="taxonomy-grid">'+db.professions.filter(j=>j.categoryId===c.id).map(j=>taxonomyTile(j,"editTaxonomy('job','"+j.id+"')")).join('')+taxonomyNew('Добавить профессию',"editTaxonomy('job')")+'</div>')}return adminListView('Каталог профессий','<div class="row between"><b>Категории направлений</b>'+button('Добавить категорию',"editTaxonomy('category')",'btn outline')+'</div><div class="taxonomy-grid">'+db.categories.map(c=>taxonomyTile(c,"openAdminCategory('"+c.id+"')")).join('')+'</div>')}
function approveSellerApplication(i){let a=db.sellerApplications[i];a.status='Одобрено';db.users.push({name:a.name,role:'Продавец',active:true,verified:true});db.logs.unshift('Одобрен продавец '+a.name);save();render(true);toast('Продавец одобрен')}
function approvePendingService(i){let x=db.pendingServices.splice(i,1)[0];if(x){db.services.push({...x,status:'approved'});db.logs.unshift('Одобрена услуга '+x.name)}save();render(true);toast('Услуга опубликована')}
function rejectPendingService(i){let x=db.pendingServices.splice(i,1)[0];if(x)db.logs.unshift('Отклонена услуга '+x.name);save();render(true)}
function approvePendingGood(i){let x=db.pendingGoods.splice(i,1)[0];if(x){db.goods.push({...x,status:'approved'});db.logs.unshift('Одобрен товар '+x.name)}save();render(true);toast('Товар опубликован')}
function rejectPendingGood(i){let x=db.pendingGoods.splice(i,1)[0];if(x)db.logs.unshift('Отклонён товар '+x.name);save();render(true)}
const fullAdminView=admin;
admin=function(){let tab=s.adminTab||'home';if(tab==='home')return header('Администратор',ic('shield'),"s.view='';render(true)")+'<div class="content"><div class="notice">Главный администратор может изменять, одобрять, блокировать и удалять данные платформы.</div>'+adminDashboard()+'</div>';if(tab==='Пользователи')return adminUsersView();if(tab==='Заявки мастеров')return adminApplicationsView();if(tab==='Заявки продавцов')return adminSellerApplicationsView();if(tab==='Предложения каталога')return adminTaxonomyRequestsView();if(tab==='Услуги на проверке')return adminModerationView('services');if(tab==='Товары на проверке')return adminModerationView('goods');if(tab==='Каталог профессий')return adminCatalogView();if(tab==='Жалобы')return adminListView('Жалобы',db.complaints.map((c,i)=>'<div class="card"><b>'+esc(c.reason)+'</b><p class="small muted">'+esc(c.person)+' · '+esc(c.state)+'</p><p style="margin:10px 0">'+esc(c.desc)+'</p>'+button('Отметить решённой','resolveComplaint('+i+')','btn outline wide')+'</div>').join('')||'<div class="empty">Жалоб нет</div>');if(tab==='Публикации')return adminListView('Модерация публикаций',db.posts.map(p=>'<div class="card row">'+img(p.pic,'avatar')+'<span class="spacer">'+esc(p.title)+'</span>'+button('Удалить','deletePost('+p.id+')','btn danger')+'</div>').join('')||'<div class="empty">Публикаций нет</div>');return adminListView('История действий',db.logs.map(l=>'<div class="card">'+esc(l)+'</div>').join('')||'<div class="empty">Журнал пока пуст</div>')};
function taxonomyProposals(){return db.applications.filter(a=>a.status!=='Отклонено'&&(!byName(db.categories,a.categoryName)||!byName(db.professions,a.job)))}
function adminTaxonomyRequestsView(){let rows=taxonomyProposals().map((a,i)=>'<div class="card"><div class="row between"><h3>'+esc(a.job)+'</h3><span class="mini orange">Новая профессия</span></div><p class="small muted">Категория: '+esc(a.categoryName||'Новая категория')+'</p><p style="margin:8px 0">'+esc(a.name)+' · '+esc(a.phone)+'</p><div class="row">'+button('Одобрить и добавить','approveTaxonomyProposal('+i+')','btn wide')+button('Отклонить','rejectTaxonomyProposal('+i+')','btn danger wide')+'</div></div>').join('');return adminListView('Предложения каталога','<div class="notice">После одобрения категория и профессия попадут в общий каталог. Следующие мастера смогут выбрать их при регистрации.</div>'+(rows||'<div class="empty">Новых предложений нет</div>'))}
function approveTaxonomyProposal(i){let a=taxonomyProposals()[i];if(!a)return;let category=byName(db.categories,a.categoryName),job=byName(db.professions,a.job);if(!category){category={id:idFor('category'),name:a.categoryName||'Новое направление',icon:'📁'};db.categories.push(category)}if(!job){job={id:idFor('job'),categoryId:category.id,name:a.job,icon:'🧰'};db.professions.push(job)}Object.assign(a,{categoryId:category.id,categoryName:category.name,jobId:job.id,job:job.name,taxonomyStatus:'Одобрено'});db.logs.unshift('Добавлена категория '+category.name+' / '+job.name);save();render(true);toast('Категория и профессия добавлены в общий каталог')}
function rejectTaxonomyProposal(i){let a=taxonomyProposals()[i];if(!a)return;a.taxonomyStatus='Отклонено';a.status='Отклонено';db.logs.unshift('Отклонено предложение '+a.job);save();render(true)}
const baseAdminDashboard=adminDashboard;
adminDashboard=function(){let html=baseAdminDashboard();let card=adminCard('Предложения каталога',taxonomyProposals().length,'paper','Предложения каталога');return html.replace('</div><button class="menu-item admin-history-link"',card+'</div><button class="menu-item admin-history-link"')};
const baseAdminUser=adminUser;
adminUser=function(i){let u=db.users[i],cats=db.categories,jobs=db.professions.filter(j=>j.categoryId===u.categoryId);sheet('<h3>Управление профилем</h3><div class="field"><label>Имя</label><input id="adminName" value="'+esc(u.name)+'"></div><div class="field"><label>Роль</label><select id="adminRole">'+['Мастер','Продавец','Клиент'].map(x=>'<option '+(u.role===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="field"><label>Категория мастера</label><select id="adminCategory"><option value="">Не назначена</option>'+cats.map(c=>'<option value="'+c.id+'" '+(u.categoryId===c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></div><div class="field"><label>Профессия</label><select id="adminProfession"><option value="">Не назначена</option>'+jobs.map(j=>'<option value="'+j.id+'" '+(u.jobId===j.id?'selected':'')+'>'+esc(j.name)+'</option>').join('')+'</select></div><label class="row"><input id="adminVerified" type="checkbox" style="width:auto" '+(u.verified?'checked':'')+'> Верифицирован</label><div style="height:12px"></div>'+button('Сохранить','saveAdminUser('+i+')','btn wide')+'<div style="height:9px"></div>'+button(u.active?'Заблокировать':'Разблокировать','adminBlock('+i+')','btn secondary wide')+'<div style="height:9px"></div>'+button('Удалить профиль','adminDelete('+i+')','btn danger wide'))}
function saveAdminUser(i){let u=db.users[i];u.name=$('#adminName').value.trim()||u.name;u.role=$('#adminRole').value;u.categoryId=$('#adminCategory').value||'';u.jobId=$('#adminProfession').value||'';u.verified=$('#adminVerified').checked;db.logs.unshift('Изменён профиль '+u.name);save();closeModal();render(true);toast('Профиль обновлён')}
function approvedMasters(){return db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active)}
function approvedStores(){return db.users.filter(u=>(u.role==='Продавец'||u.role==='Магазин')&&u.verified&&u.active)}
function adminApprovedMastersView(){let rows=approvedMasters().map((u,i)=>'<div class="card"><div class="row between"><div class="row"><span class="avatar sm">'+(i+1)+'</span><div class="col"><b>'+esc(u.name)+'</b><span class="small muted">'+esc(catById(u.categoryId)?.name||'Категория не назначена')+'</span><span class="small muted">'+esc(jobById(u.jobId)?.name||'Профессия не назначена')+'</span></div></div><span class="mini green">Одобрен</span></div><div class="row" style="margin-top:10px">'+button('Открыть профиль','adminUser('+db.users.indexOf(u)+')','btn secondary wide')+button('Заблокировать','adminBlock('+db.users.indexOf(u)+')','btn danger wide')+'</div></div>').join('');return adminListView('Одобренные мастера','<div class="notice">Всего одобренных мастеров: <b>'+approvedMasters().length+'</b></div>'+(rows||'<div class="empty">Одобренных мастеров пока нет</div>'))}
function adminStoresView(){let rows=approvedStores().map((u,i)=>'<div class="card"><div class="row between"><div class="row"><span class="avatar sm">'+(i+1)+'</span><div class="col"><b>'+esc(u.name)+'</b><span class="small muted">Магазин / продавец</span></div></div><span class="mini green">Одобрен</span></div><p class="small muted" style="margin:9px 0">Товаров в каталоге: '+db.goods.filter(g=>g.sellerName===u.name).length+'</p>'+button('Управлять магазином','adminUser('+db.users.indexOf(u)+')','btn secondary wide')+'</div>').join('');return adminListView('Продавцы и магазины','<div class="notice">Всего одобренных магазинов и продавцов: <b>'+approvedStores().length+'</b></div>'+(rows||'<div class="empty">Одобренных продавцов пока нет</div>'))}
function adminAllGoodsView(){let rows=db.goods.map((g,i)=>'<div class="card"><div class="row"><span class="avatar sm">'+img(g.pic,'avatar sm')+'</span><div class="col spacer"><b>'+esc(g.name)+'</b><span class="small muted">'+esc(g.sellerName||'Продавец')+'</span></div><b class="orange">'+money(g.price)+'</b></div><p class="small muted" style="margin:8px 0">'+esc(g.description||'Без описания')+'</p>'+button('Удалить товар','adminDeleteGood('+i+')','btn danger wide')+'</div>').join('');return adminListView('Все товары','<div class="notice">Всего опубликованных товаров: <b>'+db.goods.length+'</b></div>'+(rows||'<div class="empty">Товаров пока нет</div>'))}
function adminDeleteGood(i){if(!db.goods[i])return;db.logs.unshift('Удалён товар '+db.goods[i].name);db.goods.splice(i,1);save();render(true);toast('Товар удалён')}
const dashboardWithCatalog=adminDashboard;
adminDashboard=function(){let html=dashboardWithCatalog();let extra=adminCard('Одобренные мастера',approvedMasters().length,'verified','Одобренные мастера')+adminCard('Магазины и продавцы',approvedStores().length,'bag','Магазины и продавцы')+adminCard('Все товары',db.goods.length,'grid','Все товары');return html.replace('</div><button class="menu-item admin-history-link"',extra+'</div><button class="menu-item admin-history-link"')};
const adminWithCatalog=admin;
admin=function(){let tab=s.adminTab;if(tab==='Одобренные мастера')return adminApprovedMastersView();if(tab==='Магазины и продавцы')return adminStoresView();if(tab==='Все товары')return adminAllGoodsView();return adminWithCatalog()};
const baseTaxonomyTile=taxonomyTile;
taxonomyTile=function(item,action){if(!item.categoryId)return '<button class="taxonomy-tile taxonomy-name-only" onclick="'+action+'"><b>'+esc(item.name)+'</b></button>';return baseTaxonomyTile(item,action)};
const baseEditTaxonomy=editTaxonomy;
editTaxonomy=function(kind,id=''){if(kind!=='category')return baseEditTaxonomy(kind,id);let item=catById(id);adminForm={kind,id:item?.id||'',categoryId:'',name:item?.name||''};sheet('<h3>'+(item?'Редактировать ':'Добавить ')+'категорию</h3><div class="notice">Для категории используется только название. Иконки больше не нужны.</div><div class="field"><label>Название категории</label><input id="taxonomyName" value="'+esc(adminForm.name)+'" placeholder="Например, Строительство"></div>'+button('Сохранить','saveTaxonomy()','btn wide'))};
const baseReviewFields=reviewFields;
reviewFields=function(){let f=reviewForm,cats=db.categories,jobs=db.professions.filter(j=>j.categoryId===f.categoryId);return '<div class="field"><label>Категория</label><select onchange="reviewCategoryChanged(this.value)">'+cats.map(c=>opt(c.id,c.name,f.categoryId)).join('')+opt('new','+ Создать категорию',f.categoryId)+'</select></div>'+(f.categoryId==='new'?'<div class="field"><label>Название новой категории</label><input value="'+esc(f.categoryName)+'" placeholder="Например, Строительство" oninput="reviewForm.categoryName=this.value"></div>':'')+'<div class="field"><label>Профессия</label><select onchange="reviewJobChanged(this.value)">'+jobs.map(j=>opt(j.id,j.name,f.jobId)).join('')+opt('new','+ Создать профессию',f.jobId)+'</select></div>'+(f.jobId==='new'?'<div class="field"><label>Название профессии</label><input value="'+esc(f.jobName)+'" placeholder="Например, Электрик" oninput="reviewForm.jobName=this.value"></div>':'')};
const baseVerifyApplication=verifyApplication;
verifyApplication=function(i){baseVerifyApplication(i);let modal=document.querySelector('#modal');if(modal)modal.innerHTML=modal.innerHTML.replace('Выберите готовые позиции или создайте новые. Новые иконки появятся в регистрации после одобрения.','Выберите или впишите только название категории и профессии.')};
const baseSearchbox=searchbox;
searchbox=function(placeholder,value,handler,slim=false){let html=baseSearchbox(placeholder,value,handler,slim);if(!slim&&handler==='onSearch'&&s.mode==='master')html=html.replace(/<\/div>$/,'<button class="search-filter-button" onclick="openSearchCategories()">'+ic('grid','sm')+'</button></div>');return html};
function openSearchCategories(){let current=s.categoryFilter||'',items=db.categories.map(c=>'<button class="category-choice '+(current===c.id?'selected':'')+'" onclick="chooseSearchCategory(\''+c.id+'\')"><span class="category-check">'+(current===c.id?'✓':'')+'</span><span class="col"><b>'+esc(c.name)+'</b><span class="small muted">Найти мастеров этого направления</span></span></button>').join('');sheet('<h2>Категория мастера</h2><p class="small muted" style="margin:5px 0 14px">Нажмите на категорию, чтобы отфильтровать мастеров</p><button class="category-choice all-category-choice '+(!current?'selected':'')+'" onclick="chooseSearchCategory(\'\')"><span class="category-check">'+(!current?'✓':'')+'</span><span class="col"><b>Все мастера</b><span class="small muted">Показывать мастеров всех направлений</span></span></button>'+(items||'<div class="category-empty"><b>Одобренных категорий пока нет</b><span>Администратор добавит направление после проверки заявки мастера.</span></div>')+button('Закрыть','closeModal()','btn secondary wide'))}
function chooseSearchCategory(id){s.categoryFilter=id||'';closeModal();if(s.q.trim())s.screen='results';render(true)}
function categoryResults(){let cat=catById(s.categoryFilter),list=masters.filter(m=>m.categoryId===s.categoryFilter);return header('Мастера',iconbutton('filter','openSearchCategories()'),"s.screen='home';s.categoryFilter='';render(true)")+'<div class="content">'+searchbox('Имя или услуга',s.q,'resultQuery')+'<div class="category-filter-chip">'+esc(cat?.name||'Категория')+'<button onclick="s.categoryFilter=\'\';render(true)">Сбросить</button></div>'+(list.map(m=>'<div class="card"><button class="row wide" style="text-align:left" onclick="openProfile('+masters.indexOf(m)+')">'+av(m.pic)+'<div class="col spacer"><b>'+esc(m.name)+' '+ic('verified','sm')+'</b><span class="small muted">'+esc(m.job)+'</span><span class="small"><span class="orange">★</span> '+m.rating+' · '+m.reviews+' отзывов</span></div>'+ic('right','sm')+'</button></div>').join('')||'<div class="empty">В этой категории пока нет одобренных мастеров</div>')+'</div>'}
const resultsBeforeCategoryFilter=results;
results=function(){if(s.mode==='master'&&s.categoryFilter)return categoryResults();return resultsBeforeCategoryFilter()};
render(true);

messages=function(){let t=s.chatTab,records=(db.orders||[]).filter(o=>o.mine),body=t==='records'?(records.length?records.map(o=>{let m=masters[o.master]||{name:'Мастер',pic:0},status=o.status===0?'Ожидает подтверждения':o.status>=3?'Заказ завершён':'Запись подтверждена';return '<div class="chat-row"><button class="chatitem" onclick="openChat(&quot;master'+o.master+'&quot;)">'+av(m.pic)+'<div class="col"><b>'+esc(m.name)+'</b><span class="preview">'+esc(o.items?.map(x=>x.name).join(', ')||'Запись к мастеру')+' · '+status+'</span></div><span class="mini muted">'+esc(o.date||'')+'</span>'+ic('right','sm')+'</button><button class="chat-delete" aria-label="Удалить запись" onclick="event.stopPropagation();deleteOrder('+o.id+')">'+ic('trash','sm')+'</button></div>'}).join(''):'<div class="empty">'+ic('calendar','lg')+'<p>Здесь появятся ваши записи</p><span>После записи к мастеру заказ будет отображаться в этом разделе.</span></div>'):'<div class="empty">'+ic('chat','lg')+'<p>Сообщений пока нет</p><span>Здесь появятся личные и рабочие чаты после первых действий.</span></div>';return header('Сообщения',iconbutton('support',"openChat('support')"))+'<div class="content" style="padding-bottom:0">'+seg([['personal','Личные'],['work','Рабочие'],['records','Мои записи']],t,'setChatTab')+searchbox('Поиск сообщений',s.chatQ||'','chatQuery',true)+'</div><div class="chatlist">'+body+'</div>'};

/* Do not allow direct access to item forms outside the approved business cabinet. */
const editItemBeforeRoleGate=editItem;
editItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Сначала станьте мастером и дождитесь одобрения');return}
  if(s.role==='seller'&&!hasApprovedSellerRole()){toast('Сначала откройте магазин и дождитесь одобрения');return}
  return editItemBeforeRoleGate(id);
};
const saveItemBeforeRoleGate=saveItem;
saveItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Услугу можно добавить только после одобрения профиля мастера');return}
  if(s.role==='seller'&&!hasApprovedSellerRole()){toast('Товар можно добавить только после одобрения магазина');return}
  return saveItemBeforeRoleGate(id);
};
render(true);

/* Keep seller approval tied to the current account, while retaining a separate shop name. */
hasApprovedSellerRole=function(){
  if(db.roleStatus?.seller===false)return false;
  let owner=db.profile?.name||'';
  return (db.users||[]).some(u=>(u.ownerName===owner||u.name===owner)&&u.role==='Продавец'&&u.verified&&u.active&&u.roleActive!==false) ||
    (db.sellerApplications||[]).some(a=>(a.ownerName===owner||a.name===owner)&&a.status==='Одобрено');
};
const submitSellerApplicationBeforeOwnerLink=submitSellerApplication;
submitSellerApplication=function(){
  let f=sellerFlow||{},shop=(f.name||'').trim(),category=(f.category||'').trim(),phone=(f.phone||'').trim(),about=(f.about||'').trim();
  if(!shop||!category||phone.replace(/\D/g,'').length!==8){toast('Укажите название магазина, направление и номер телефона');return}
  let ownerName=(db.profile?.name||'').trim()||shop;
  db.sellerApplications=db.sellerApplications||[];
  db.sellerApplications.unshift({id:Date.now(),name:shop,ownerName,category,phone,about,status:'На проверке'});
  db.logs.unshift('Новая заявка на открытие магазина: '+shop);
  save();sellerFlow=null;s.view='';s.role='client';render(true);toast('Заявка отправлена администратору');
};
approveSellerApplication=function(i){
  let a=db.sellerApplications[i];if(!a)return;
  a.status='Одобрено';
  let owner=a.ownerName||a.name;
  if(!db.users.some(u=>u.ownerName===owner&&u.role==='Продавец'))db.users.push({name:a.name,ownerName:owner,role:'Продавец',active:true,verified:true});
  db.logs.unshift('Одобрен продавец '+a.name);save();render(true);toast('Продавец одобрен');
};
render(true);

/* Access gate: a client sees only onboarding actions until an administrator approves a role. */
let sellerFlow=null;
function hasApprovedSellerRole(){
  if(db.roleStatus?.seller===false)return false;
  let name=db.profile?.name||'';
  return (db.users||[]).some(u=>u.name===name&&u.role==='Продавец'&&u.verified&&u.active&&u.roleActive!==false) ||
    (db.sellerApplications||[]).some(a=>a.name===name&&a.status==='Одобрено');
}
function startSellerApplication(){
  sellerFlow={name:db.profile?.name||'',phone:'',category:'',about:''};
  s.view='seller-apply';render(true);
}
function sellerApplication(){
  if(!sellerFlow)sellerFlow={name:db.profile?.name||'',phone:'',category:'',about:''};
  let f=sellerFlow;
  return header('Открыть магазин','',"s.view='';go('business')")+
    '<div class="content"><div class="notice">Сначала отправьте заявку. Магазин и кабинет продавца откроются только после проверки администратора.</div>'+
    '<h2 style="margin:14px 0 6px">Заявка на открытие магазина</h2>'+
    '<div class="field"><label>Название магазина</label><input id="sellerName" value="'+esc(f.name)+'" placeholder="Например, Техника Ашхабад" oninput="sellerFlow.name=this.value"></div>'+
    '<div class="field"><label>Что вы продаёте</label><input id="sellerCategory" value="'+esc(f.category)+'" placeholder="Телефоны, растения, мебель…" oninput="sellerFlow.category=this.value"></div>'+
    '<div class="field"><label>Номер телефона</label><input id="sellerPhone" type="tel" value="'+esc(f.phone)+'" placeholder="+993…" oninput="sellerFlow.phone=this.value"></div>'+
    '<div class="field"><label>О магазине и товарах</label><textarea id="sellerAbout" rows="4" placeholder="Опишите ассортимент и откуда берутся товары" oninput="sellerFlow.about=this.value">'+esc(f.about)+'</textarea></div>'+
    button('Отправить на проверку','submitSellerApplication()','btn wide')+'</div>';
}
function submitSellerApplication(){
  let f=sellerFlow||{},name=(f.name||'').trim(),category=(f.category||'').trim(),phone=(f.phone||'').trim(),about=(f.about||'').trim();
  if(!name||!category||phone.replace(/\D/g,'').length!==8){toast('Укажите название магазина, направление и номер телефона');return}
  db.sellerApplications=db.sellerApplications||[];
  db.sellerApplications.unshift({id:Date.now(),name,category,phone,about,status:'На проверке'});
  db.logs.unshift('Новая заявка на открытие магазина: '+name);
  save();sellerFlow=null;s.view='';s.role='client';render(true);toast('Заявка отправлена администратору');
}
businessRegistrationLink=function(){
  let masterOk=hasApprovedMasterRole(),sellerOk=hasApprovedSellerRole();
  if(s.role==='master'&&masterOk)return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('verified')+'</span><span class="spacer col"><b>Профиль мастера подтверждён</b><span class="small muted">Каталог услуг и записи клиентов доступны</span></span><span class="small green">✓</span></div>';
  if(s.role==='seller'&&sellerOk)return '<div class="business-join card row wide"><span class="taxonomy-small">'+ic('verified')+'</span><span class="spacer col"><b>Магазин подтверждён</b><span class="small muted">Каталог товаров и заказы покупателей доступны</span></span><span class="small green">✓</span></div>';
  let ma=(db.applications||[]).find(a=>a.name===(db.profile?.name||'')),sa=(db.sellerApplications||[]).find(a=>a.name===(db.profile?.name||''));
  let masterNote=ma?.status==='Ожидает звонка'?'Заявка на проверке':ma?.status==='Одобрено'?'Одобрено администратором':'Подать заявку и пройти проверку';
  let sellerNote=sa?.status==='На проверке'?'Заявка на проверке':sa?.status==='Одобрено'?'Одобрено администратором':'Подать заявку на проверку';
  return '<div class="business-onboarding-grid">'+
    '<button class="business-onboarding-card card" onclick="startProfessionApplication()"><span class="business-onboarding-icon">'+ic('user','lg')+'</span><span class="col"><b>Стать мастером</b><span class="small muted">'+masterNote+'</span></span>'+ic('right','sm')+'</button>'+
    '<button class="business-onboarding-card card" onclick="startSellerApplication()"><span class="business-onboarding-icon">'+ic('bag','lg')+'</span><span class="col"><b>Открыть магазин</b><span class="small muted">'+sellerNote+'</span></span>'+ic('right','sm')+'</button>'+
    '</div>';
};
const businessBeforeAccessGate=business;
businessRole=function(v){
  if(v==='master'&&!hasApprovedMasterRole()){toast('Сначала дождитесь одобрения заявки мастера');s.role='client';render();return}
  if(v==='seller'&&!hasApprovedSellerRole()){toast('Сначала дождитесь одобрения заявки на магазин');s.role='client';render();return}
  s.role=v;s.business='records';s.cat='Все';s.pq='';render();
};
business=function(){
  if(s.role==='client'){
    if(hasApprovedMasterRole())s.role='master';
    else if(hasApprovedSellerRole())s.role='seller';
  }
  let approved=s.role==='master'?hasApprovedMasterRole():s.role==='seller'?hasApprovedSellerRole():false;
  if(!approved){
    s.role='client';
    return header('Мой бизнес','')+'<div class="content">'+businessRegistrationLink()+
      '<div class="empty business-access-empty">'+ic('shield','lg')+'<p>Личный кабинет пока закрыт</p><span>После одобрения заявки здесь появятся услуги, товары, записи и заказы.</span></div></div>';
  }
  return businessBeforeAccessGate();
};
const renderBeforeSellerApplication=render;
render=function(top=false){
  if(s.view==='seller-apply'){
    $('#app').innerHTML=sellerApplication();
    $('#nav').style.display='none';
    if(top)$('#app').scrollTop=0;
    return;
  }
  return renderBeforeSellerApplication(top);
};
render(true);

// Simplified admin category dashboard: participants first, then all services with prices.
let adminCategoryMastersOpen=false;
function categoryServiceRows(name){let g=serviceCatalogGroups().find(x=>x.name===name);return g?g.jobs.flatMap(j=>j.services):[]}
function openAdminCategoryMasters(name){adminServiceCategory=name;adminCategoryMastersOpen=true;render(true)}
function adminCategoryMastersListView(){let name=adminServiceCategory,users=categoryMasterUsers(name);return header('Мастера категории',ic('shield'),"adminCategoryMastersOpen=false;render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminCategoryMastersOpen=false;render(true)">← Вернуться к категории</button><div class="card admin-category-summary"><div class="taxonomy-small">'+ic('users')+'</div><div class="col spacer"><h3>'+esc(name)+'</h3><span class="small muted">Участники-мастера: <b>'+users.length+'</b></span></div></div>'+(users.length?users.map(u=>{let m=ensureMasterFromUser(u);return '<div class="card admin-master-row"><div class="col spacer"><b>'+esc(u.name)+'</b><span class="small muted">'+esc(jobById(u.jobId)?.name||u.job||'Профессия не назначена')+'</span></div>'+button('Открыть профиль','openProfile('+masters.indexOf(m)+')','btn secondary')+'</div>'}).join(''):'<div class="empty">'+ic('users','lg')+'<p>В этой категории пока нет мастеров</p></div>')+'</div>'}
adminServiceCatalogRoot=function(){let groups=serviceCatalogGroups();return adminListView('Каталог направлений','<div class="row between"><div class="col"><b>Категории направлений</b><span class="small muted">Выберите категорию, чтобы увидеть мастеров и услуги</span></div>'+button('Добавить категорию',"editTaxonomy('category')",'btn outline')+'</div><div class="admin-service-category-grid">'+groups.map(g=>'<button class="admin-service-category-card" onclick="openAdminServiceCategory('+JSON.stringify(g.name).replace(/"/g,'&quot;')+')"><span class="taxonomy-small">'+ic('brief')+'</span><b>'+esc(g.name)+'</b><span class="small muted">'+categoryMasterUsers(g.name).length+' участников · '+g.jobs.length+' профессий</span>'+ic('right','sm')+'</button>').join('')+'</div>')}
adminServiceCategoryView=function(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory);if(!g)return adminServiceCatalogRoot();let c=byName(db.categories,g.name),users=categoryMasterUsers(g.name),services=categoryServiceRows(g.name),unique=[];services.forEach(x=>{let key=String(x.name).toLowerCase();if(!unique.some(y=>String(y.name).toLowerCase()===key))unique.push(x)});return header('Категория',ic('shield'),"adminServiceCategory='';adminServiceProfession='';adminCategoryMastersOpen=false;render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceCategory=&quot;&quot;;adminServiceProfession=&quot;&quot;;render(true)">← Все категории</button><div class="card admin-category-summary"><div class="taxonomy-small">'+ic('brief')+'</div><div class="col spacer"><h2>'+esc(g.name)+'</h2><span class="small muted">Всего участников-мастеров: <b>'+users.length+'</b></span></div>'+(c?button('Изменить',"editTaxonomy('category','"+c.id+"')",'btn secondary'):'')+'</div><button class="card admin-category-masters-link" onclick="openAdminCategoryMasters('+JSON.stringify(g.name).replace(/"/g,'&quot;')+')"><span class="taxonomy-small">'+ic('users')+'</span><span class="col spacer"><b>Участники-мастера</b><span class="small muted">Открыть список профилей</span></span><strong>'+users.length+'</strong>'+ic('right','sm')+'</button><div class="section-title">Услуги категории</div>'+(unique.length?'<div class="admin-category-services">'+unique.map(x=>'<div class="admin-category-service-row"><div class="col spacer"><b>'+esc(x.name)+'</b><span class="small muted">'+(x.mastersCount||1)+' мастеров предлагают</span></div><div class="admin-service-price"><span>Цена</span><b>'+money(x.price||0)+'</b></div></div>').join('')+'</div>':'<div class="empty">'+ic('brief','lg')+'<p>Услуги пока не добавлены</p></div>')+'</div>'}
adminCatalogView=function(){if(adminCategoryMastersOpen)return adminCategoryMastersListView();if(adminServiceProfession)return adminServiceProfessionView();if(adminServiceCategory)return adminServiceCategoryView();return adminServiceCatalogRoot()};
render(true);

// Full-screen master category picker with large visual tiles.
const demoMasterCategories=[
  {id:'demo-construction',name:'Строительство',icon:'🧱'},
  {id:'demo-beauty',name:'Красота и уход',icon:'💄'},
  {id:'demo-home',name:'Бытовые услуги',icon:'🏠'},
  {id:'demo-auto',name:'Авто и техника',icon:'🚗'},
  {id:'demo-furniture',name:'Мебель и интерьер',icon:'🛋️'},
  {id:'demo-clothes',name:'Одежда и ремонт',icon:'✂️'}
];
function masterCategoryChoices(){return db.categories.length?db.categories.map(c=>({...c,icon:categoryIconFor(c.name)})):demoMasterCategories}
function categoryIconFor(name){let n=String(name||'').toLowerCase();if(n.includes('стро')||n.includes('ремонт'))return '🧱';if(n.includes('крас')||n.includes('космет')||n.includes('уход'))return '💄';if(n.includes('быт')||n.includes('дом'))return '🏠';if(n.includes('авто')||n.includes('техн'))return '🚗';if(n.includes('мебел')||n.includes('интер'))return '🛋️';if(n.includes('одеж')||n.includes('швей'))return '✂️';return '🧰'}
function masterCategoriesScreen(){let items=masterCategoryChoices();return header('Категории мастеров','',"s.view='';s.screen='home';render(true)")+'<div class="master-category-screen"><p class="master-category-lead">Выберите направление, чтобы найти подходящего мастера</p><button class="master-category-card master-category-all" onclick="chooseMasterCategory(\'\')"><span class="master-category-icon">🔎</span><span><b>Все мастера</b><small>Показать все направления</small></span>'+ic('right','sm')+'</button><div class="master-category-grid">'+items.map(c=>'<button class="master-category-card" onclick="chooseMasterCategory(\''+c.id+'\')"><span class="master-category-icon">'+c.icon+'</span><b>'+esc(c.name)+'</b><span class="small muted">Найти мастеров</span></button>').join('')+'</div></div>'}
function chooseMasterCategory(id){s.categoryFilter=id||'';s.view='';s.screen=id?'results':'home';render(true)}
const renderBeforeMasterCategories=render;
render=function(top=false){if(s.view==='master-categories'){$('#app').innerHTML=masterCategoriesScreen();$('#nav').style.display='none';if(top)$('#app').scrollTop=0;return}return renderBeforeMasterCategories(top)};
openSearchCategories=function(){s.view='master-categories';render(true)};
function categoryResultsFull(){let cat=masterCategoryChoices().find(c=>c.id===s.categoryFilter),list=masters.filter(m=>m.categoryId===s.categoryFilter);return header('Мастера',iconbutton('filter','openSearchCategories()'),"s.screen='home';s.categoryFilter='';render(true)")+'<div class="content">'+searchbox('Имя или услуга',s.q,'resultQuery')+'<div class="category-filter-chip">'+esc(cat?.name||'Категория')+'<button onclick="s.categoryFilter=\'\';render(true)">Сбросить</button></div>'+(list.map(m=>'<div class="card"><button class="row wide" style="text-align:left" onclick="openProfile('+masters.indexOf(m)+')">'+av(m.pic)+'<div class="col spacer"><b>'+esc(m.name)+' '+ic('verified','sm')+'</b><span class="small muted">'+esc(m.job)+'</span><span class="small"><span class="orange">★</span> '+m.rating+' · '+m.reviews+' отзывов</span></div>'+ic('right','sm')+'</button></div>').join('')||'<div class="empty">В этой категории пока нет одобренных мастеров</div>')+'</div>'}
results=function(){if(s.mode==='master'&&s.categoryFilter)return categoryResultsFull();return resultsBeforeCategoryFilter()};
masterCategoriesScreen=function(){let items=masterCategoryChoices();return header('Категории мастеров','',"s.view='';s.screen='home';render(true)")+'<div class="master-category-screen"><p class="master-category-lead">Выберите направление, чтобы найти подходящего мастера</p><button class="master-category-card master-category-all" onclick="chooseMasterCategory(\'\')"><b>Все мастера</b><span class="small muted">Показать все направления</span>'+ic('right','sm')+'</button><div class="master-category-grid">'+items.map(c=>'<button class="master-category-card" onclick="chooseMasterCategory(\''+c.id+'\')"><b>'+esc(c.name)+'</b></button>').join('')+'</div></div>'};
if(db.serviceModerationMigration!==1){let oldUserServices=(db.services||[]).filter(x=>Number(x.id)>1000&&x.status!=='approved');if(oldUserServices.length){db.services=(db.services||[]).filter(x=>!oldUserServices.includes(x));db.pendingServices.push(...oldUserServices.map(x=>({...x,status:'pending',ownerId:0,ownerName:db.profile?.name||'Дмитрий К.'})));db.logs.unshift('Перенесены услуги на проверку администрации')}db.serviceModerationMigration=1;save()}
function pendingServicesForCurrentUser(){let name=db.profile?.name||'Дмитрий К.';return (db.pendingServices||[]).filter(x=>x.ownerId===0||x.ownerName===name)}
function pendingServiceRows(){let list=pendingServicesForCurrentUser();if(!list.length)return '';return '<div class="notice pending-services-notice">Услуги на проверке у администратора: <b>'+list.length+'</b></div>'+list.map(x=>'<div class="pending-service-row"><div class="pending-service-photo">'+img(x.pic,'photo',x.custom)+'</div><div class="col spacer"><b>'+esc(x.name)+'</b><span class="small muted">'+money(x.price)+' · '+esc(x.cat||'Без категории')+'</span><span class="mini orange">На проверке у администратора</span></div><button class="pending-service-delete" onclick="deletePendingService('+x.id+')">'+ic('x','sm')+'</button></div>').join('')}
function finishDeletePendingService(id){db.pendingServices=db.pendingServices.filter(x=>x.id!==id);db.logs.unshift('Удалена заявка на услугу');save();render(true);toast('Заявка удалена')}
function deletePendingService(id){let x=db.pendingServices.find(v=>v.id===id);if(x)deleteConfirm('Удалить заявку?','Услуга не будет отправлена администратору.','finishDeletePendingService('+id+')')}
saveItem=function(id){let n=$('#itemName').value.trim(),p=Number($('#itemPrice').value),key=s.role==='master'?'services':'goods';if(!n||!$('#itemPrice').value||p<0){toast('Укажите название и цену');return}let old=db[key].find(x=>x.id===id),x={...old,id:old?.id??Date.now(),name:n,price:p,pic:old?.pic||(key==='services'?4:12),cat:$('#itemCat')?.value.trim()||'Другое',custom:uploaded};if(s.role==='master'&&!old){db.pendingServices.push({...x,status:'pending',ownerId:0,ownerName:db.profile?.name||'Дмитрий К.',submittedAt:Date.now()});db.logs.unshift('Новая услуга отправлена на проверку: '+n);save();closeModal();render(true);toast('Услуга отправлена администратору на проверку');return}if(old){db[key]=db[key].map(y=>y.id===id?x:y)}else db[key].push(x);save();closeModal();render(true);toast('Сохранено')}
business=function(){let master=s.role==='master',items=master?db.services:db.goods,orders=db.orders.filter(o=>o.kind===s.role&&o.status!==6&&(!master||o.date===dateKey())),pending=master&&s.business==='catalog'?pendingServiceRows():'';return header('Мой бизнес',iconbutton('plus','startProfessionApplication()'))+'<div class="content">'+businessRegistrationLink()+seg([['master','Услуги'],['seller','Товары']],s.role,'businessRole')+seg([['records',master?'Записи клиентов':'Заказы покупателей'],['catalog',master?'Мои услуги':'Мои товары']],s.business,'setBusiness')+(s.business==='catalog'?pending+catalogGrid(items,false,true): (master?calendar(false):'')+'<div class="row between section-title"><b>'+(master?s.day+' '+gen[s.month]:'Заказы покупателей')+'</b><span class="mini muted">'+orders.length+' заказов</span></div>'+(orders.length?orders.map(orderCard).join(''):'<div class="empty">'+ic('calendar','lg')+'<p>На этот день записей нет</p></div>'))+'</div>'}
function adminEditPendingService(i){let x=db.pendingServices[i];if(!x)return;sheet('<h3>Редактировать услугу</h3><div class="field"><label>Название услуги</label><input id="adminServiceName" value="'+esc(x.name||'')+'"></div><div class="field"><label>Цена (ТМ)</label><input id="adminServicePrice" type="number" value="'+esc(x.price||'')+'"></div><div class="field"><label>Категория</label><input id="adminServiceCat" value="'+esc(x.cat||'')+'" placeholder="Например, Сантехника"></div><div class="field"><label>Описание</label><textarea id="adminServiceDescription" rows="3" placeholder="Краткое описание услуги">'+esc(x.description||'')+'</textarea></div>'+button('Сохранить изменения','saveAdminPendingService('+i+')','btn wide')+'<div style="height:8px"></div>'+button('Отмена','closeModal()','btn secondary wide'))}
function saveAdminPendingService(i){let x=db.pendingServices[i];if(!x)return;let name=$('#adminServiceName').value.trim(),price=Number($('#adminServicePrice').value),cat=$('#adminServiceCat').value.trim(),description=$('#adminServiceDescription').value.trim();if(!name||!price||price<0||!cat){toast('Заполните название, цену и категорию');return}Object.assign(x,{name,price,cat,description,editedByAdmin:true});db.logs.unshift('Изменена услуга перед публикацией: '+name);save();closeModal();render(true);toast('Изменения сохранены')}
adminModerationView=function(kind){let list=kind==='services'?db.pendingServices:db.pendingGoods,title=kind==='services'?'Услуги на проверке':'Товары на проверке';let rows=list.map((x,i)=>'<div class="card"><div class="row"><span class="avatar sm">'+(x.pic!==undefined?img(x.pic,'avatar sm'):ic('image'))+'</span><div class="col spacer"><b>'+esc(x.name)+'</b><span class="small muted">'+esc(x.ownerName||x.sellerName||'Пользователь')+' · '+money(x.price)+'</span></div></div><p class="small" style="margin:9px 0">'+esc(x.description||x.cat||'Без описания')+'</p><div class="row">'+(kind==='services'?button('Редактировать','adminEditPendingService('+i+')','btn secondary wide'):'')+button('Одобрить',kind==='services'?'approvePendingService('+i+')':'approvePendingGood('+i+')','btn wide')+button('Отклонить',kind==='services'?'rejectPendingService('+i+')':'rejectPendingGood('+i+')','btn danger wide')+'</div></div>').join('');return adminListView(title,rows||'<div class="empty">Новых заявок нет</div>')}
let adminServiceCategory='',adminServiceProfession='';
function serviceCatalogCategory(x){let raw=String(x.categoryName||x.category||'').trim();if(raw)return raw;let cat=String(x.cat||'').toLowerCase();if(cat.includes('сантех')||cat.includes('электр')||cat.includes('монтаж'))return 'Строительство и ремонт';return 'Бытовые услуги'}
function serviceCatalogProfession(x){return String(x.profession||x.job||x.cat||'Без профессии').trim()}
function serviceCatalogGroups(){let all=db.services||[],names=[];function add(n){if(n&&!names.includes(n))names.push(n)}(db.categories||[]).forEach(c=>add(c.name));(db.applications||[]).forEach(a=>add(a.categoryName));all.forEach(x=>add(serviceCatalogCategory(x)));if(!names.length)names=['Строительство и ремонт'];return names.map(name=>{let jobs=[];(db.professions||[]).filter(j=>{let c=catById(j.categoryId);return c?.name===name}).forEach(j=>{if(!jobs.includes(j.name))jobs.push(j.name)});all.filter(x=>serviceCatalogCategory(x)===name).forEach(x=>{let j=serviceCatalogProfession(x);if(!jobs.includes(j))jobs.push(j)});(db.applications||[]).filter(a=>a.categoryName===name).forEach(a=>{if(a.job&&!jobs.includes(a.job))jobs.push(a.job)});return{name,jobs:jobs.map(job=>({name,job,services:all.filter(x=>serviceCatalogCategory(x)===name&&serviceCatalogProfession(x)===job)}))}})}
function adminServiceCatalogRoot(){let groups=serviceCatalogGroups();return adminListView('Каталог направлений','<div class="notice">Здесь администратор видит иерархию: категория → профессия → услуги. Услуги на проверке пока не попадают в общий каталог.</div><div class="admin-service-category-grid">'+groups.map(g=>'<button class="admin-service-category-card" onclick="openAdminServiceCategory('+JSON.stringify(g.name).replace(/\"/g,'&quot;')+')"><b>'+esc(g.name)+'</b><span class="small muted">'+g.jobs.length+' профессий</span>'+ic('right','sm')+'</button>').join('')+'</div><div class="small muted" style="margin-top:12px">На проверке услуг: '+(db.pendingServices||[]).length+'</div>')}
function adminServiceCategoryView(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory);if(!g)return adminServiceCatalogRoot();return header('Каталог направлений',ic('shield'),"adminServiceCategory='';adminServiceProfession='';render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceCategory=\'\';render(true)">← Все категории</button><div class="section-title">'+esc(g.name)+'</div><div class="admin-service-profession-list">'+g.jobs.map(j=>'<button class="admin-service-profession" onclick="openAdminServiceProfession('+JSON.stringify(g.name).replace(/\"/g,'&quot;')+','+JSON.stringify(j.job).replace(/\"/g,'&quot;')+')"><span class="col"><b>'+esc(j.job)+'</b><span class="small muted">'+j.services.length+' услуг</span></span>'+ic('right','sm')+'</button>').join('')+'</div></div>'}
function adminServiceProfessionView(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory),j=g?.jobs.find(x=>x.job===adminServiceProfession);if(!j)return adminServiceCategoryView();let rows=j.services.map(x=>'<div class="admin-service-row"><div class="col spacer"><b>'+esc(x.name)+'</b><span class="small muted">'+money(x.price)+' · '+(x.mastersCount||1)+' мастеров работают по услуге</span></div><div class="admin-service-price"><span>Средняя цена</span><b>'+money(x.avg||x.price)+'</b></div></div>').join('');return header('Услуги профессии',ic('shield'),"adminServiceProfession='';render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceProfession=\'\';render(true)">← '+esc(g.name)+'</button><div class="section-title">'+esc(j.job)+'</div>'+(rows||'<div class="empty">Услуг пока нет</div>')+'</div>'}
function openAdminServiceCategory(name){adminServiceCategory=name;adminServiceProfession='';render(true)}
function openAdminServiceProfession(category,profession){adminServiceCategory=category;adminServiceProfession=profession;render(true)}
const adminCatalogViewBeforeServiceHierarchy=adminCatalogView;
adminCatalogView=function(){if(adminServiceProfession)return adminServiceProfessionView();if(adminServiceCategory)return adminServiceCategoryView();return adminServiceCatalogRoot()};
function addProfessionToAdminCategory(name){let c=byName(db.categories,name);if(!c){toast('Сначала добавьте эту категорию в каталог');return}adminCat=c.id;editTaxonomy('job')}
const verifyApplicationForCategoryAssign=verifyApplication;
verifyApplication=function(i){let a=db.applications[i];if(a?.categoryName){let exact=byName(db.categories,a.categoryName),near=exact||db.categories.find(c=>normTitle(c.name).includes(normTitle(a.categoryName))||normTitle(a.categoryName).includes(normTitle(c.name)));if(near){a.categoryId=near.id;a.categoryName=near.name}}return verifyApplicationForCategoryAssign(i)};
const adminServiceCategoryViewBeforeAddProfession=adminServiceCategoryView;
adminServiceCategoryView=function(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory);if(!g)return adminServiceCatalogRoot();let c=byName(db.categories,g.name);return header('Каталог направлений',ic('shield'),"adminServiceCategory='';adminServiceProfession='';render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceCategory=\'\';render(true)">← Все категории</button><div class="card admin-service-category-head"><div class="col spacer"><h3>'+esc(g.name)+'</h3><span class="small muted">'+g.jobs.length+' профессий</span></div>'+(c?button('Добавить профессию',"adminCat='"+c.id+"';editTaxonomy('job')",'btn outline'):'')+'</div><div class="admin-service-profession-list">'+g.jobs.map(j=>'<button class="admin-service-profession" onclick="openAdminServiceProfession('+JSON.stringify(g.name).replace(/"/g,'&quot;')+','+JSON.stringify(j.job).replace(/"/g,'&quot;')+')"><span class="col"><b>'+esc(j.job)+'</b><span class="small muted">'+j.services.length+' услуг</span></span>'+ic('right','sm')+'</button>').join('')+'</div></div>'}
function hasApprovedMasterRole(){let name=db.profile?.name||'Дмитрий К.';return db.users.some(u=>u.name===name&&u.role==='Мастер'&&u.verified&&u.active)||db.applications.some(a=>a.name===name&&a.status==='Одобрено')}
const startProfessionApplicationSingle=startProfessionApplication;
startProfessionApplication=function(){if(hasApprovedMasterRole()){toast('У вас уже выбрана одна профессия. Для смены обратитесь к администратору');return}return startProfessionApplicationSingle()};
const submitApplicationSingle=submitApplication;
submitApplication=function(){if(hasApprovedMasterRole()){toast('Нельзя добавить вторую профессию. У мастера может быть только одна профессия');return}return submitApplicationSingle()};
function masterProfessionChoices(categoryId){let list=(db.professions||[]).filter(j=>j.categoryId===categoryId).map(j=>({id:j.id,name:j.name}));if(!list.length){let g=serviceCatalogGroups().find(x=>x.name===masterCategoryChoices().find(c=>c.id===categoryId)?.name);list=(g?.jobs||[]).map((j,i)=>({id:'demo-profession-'+i,name:j.job}))}return list}
function masterProfessionsScreen(){let category=masterCategoryChoices().find(c=>c.id===s.categoryFilter),jobs=masterProfessionChoices(s.categoryFilter);return header('Профессии','',"s.view='master-categories';render(true)")+'<div class="master-category-screen"><p class="master-category-lead">'+esc(category?.name||'Категория')+' · выберите одну профессию</p><div class="master-category-grid">'+jobs.map(j=>'<button class="master-category-card" onclick="chooseMasterProfession('+JSON.stringify(s.categoryFilter).replace(/"/g,'&quot;')+','+JSON.stringify(j.id).replace(/"/g,'&quot;')+','+JSON.stringify(j.name).replace(/"/g,'&quot;')+')"><b>'+esc(j.name)+'</b></button>').join('')+'</div>'+(jobs.length?'':'<div class="empty">В этой категории профессии ещё не добавлены</div>')+'</div>'}
function chooseMasterProfession(categoryId,jobId,jobName){s.categoryFilter=categoryId;s.professionFilter=jobId;s.professionName=jobName;s.view='';s.screen='results';render(true)}
const chooseMasterCategorySingle=chooseMasterCategory;
chooseMasterCategory=function(id){s.categoryFilter=id||'';s.professionFilter='';s.professionName='';if(id){s.view='master-professions';render(true)}else{s.view='';s.screen='home';render(true)}};
const renderWithMasterProfessionScreen=render;
render=function(top=false){if(s.view==='master-professions'){$('#app').innerHTML=masterProfessionsScreen();$('#nav').style.display='none';if(top)$('#app').scrollTop=0;return}return renderWithMasterProfessionScreen(top)};
function ensureMasterFromUser(u){let m=masters.find(x=>x.name===u.name);if(!m){m={name:u.name,job:jobById(u.jobId)?.name||u.job||'Мастер',rating:'5.0',reviews:0,orders:0,price:0,pic:0,today:false,categoryId:u.categoryId,jobId:u.jobId};masters.push(m)}return m}
categoryResultsFull=function(){let cat=masterCategoryChoices().find(c=>c.id===s.categoryFilter),users=db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active&&u.categoryId===s.categoryFilter&&(!s.professionFilter||u.jobId===s.professionFilter)),list=users.map(ensureMasterFromUser);return header('Мастера',iconbutton('filter','openSearchCategories()'),"s.screen='home';s.categoryFilter='';s.professionFilter='';render(true)")+'<div class="content">'+searchbox('Имя или услуга',s.q,'resultQuery')+'<div class="category-filter-chip">'+esc(cat?.name||'Категория')+' · '+esc(s.professionName||'Все профессии')+'<button onclick="s.categoryFilter=\';s.professionFilter=\';render(true)">Сбросить</button></div>'+(list.map(m=>'<div class="card"><button class="row wide" style="text-align:left" onclick="openProfile('+masters.indexOf(m)+')">'+av(m.pic)+'<div class="col spacer"><b>'+esc(m.name)+' '+ic('verified','sm')+'</b><span class="small muted">'+esc(m.job)+'</span><span class="small"><span class="orange">★</span> '+m.rating+' · '+m.reviews+' отзывов</span></div>'+ic('right','sm')+'</button></div>').join('')||'<div class="empty">В этой профессии пока нет одобренных мастеров</div>')+'</div>'};
hasApprovedMasterRole=function(){if(db.roleStatus.master===false)return false;let name=db.profile?.name||'Дмитрий К.';return db.users.some(u=>u.name===name&&u.role==='Мастер'&&u.verified&&u.active&&u.roleActive!==false)||db.applications.some(a=>a.name===name&&a.status==='Одобрено'&&db.roleStatus.master!==false)};
const stopRoleForSingleProfession=stopRole;
stopRole=function(role){if(role==='master'){let name=db.profile?.name||'Дмитрий К.';db.users.filter(u=>u.name===name&&u.role==='Мастер').forEach(u=>u.roleActive=false);db.roleStatus.master=false;save()}return stopRoleForSingleProfession(role)};
const approveForSingleProfession=approve;
approve=function(i){let a=db.applications[i],name=db.profile?.name||'Дмитрий К.',isCurrent=a?.name===name;if(isCurrent)db.roleStatus.master=true;let out=approveForSingleProfession(i);if(a?.status==='Одобрено'){db.users.filter(u=>u.name===a.name&&u.role==='Мастер').forEach(u=>u.roleActive=true);save();render(true)}return out};
approvedMasters=function(){return db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active&&u.roleActive!==false)};
categoryResultsFull=function(){let cat=masterCategoryChoices().find(c=>c.id===s.categoryFilter),users=db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active&&u.roleActive!==false&&u.categoryId===s.categoryFilter&&(!s.professionFilter||u.jobId===s.professionFilter)),list=users.map(ensureMasterFromUser);return header('Мастера',iconbutton('filter','openSearchCategories()'),"s.screen='home';s.categoryFilter='';s.professionFilter='';render(true)")+'<div class="content">'+searchbox('Имя или услуга',s.q,'resultQuery')+'<div class="category-filter-chip">'+esc(cat?.name||'Категория')+' · '+esc(s.professionName||'Все профессии')+'<button onclick="s.categoryFilter=\';s.professionFilter=\';render(true)">Сбросить</button></div>'+(list.map(m=>'<div class="card"><button class="row wide" style="text-align:left" onclick="openProfile('+masters.indexOf(m)+')">'+av(m.pic)+'<div class="col spacer"><b>'+esc(m.name)+' '+ic('verified','sm')+'</b><span class="small muted">'+esc(m.job)+'</span><span class="small"><span class="orange">★</span> '+m.rating+' · '+m.reviews+' отзывов</span></div>'+ic('right','sm')+'</button></div>').join('')||'<div class="empty">В этой профессии пока нет одобренных мастеров</div>')+'</div>'};
function adminDirectCatalogPanel(){let cats=masterCategoryChoices(),professions=cats.reduce((n,c)=>n+masterProfessionChoices(c.id).length,0),preview=cats.slice(0,4).map(c=>'<span class="admin-catalog-chip">'+esc(c.name)+'</span>').join('');return '<div class="admin-direct-catalog card"><div class="row between"><div class="col"><h3>Доступный каталог</h3><span class="small muted">То, что сейчас доступно пользователям</span></div>'+ic('paper','sm')+'</div><div class="admin-direct-catalog-stats"><div><b>'+cats.length+'</b><span>категорий</span></div><div><b>'+professions+'</b><span>профессий</span></div></div><div class="admin-catalog-preview">'+(preview||'<span class="small muted">Категории пока не добавлены</span>')+'</div>'+button('Открыть категории и профессии',"adminTab('Каталог профессий')",'btn outline wide')+'</div>'}
const adminDashboardBeforeDirectCatalog=adminDashboard;
adminDashboard=function(){let html=adminDashboardBeforeDirectCatalog();return html.replace('<button class="menu-item admin-history-link"',adminDirectCatalogPanel()+'<button class="menu-item admin-history-link')};
editTaxonomy=function(kind,id=''){let item=kind==='category'?catById(id):jobById(id);adminForm={kind,id:item?.id||'',categoryId:item?.categoryId||adminCat,name:item?.name||''};if(kind==='category'){sheet('<h3>'+(item?'Редактировать':'Добавить')+' категорию</h3><div class="field"><label>Название категории</label><input id="taxonomyName" value="'+esc(adminForm.name)+'" placeholder="Например, Строительство и ремонт"></div>'+button('Сохранить','saveTaxonomy()','btn wide'));return}sheet('<h3>'+(item?'Редактировать':'Добавить')+' профессию</h3><div class="field"><label>Название профессии</label><input id="taxonomyName" value="'+esc(adminForm.name)+'" placeholder="Например, Мастер на час"></div><div class="field"><label>Категория направления</label><select id="taxonomyParent">'+db.categories.map(c=>opt(c.id,c.name,adminForm.categoryId)).join('')+'</select></div>'+button('Сохранить','saveTaxonomy()','btn wide'))};
adminServiceCatalogRoot=function(){let groups=serviceCatalogGroups();return adminListView('Каталог направлений','<div class="row between"><div class="col"><b>Категории направлений</b><span class="small muted">Видны пользователям в поиске</span></div>'+button('Добавить категорию',"editTaxonomy('category')",'btn outline')+'</div><div class="admin-service-category-grid">'+groups.map(g=>'<button class="admin-service-category-card" onclick="openAdminServiceCategory('+JSON.stringify(g.name).replace(/"/g,'&quot;')+')"><b>'+esc(g.name)+'</b><span class="small muted">'+g.jobs.length+' профессий</span>'+ic('right','sm')+'</button>').join('')+'</div>')}
adminServiceCategoryView=function(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory);if(!g)return adminServiceCatalogRoot();let c=byName(db.categories,g.name);return header('Каталог направлений',ic('shield'),"adminServiceCategory='';adminServiceProfession='';render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceCategory=\'\';render(true)">← Все категории</button><div class="card admin-service-category-head"><div class="col spacer"><h3>'+esc(g.name)+'</h3><span class="small muted">'+g.jobs.length+' профессий</span></div>'+(c?button('Редактировать',"editTaxonomy('category','"+c.id+"')",'btn secondary'):'')+(c?button('Добавить профессию',"adminCat='"+c.id+"';editTaxonomy('job')",'btn outline'):'')+'</div><div class="admin-service-profession-list">'+g.jobs.map(j=>{let job=(db.professions||[]).find(p=>p.name===j.job&&catById(p.categoryId)?.name===g.name);return '<button class="admin-service-profession" onclick="openAdminServiceProfession('+JSON.stringify(g.name).replace(/"/g,'&quot;')+','+JSON.stringify(j.job).replace(/"/g,'&quot;')+')"><span class="col"><b>'+esc(j.job)+'</b><span class="small muted">'+j.services.length+' услуг</span></span>'+(job?'<span class="small muted" onclick="event.stopPropagation();editTaxonomy(\'job\',\''+job.id+'\')">Изменить</span>':'')+'</button>'}).join('')+'</div></div>'}
function categoryMasterUsers(name){let c=byName(db.categories,name);return db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active&&u.roleActive!==false&&c&&u.categoryId===c.id)}
function adminCategoryMastersBlock(name){let users=categoryMasterUsers(name),rows=users.map(u=>{let m=ensureMasterFromUser(u);return '<div class="admin-master-row"><div class="col spacer"><b>'+esc(u.name)+'</b><span class="small muted">'+esc(jobById(u.jobId)?.name||u.job||'Профессия не назначена')+'</span></div>'+button('Открыть профиль','openProfile('+masters.indexOf(m)+')','btn secondary')+'</div>'}).join('');return '<div class="admin-category-masters card"><div class="row between"><div class="col"><h3>Мастера категории</h3><span class="small muted">Одобрено мастеров: <b>'+users.length+'</b></span></div>'+ic('users','sm')+'</div>'+(rows||'<div class="empty" style="padding:20px 5px">В этой категории пока нет одобренных мастеров</div>')+'</div>'}
const adminServiceCatalogRootBeforeMasterCounts=adminServiceCatalogRoot;
adminServiceCatalogRoot=function(){let groups=serviceCatalogGroups();return adminListView('Каталог направлений','<div class="row between"><div class="col"><b>Категории направлений</b><span class="small muted">Видны пользователям в поиске</span></div>'+button('Добавить категорию',"editTaxonomy('category')",'btn outline')+'</div><div class="admin-service-category-grid">'+groups.map(g=>'<button class="admin-service-category-card" onclick="openAdminServiceCategory('+JSON.stringify(g.name).replace(/"/g,'&quot;')+')"><b>'+esc(g.name)+'</b><span class="small muted">'+g.jobs.length+' профессий · '+categoryMasterUsers(g.name).length+' мастеров</span>'+ic('right','sm')+'</button>').join('')+'</div>')}
adminServiceCategoryView=function(){let g=serviceCatalogGroups().find(x=>x.name===adminServiceCategory);if(!g)return adminServiceCatalogRoot();let c=byName(db.categories,g.name);return header('Каталог направлений',ic('shield'),"adminServiceCategory='';adminServiceProfession='';render(true)")+'<div class="content"><button class="btn secondary wide" onclick="adminServiceCategory=\'\';render(true)">← Все категории</button><div class="card admin-service-category-head"><div class="col spacer"><h3>'+esc(g.name)+'</h3><span class="small muted">'+g.jobs.length+' профессий · '+categoryMasterUsers(g.name).length+' мастеров</span></div>'+(c?button('Редактировать',"editTaxonomy('category','"+c.id+"')",'btn secondary'):'')+(c?button('Добавить профессию',"adminCat='"+c.id+"';editTaxonomy('job')",'btn outline'):'')+'</div>'+adminCategoryMastersBlock(g.name)+'<div class="admin-service-profession-list">'+g.jobs.map(j=>{let job=(db.professions||[]).find(p=>p.name===j.job&&catById(p.categoryId)?.name===g.name);return '<button class="admin-service-profession" onclick="openAdminServiceProfession('+JSON.stringify(g.name).replace(/"/g,'&quot;')+','+JSON.stringify(j.job).replace(/"/g,'&quot;')+')"><span class="col"><b>'+esc(j.job)+'</b><span class="small muted">'+j.services.length+' услуг</span></span>'+(job?'<span class="small muted" onclick="event.stopPropagation();editTaxonomy(\'job\',\''+job.id+'\')">Изменить</span>':'')+'</button>'}).join('')+'</div></div>'}

// Clean workspace mode: keep the complete product experience, but remove demo content.
if(db.cleanWorkspaceVersion!==1){
 db.services=[];db.goods=[];db.orders=[];db.posts=[];db.likes=[];db.saves=[];db.follows=[];db.chats={};db.deletedChats=[];
 db.complaints=[];db.applications=[];db.users=[];db.logs=[];db.pendingServices=[];db.pendingGoods=[];db.sellerApplications=[];
 db.categories=[];db.professions=[];db.roleStatus={master:true,seller:true};
 db.profile={name:'Дмитрий',description:'',location:'Ашхабад',phone:'',avatar:'',visible:true};
 db.cleanWorkspaceVersion=1;save();
}

// Start as a client so the owner can test the complete registration flow.
s.role='client';
masterCategoryChoices=function(){return db.categories.map(c=>({...c,icon:categoryIconFor(c.name)}))};
const serviceCatalogGroupsBeforeCleanWorkspace=serviceCatalogGroups;
serviceCatalogGroups=function(){if(!db.categories.length&&!db.services.length&&!db.applications.length)return [];return serviceCatalogGroupsBeforeCleanWorkspace()};

home=function(){let list=s.mode==='master'?db.services.map(x=>x.name):db.goods.map(x=>x.name);return '<header><button class="row">'+ic('pin')+'<b>Ашхабад</b>'+ic('down','sm')+'</button><span class="spacer"></span>'+iconbutton('bell','notifications()')+'</header><div class="home"><div class="hero-title">Найди <span class="hero-word" id="word">'+words[s.mode][word%words[s.mode].length]+'</span></div>'+searchbox(s.mode==='master'?'Имя, профессия или услуга':'Название товара',s.q,'onSearch')+'<div class="pills">'+[['master','user','Найти мастера'],['seller','bag','Найти товар']].map(([v,i,t])=>'<button class="pill solid '+(s.mode===v?'on':'')+'" onclick="setMode(\''+v+'\')">'+ic(i,'sm')+t+'</button>').join('')+'</div><button class="row orange" style="justify-content:center;padding:7px" onclick="s.screen=\'map\';render(true)">'+ic('map','sm')+'Посмотреть на карте</button>'+(s.q.trim()?'<div class="suggestions">'+(list.filter(x=>matches(x,s.q)).map(x=>'<button onclick="choose('+JSON.stringify(x).replace(/"/g,'&quot;')+')">'+ic('search','sm')+esc(x)+'<span class="spacer"></span>'+ic('right','sm')+'</button>').join('')||'<button onclick="choose(s.q)">Искать «'+esc(s.q)+'»'+ic('right','sm')+'</button>')+'</div>':'')+'</div>'};

const resultsBeforeCleanWorkspace=results;
results=function(){if(!db.services.length&&s.mode==='master')return header('Результаты','',"s.screen='home';render(true)")+'<div class="content">'+searchbox('Поиск услуги',s.q,'resultQuery')+'<div class="empty">'+ic('search','lg')+'<p>Услуги пока не добавлены</p><span>Администратор добавит каталог, после этого здесь появятся мастера.</span></div></div>';if(!db.goods.length&&s.mode==='seller')return header('Результаты','',"s.screen='home';render(true)")+'<div class="content">'+searchbox('Поиск товара',s.q,'resultQuery')+'<div class="empty">'+ic('bag','lg')+'<p>Товары пока не добавлены</p><span>Добавьте первый товар в бизнес-профиле.</span></div></div>';return resultsBeforeCleanWorkspace()};

mapView=function(){let users=db.users.filter(u=>u.role==='Мастер'&&u.verified&&u.active&&u.roleActive!==false),list=users.map(ensureMasterFromUser);return header('Карта','',"s.screen='home';render(true)")+'<div class="content">'+(list.length?'<div class="map"><span class="maplabel">Ашхабад</span>'+list.map((m,i)=>'<button style="left:'+([20,65,43,78,35][i%5])+'%;top:'+([19,40,68,28,76][i%5])+'%" onclick="openProfile('+masters.indexOf(m)+')">'+av(m.pic)+'</button>').join('')+'</div>':'<div class="empty">'+ic('map','lg')+'<p>На карте пока нет мастеров</p><span>Одобренные мастера появятся здесь автоматически.</span></div>')+'</div>'};

feed=function(){let posts=s.feed==='master'?db.posts.filter(x=>x.kind==='master'):db.goods.map(g=>({id:g.id,pic:g.pic,custom:g.custom,title:g.name,price:g.price,master:0,kind:'seller',likes:0,comments:[],rating:'',review:''}));return header('Лента',iconbutton('bell','notifications()'))+'<div class="content" style="padding-bottom:0">'+seg([['master','Услуги'],['seller','Товары']],s.feed,'setFeed')+'</div>'+(posts.length?posts.map(postCard).join(''):'<div class="empty">'+ic('grid','lg')+'<p>Лента пока пустая</p><span>Публикации появятся после добавления работ и завершения заказов.</span></div>')};

messages=function(){let t=s.chatTab;return header('Сообщения',iconbutton('support',"openChat('support')"))+'<div class="content" style="padding-bottom:0">'+seg([['personal','Личные'],['work','Рабочие'],['records','Мои записи']],t,'setChatTab')+searchbox('Поиск сообщений',s.chatQ||'','chatQuery',true)+'</div><div class="chatlist\"><div class="empty">'+ic('chat','lg')+'<p>Сообщений пока нет</p><span>Здесь появятся личные и рабочие чаты после первых действий.</span></div></div>'};

const renderBeforeCleanWorkspace=render;
render=function(top=false){renderBeforeCleanWorkspace(top);document.querySelectorAll('.navdot').forEach(x=>x.remove());if(s.nav==='profile'||s.screen==='profile'){let stats=document.querySelector('.stats');if(stats){while(stats.children.length>1)stats.lastElementChild.remove()}document.querySelectorAll('button').forEach(x=>{if(x.textContent.trim().startsWith('Подпис'))x.remove()})}};
render(true);

// Replace the seeded profile with a genuinely empty owner profile.
if(db.cleanProfileVersion!==1){if(db.profile?.name==='Дмитрий')db.profile.name='';if(db.profile)db.profile.avatar='';db.cleanProfileVersion=1;save()}
profile=function(pub){let source=pub?(masters[s.master]||{}):(db.profile||{}),m={name:source.name||'Ваш профиль',job:source.job||'',rating:source.rating||'',reviews:source.reviews||0,orders:source.orders||0,pic:source.pic||0},r=s.role==='master'||s.role==='seller'?s.role:'client',items=r==='master'?db.services:db.goods,title=pub?(m.name||'Профиль').split(' ')[0]:(m.name||'Профиль'),avatar=pub?av(m.pic,'big'):'<span class="avatar big" style="background-image:none;background:#fff0df">'+ic('user','lg')+'</span>',stats=r==='master'?[[m.orders,'Заказы']]:r==='seller'?[[m.orders,'Продажи']]:[],posts=r==='master'?db.posts.filter(p=>p.kind==='master'&&p.master===(pub?s.master:0)):db.goods.map(g=>({id:g.id,pic:g.pic,likes:0,comments:[],kind:'seller'}));return header(title,'<div class="switch">'+[['master','Мастер'],['seller','Продавец']].map(([v,t])=>'<button class="'+(r===v?'on':'')+'" onclick="setRole(&quot;'+v+'&quot;)">'+t+'</button>').join('')+'</div>'+iconbutton(pub?'more':'menu',pub?'reportUser()':'drawer()'),pub?"s.screen='results';s.public=false;render(true)":"")+'<div class="content"><div class="row" style="gap:14px">'+avatar+'<div class="col"><b style="font-size:17px">'+esc(m.name)+'</b><span class="muted small">'+esc(m.job||(r==='master'?'Профиль мастера':r==='seller'?'Профиль продавца':'Клиент'))+'</span>'+(source.location?'<span class="mini muted">'+ic('pin','sm')+' '+esc(source.location)+'</span>':'')+(m.rating?'<span class="small"><span class="orange">★</span> <b>'+m.rating+'</b> <span class="muted">· '+m.reviews+' отзывов</span></span>':'')+'</div></div>'+(stats.length?'<div class="stats">'+stats.map(([n,t])=>'<div><strong>'+n+'</strong><span>'+t+'</span></div>').join('')+'</div>':'')+(source.description?'<p style="line-height:1.55">'+esc(source.description)+'</p>':'')+'<div class="row" style="margin:12px 0">'+(pub?button('Написать',"openChat('master'+s.master)",'btn secondary wide'):button('Редактировать профиль','editProfile()','btn secondary wide'))+'</div><div class="tabs">'+[['posts','Публикации','grid'],['catalog',r==='master'?'Услуги':'Товары','bag']].map(([v,t,n])=>'<button class="'+(s.tab===v?'on':'')+'" onclick="s.tab=&quot;'+v+'&quot;;render()">'+ic(n,'sm')+t+'</button>').join('')+'</div>'+(s.tab==='posts'?'<div class="gallery">'+posts.map(p=>'<button onclick="openPost('+p.id+')">'+img(p.pic,'photo',p.custom).replace('</span>','<span class="stat-overlay">♡ '+p.likes+'　'+ic('chat','sm')+' '+p.comments.length+'</span></span>')+'</button>').join('')+'</div>':searchbox(r==='master'?'Поиск услуги':'Поиск товара',s.pq,'profileQuery',true)+'<div class="pills" style="margin-top:10px">'+['Все',...new Set(items.map(x=>x.cat))].map(c=>'<button class="pill '+(s.cat===c?'on':'')+'" onclick="setCat('+JSON.stringify(c).replace(/"/g,'&quot;')+')">'+esc(c)+'</button>').join('')+'</div>'+catalogGrid(items,pub))+'</div>'+(pub&&s.selected.length&&s.tab==='catalog'?pricebar(items):'')};
render(true);

db.followers=db.followers||[];
openProfileList=function(kind){let titles={orders:'Мои заказы',followers:'Подписчики',following:'Подписки'},rows='';if(kind==='orders'){rows=db.orders.filter(o=>o.kind==='master').map(o=>'<div class="profile-list-row"><span class="taxonomy-small">'+ic('calendar')+'</span><span class="col spacer"><b>'+esc(o.buyer||'Клиент')+'</b><span class="small muted">'+esc(o.items?.map(x=>x.name).join(', ')||'Заказ')+'</span></span><b class="orange">'+money(o.total||0)+'</b></div>').join('')}else{let list=kind==='followers'?db.followers:db.follows;rows=list.map((x,i)=>{let name=typeof x==='string'?x:(x.name||masters[x]?.name||db.users[x]?.name||'Пользователь');return '<div class="profile-list-row"><span class="avatar sm" style="background-image:none;background:#fff0df">'+ic('user','sm')+'</span><span class="col spacer"><b>'+esc(name)+'</b><span class="small muted">'+(kind==='followers'?'Подписчик':'Вы подписаны')+'</span></span></div>'}).join('')}sheet('<h2>'+titles[kind]+'</h2><p class="small muted" style="margin:5px 0 12px">'+(kind==='orders'?'История заказов и текущие записи':kind==='followers'?'Люди, которые подписались на вас':'Профили, на которые вы подписаны')+'</p>'+(rows||'<div class="empty">Список пока пуст</div>')+button('Закрыть','closeModal()','btn secondary wide'))};
const renderWithProfileConnections=render;
render=function(top=false){renderWithProfileConnections(top);if(s.nav==='profile'||s.screen==='profile'){document.querySelectorAll('.stats').forEach(x=>x.remove());let tabs=document.querySelector('.tabs');if(tabs){let stats=document.createElement('div');stats.className='stats clickable-stats';stats.innerHTML='<button onclick="openProfileList(&quot;orders&quot;)"><strong>'+db.orders.filter(o=>o.kind==='master').length+'</strong><span>'+(s.role==='seller'?'Продажи':'Заказы')+'</span></button><button onclick="openProfileList(&quot;followers&quot;)"><strong>'+db.followers.length+'</strong><span>Подписчики</span></button><button onclick="openProfileList(&quot;following&quot;)"><strong>'+db.follows.length+'</strong><span>Подписки</span></button>';tabs.parentNode.insertBefore(stats,tabs)}}};
render(true);

function currentMasterTaxonomy(){let name=db.profile?.name||'';let u=(db.users||[]).find(x=>x.name===name&&x.role==='Мастер'&&x.active!==false)|| (db.users||[]).find(x=>x.role==='Мастер'&&x.active!==false);let a=(db.applications||[]).find(x=>x.name===name&&x.status==='Одобрено');let category=catById(u?.categoryId||a?.categoryId)||byName(db.categories,u?.categoryName||a?.categoryName);let job=jobById(u?.jobId||a?.jobId)||byName(db.professions,u?.job||a?.job);return{category,job}}
serviceCatalogCategory=function(x){let direct=x?.categoryName||catById(x?.categoryId)?.name;if(direct)return direct;let cat=String(x?.cat||'').toLowerCase();if(cat.includes('сантех')||cat.includes('электр')||cat.includes('монтаж'))return 'Строительство и ремонт';return 'Бытовые услуги'};
serviceCatalogProfession=function(x){return String(x?.profession||x?.job||jobById(x?.professionId)?.name||x?.cat||'Без профессии').trim()};
if(db.serviceTaxonomyFixVersion!==1){let t=currentMasterTaxonomy(),owner=db.profile?.name||'';if(t.category||t.job){[...(db.services||[]),...(db.pendingServices||[])].filter(x=>!x.ownerName||x.ownerName===owner||x.ownerId===0).forEach(x=>{if(t.category){x.categoryId=t.category.id;x.categoryName=t.category.name}if(t.job){x.professionId=t.job.id;x.profession=t.job.name;x.cat=t.job.name}})}db.serviceTaxonomyFixVersion=1;save()}
saveItem=function(id){let n=$('#itemName').value.trim(),p=Number($('#itemPrice').value),key=s.role==='master'?'services':'goods';if(!n||!$('#itemPrice').value||p<0){toast('Укажите название и цену');return}let old=db[key].find(x=>x.id===id),taxonomy=s.role==='master'?currentMasterTaxonomy():{},x={...old,id:old?.id??Date.now(),name:n,price:p,pic:old?.pic||(key==='services'?4:12),cat:old?.cat||$('#itemCat')?.value.trim()||'Другое',custom:uploaded};if(s.role==='master'){x.categoryId=taxonomy.category?.id||old?.categoryId||'';x.categoryName=taxonomy.category?.name||old?.categoryName||'';x.professionId=taxonomy.job?.id||old?.professionId||'';x.profession=taxonomy.job?.name||old?.profession||'';x.cat=x.profession||x.cat}if(s.role==='master'&&!old){db.pendingServices.push({...x,status:'pending',ownerId:0,ownerName:db.profile?.name||'Пользователь',submittedAt:Date.now()});db.logs.unshift('Новая услуга отправлена на проверку: '+n+' · '+(x.categoryName||'Без категории')+' / '+(x.profession||'Без профессии'));save();closeModal();render(true);toast('Услуга отправлена администратору на проверку');return}if(old){db[key]=db[key].map(y=>y.id===id?x:y)}else db[key].push(x);save();closeModal();render(true);toast('Сохранено')};
const editItemBeforeMasterTaxonomy=editItem;
editItem=function(id){editItemBeforeMasterTaxonomy(id);if(s.role==='master'){let field=$('#itemCat')?.closest('.field'),t=currentMasterTaxonomy();if(field)field.innerHTML='<label>Каталог мастера</label><input id="itemCat" value="'+esc([t.category?.name,t.job?.name].filter(Boolean).join(' · '))+'" disabled><span class="mini muted">Категория и профессия берутся из вашего одобренного профиля</span>'}};

// Client-side records are rendered from the same orders collection as the master's requests.
/* Final business access rule: before approval the business screen has exactly two actions. */
function currentOwnerName(){
  let name=(db.profile?.name||'').trim();
  if(name)return name;
  let remembered=db.currentApplicantName||'';
  if(remembered)return remembered;
  return '';
}
hasApprovedMasterRole=function(){
  if(db.roleStatus?.master===false)return false;
  let name=currentOwnerName();
  return !!name&&(db.users||[]).some(u=>u.name===name&&u.role==='Мастер'&&u.verified===true&&u.active===true&&u.roleActive!==false);
};
hasApprovedSellerRole=function(){
  if(db.roleStatus?.seller===false)return false;
  let name=currentOwnerName();
  return !!name&&(db.users||[]).some(u=>(u.ownerName===name||u.name===name)&&u.role==='Продавец'&&u.verified===true&&u.active===true&&u.roleActive!==false);
};
const submitApplicationForOwnerTracking=submitApplication;
submitApplication=function(){
  let oldCount=(db.applications||[]).length;
  let out=submitApplicationForOwnerTracking();
  if((db.applications||[]).length>oldCount){
    db.currentApplicantName=db.applications[0].name;
    if(!db.profile.name)db.profile.name=db.currentApplicantName;
    save();
  }
  return out;
};
business=function(){
  let masterOk=hasApprovedMasterRole(),sellerOk=hasApprovedSellerRole();
  if(s.role==='master'&&masterOk)return businessBeforeAccessGate();
  if(s.role==='seller'&&sellerOk)return businessBeforeAccessGate();
  if(s.role==='client'&&masterOk){s.role='master';return businessBeforeAccessGate()}
  if(s.role==='client'&&sellerOk){s.role='seller';return businessBeforeAccessGate()}
  s.role='client';
  return header('Мой бизнес','')+'<div class="content">'+businessRegistrationLink()+'</div>';
};
const finalRenderBeforeSellerGate=render;
render=function(top=false){
  if(s.view==='seller-apply'){
    $('#app').innerHTML=sellerApplication();
    $('#nav').style.display='none';
    if(top)$('#app').scrollTop=0;
    return;
  }
  return finalRenderBeforeSellerGate(top);
};
const finalEditItemBeforeGate=editItem;
editItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Сначала дождитесь одобрения мастера');return}
  if(s.role==='seller'&&!hasApprovedSellerRole()){toast('Сначала дождитесь одобрения магазина');return}
  return finalEditItemBeforeGate(id);
};
const finalSaveItemBeforeGate=saveItem;
saveItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Сначала дождитесь одобрения мастера');return}
  if(s.role==='seller'&&!hasApprovedSellerRole()){toast('Сначала дождитесь одобрения магазина');return}
  return finalSaveItemBeforeGate(id);
};
render(true);
/* Show the master's pending services in their own profile with a clear moderation status. */
const renderBeforePendingProfileServices=render;
render=function(top=false){
  let result=renderBeforePendingProfileServices(top);
  if(s.nav==='profile'&&!s.public&&s.role==='master'&&s.tab==='catalog'){
    let owner=currentOwnerName()||db.profile?.name||'',pending=(db.pendingServices||[]).filter(x=>x.ownerId===0||!owner||x.ownerName===owner),grid=document.querySelector('.service-grid');
    if(grid&&pending.length&&!grid.querySelector('.pending-profile-service')){
      grid.insertAdjacentHTML('afterbegin',pending.map(x=>'<div class="service pending-profile-service">'+img(x.pic,'photo',x.custom)+'<div class="service-body"><div class="service-name">'+esc(x.name)+'</div><div class="service-price">'+money(x.price)+'</div><span class="mini orange">'+ic('clock','sm')+' На проверке у администратора</span></div></div>').join(''));
    }
  }
  return result;
};
render(true);
/* Master service catalog: choose an existing catalog entry or submit a custom direction for moderation. */
function masterCatalogChoicesForForm(item){
  let t=currentMasterTaxonomy(),values=[];
  [t.category?.name,t.job?.name,...(db.professions||[]).map(j=>j.name),...(db.services||[]).map(x=>x.catalogCategory||x.cat),...(db.pendingServices||[]).map(x=>x.catalogCategory||x.cat)].forEach(v=>{v=String(v||'').trim();if(v&&!values.some(x=>x.toLowerCase()===v.toLowerCase()))values.push(v)});
  return values;
}
function masterCatalogField(item){
  let choices=masterCatalogChoicesForForm(item),current=String(item?.catalogCategory||item?.cat||'').trim(),preset=choices.some(v=>v.toLowerCase()===current.toLowerCase());
  return '<div class="field"><label>Каталог мастера</label><select id="masterCatalogSelect">'+
    '<option value="">Выберите направление</option>'+choices.map(v=>opt(v,v,preset&&v.toLowerCase()===current.toLowerCase()?v:'')).join('')+
    opt('__custom','Ввести своё направление',preset?'':'__custom')+
    '</select><input id="masterCatalogCustom" value="'+esc(preset?'':current)+'" placeholder="Например, Электрика или Сантехника">'+
    '<span class="mini muted">Можно выбрать готовое направление или написать своё. Новое направление уйдёт администратору на проверку.</span></div>';
}
editItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Сначала дождитесь одобрения мастера');return}
  if(s.role==='seller'&&!hasApprovedSellerRole()){toast('Сначала дождитесь одобрения магазина');return}
  let list=s.role==='master'?db.services:db.goods,x=list.find(v=>v.id===id);
  uploaded=x?.custom||'';
  if(s.role!=='master')return finalEditItemBeforeGate(id);
  sheet('<h3>'+(x?'Редактирование услуги':'Добавить услугу')+'</h3>'+
    '<div class="field"><label class="upload">'+ic('image','lg')+'<div id="upload-label">'+(x?'Заменить фотографию':'Загрузить фотографию')+'</div><input type="file" accept="image/*" onchange="readPhoto(this)"></label></div>'+
    '<div class="field"><label>Название услуги</label><input id="itemName" value="'+esc(x?.name||'')+'" placeholder="Например, установка розетки"></div>'+
    '<div class="field"><label>Цена (ТМ)</label><input type="number" id="itemPrice" value="'+esc(x?.price||'')+'" placeholder="150"></div>'+
    masterCatalogField(x)+
    '<div class="field"><label>Описание</label><textarea id="itemDescription" rows="3" placeholder="Что входит в услугу">'+esc(x?.description||'')+'</textarea></div>'+
    button('Сохранить','saveItem('+id+')','btn wide')+(x?'<div style="height:8px"></div>'+button('Удалить','deleteItem('+id+')','btn danger wide'):''));
};
saveItem=function(id){
  if(s.role==='master'&&!hasApprovedMasterRole()){toast('Услугу можно добавить только после одобрения профиля мастера');return}
  if(s.role!=='master')return finalSaveItemBeforeGate(id);
  let n=$('#itemName')?.value.trim(),p=Number($('#itemPrice')?.value),select=$('#masterCatalogSelect')?.value||'',custom=$('#masterCatalogCustom')?.value.trim()||'',catalog=select==='__custom'||!select?custom:select;
  if(!n||!$('#itemPrice')?.value||p<0){toast('Укажите название и цену');return}
  if(!catalog){toast('Выберите направление каталога или напишите своё');return}
  let old=db.services.find(v=>v.id===id),t=currentMasterTaxonomy(),x={...old,id:old?.id??Date.now(),name:n,price:p,pic:old?.pic||4,cat:catalog,catalogCategory:catalog,description:$('#itemDescription')?.value.trim()||'',custom:uploaded,categoryId:t.category?.id||old?.categoryId||'',categoryName:t.category?.name||old?.categoryName||'',professionId:t.job?.id||old?.professionId||'',profession:t.job?.name||old?.profession||''};
  if(!old){
    db.pendingServices.push({...x,status:'pending',ownerId:0,ownerName:db.profile?.name||currentOwnerName()||'Пользователь',submittedAt:Date.now()});
    db.logs.unshift('Новая услуга отправлена на проверку: '+n+' · '+catalog);
    save();closeModal();render(true);toast('Услуга отправлена администратору на проверку');return;
  }
  db.services=db.services.map(v=>v.id===id?x:v);save();closeModal();render(true);toast('Услуга обновлена');
};
render(true);
/* Make pending moderation visible from the business cabinet too. */
const businessBeforePendingNotice=business;
business=function(){
  let html=businessBeforePendingNotice();
  if(s.role==='master'&&s.business==='records'&&typeof pendingServiceRows==='function'&&(db.pendingServices||[]).length){
    html=html.replace('<div class="content">','<div class="content">'+pendingServiceRows());
  }
  return html;
};
render(true);
/* Pending services belong to the "Мои услуги" grid, not a separate section. */
const pendingServiceRowsBeforeInlineCards=pendingServiceRows;
pendingServiceRows=function(){
  if(s.business==='catalog'&&s.role==='master')return '';
  return pendingServiceRowsBeforeInlineCards();
};
function pendingServiceCardsHtml(){
  let owner=currentOwnerName()||db.profile?.name||'',list=(db.pendingServices||[]).filter(x=>x.ownerId===0||!owner||x.ownerName===owner);
  return list.map(x=>'<div class="service pending-profile-service pending-business-service">'+img(x.pic,'photo',x.custom)+'<div class="service-body"><div class="service-name">'+esc(x.name)+'</div><div class="service-price">'+money(x.price)+'</div><span class="mini orange">'+ic('clock','sm')+' На проверке у администратора</span></div></div>').join('');
}
const renderBeforeBusinessPendingCards=render;
render=function(top=false){
  let result=renderBeforeBusinessPendingCards(top);
  if(s.nav==='business'&&s.role==='master'&&s.business==='catalog'){
    let grid=document.querySelector('.service-grid');
    if(grid&&!grid.querySelector('.pending-business-service')){
      let cards=pendingServiceCardsHtml();
      if(cards)grid.insertAdjacentHTML('afterbegin',cards);
    }
  }
  return result;
};
render(true);
/* Pending service cards are shown only inside the two "Мои услуги" screens. */
pendingServiceRows=function(){return ''};
render(true);
/* Individual client profile ID using the @handle format. */
const handleTranslit={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
function suggestHandle(name){
  let raw=String(name||'').toLowerCase().split('').map(ch=>handleTranslit[ch]??ch).join('').replace(/[^a-z0-9_]+/g,'').slice(0,22);
  return raw?'@'+raw:'';
}
function normalizeHandle(value,name){
  let raw=String(value||'').trim().replace(/^@+/,'').toLowerCase().split('').map(ch=>handleTranslit[ch]??ch).join('').replace(/[^a-z0-9_]+/g,'').slice(0,22);
  if(!raw)raw=suggestHandle(name).replace(/^@/,'');
  if(!raw)raw='user';
  let base=raw,candidate=raw,n=2,used=[db.profile?.handle,...(db.users||[]).map(u=>u.handle)].filter(Boolean).map(x=>String(x).replace(/^@/,'').toLowerCase());
  while(used.includes(candidate)&&String(db.profile?.handle||'').replace(/^@/,'').toLowerCase()!==candidate)candidate=base+(n++);
  return '@'+candidate;
}
if(db.profile?.name&&!db.profile.handle){db.profile.handle=suggestHandle(db.profile.name);save()}
editProfile=function(){
  uploaded=db.profile.avatar||'';
  let handle=db.profile.handle||suggestHandle(db.profile.name);
  sheet('<div class="profile-editor"><div class="row between"><div><h2>Редактировать профиль</h2><span class="small muted">Информация видна в вашем профиле</span></div></div>'+
    '<div class="profile-photo-edit"><label class="profile-photo-upload">'+(uploaded?'<img src="'+esc(uploaded)+'" alt="">':av(0,'big'))+'<span class="photo-edit-badge">'+ic('image','sm')+'</span><input type="file" accept="image/*" onchange="readProfilePhoto(this)"></label><span class="small muted">Нажмите, чтобы изменить фотографию</span></div>'+
    '<div class="field"><label>Имя и фамилия</label><input id="profileName" value="'+esc(db.profile.name)+'" placeholder="Например, Дмитрий К."></div>'+
    '<div class="field"><label>Уникальный ID</label><input id="profileHandle" value="'+esc(handle)+'" placeholder="@ваш_id"><span class="mini muted">По этому ID вас смогут найти в приложении</span></div>'+
    '<div class="field"><label>О себе</label><textarea id="profileDescription" rows="4" placeholder="Расскажите о себе, опыте и услугах">'+esc(db.profile.description)+'</textarea></div>'+
    '<div class="field"><label>Местоположение</label><div class="searchbox"><span>'+ic('pin','sm')+'</span><input id="profileLocation" value="'+esc(db.profile.location)+'" placeholder="Город или район"></div></div>'+
    '<div class="field"><label>Телефон для заказов</label><div class="searchbox"><b>+993</b><input id="profilePhone" value="'+esc(String(db.profile.phone).replace(/^\\+993\\s*/,''))+'" placeholder="XX XX XX XX"></div></div>'+
    '<div class="profile-editor-section"><b>Показывать профиль</b><span class="small muted">Ваш профиль виден клиентам в поиске</span><label class="switch-control"><input id="profileVisible" type="checkbox" '+(db.profile.visible!==false?'checked':'')+'><span></span></label></div>'+
    button('Сохранить изменения','saveProfile()','btn wide')+'<div style="height:8px"></div>'+button('Отмена','closeModal()','btn secondary wide')+'</div>');
};
saveProfile=function(){
  let name=$('#profileName').value.trim(),description=$('#profileDescription').value.trim(),location=$('#profileLocation').value.trim(),phone=$('#profilePhone').value.trim(),handle=normalizeHandle($('#profileHandle').value,name);
  if(!name||!description||!location||phone.replace(/\D/g,'').length!==8){toast('Заполните имя, описание, город и телефон');return}
  let oldName=db.profile.name;
  db.profile={...db.profile,name,handle,description,location,phone:'+993 '+phone.replace(/\D/g,'').replace(/(\d{2})(\d{2})(\d{2})(\d{2})/,'$1 $2 $3 $4'),avatar:uploaded,visible:$('#profileVisible').checked};
  if(db.currentApplicantName===oldName)db.currentApplicantName=name;
  db.users.filter(u=>u.name===oldName).forEach(u=>{u.name=name;u.handle=handle});
  save();closeModal();render(true);toast('Профиль обновлён');
};
const profileBeforeHandle=profile;
/* Approval handoff: connect the admin decision to the current master's business cabinet. */
currentOwnerName=function(){
  let approvedName=db.currentApplicantName||'';
  if(approvedName&&(db.applications||[]).some(a=>a.name===approvedName&&a.status==='Одобрено'))return approvedName;
  return String(db.profile?.name||'').trim();
};
hasApprovedMasterRole=function(){
  if(db.roleStatus?.master===false)return false;
  let name=currentOwnerName();
  return !!name&&((db.users||[]).some(u=>u.name===name&&u.role==='Мастер'&&u.verified===true&&u.active===true&&u.roleActive!==false)||
    (db.applications||[]).some(a=>a.name===name&&a.status==='Одобрено'));
};
const approveForFinalBusinessHandoff=approve;
/* Global people search: masters and registered clients can be found by name or @ID. */
db.peopleFollows=db.peopleFollows||[];
function peopleDirectory(){
  let list=[];
  (db.users||[]).filter(u=>u.active!==false).forEach((u,i)=>{
    let handle=u.handle||suggestHandle(u.name),key='user-'+i;
    if(!list.some(x=>x.handle===handle))list.push({key,name:u.name,handle,role:u.role||'Клиент',pic:u.pic||0,location:u.location||'Ашхабад',description:u.description||''});
  });
  if(db.profile?.name){
    let handle=db.profile.handle||suggestHandle(db.profile.name);
    if(!list.some(x=>x.handle===handle))list.unshift({key:'current-client',name:db.profile.name,handle,role:'Клиент',pic:0,location:db.profile.location||'Ашхабад',description:db.profile.description||''});
  }
  return list;
}
function openPeopleSearch(){s.view='people-search';s.peopleQ='';render(true)}
function peopleSearchQuery(v){updateInput(x=>{s.peopleQ=x;render()},v,'.searchbox input')}
function openPersonProfile(key){s.personKey=key;s.view='people-profile';render(true)}
function personByKey(key){return peopleDirectory().find(x=>x.key===key)||peopleDirectory().find(x=>x.handle===key)}
function peopleSearchScreen(){
  let q=String(s.peopleQ||'').trim().toLowerCase(),list=peopleDirectory().filter(p=>!q||p.name.toLowerCase().includes(q)||p.handle.toLowerCase().includes(q)||p.role.toLowerCase().includes(q));
  return header('Поиск людей',iconbutton('x',"s.view='';render(true)")+'<div class="people-search-title">Найти профиль</div>')+
    '<div class="content">'+searchbox('Имя или @ID',s.peopleQ||'','peopleSearchQuery')+
    '<div class="small muted" style="margin:12px 0">Мастера и зарегистрированные пользователи</div>'+
    (list.length?list.map(p=>'<div class="card people-result"><span class="avatar sm">'+img(p.pic,'avatar sm')+'</span><span class="col" style="text-align:left"><b>'+esc(p.name)+'</b><span class="small orange">'+esc(p.handle)+'</span><span class="mini muted">'+esc(p.role)+' · '+esc(p.location)+'</span></span><button class="profile-link" onclick="openPersonProfile('+JSON.stringify(p.key).replace(/"/g,'&quot;')+')">Открыть профиль</button></div>').join(''):'<div class="empty">'+ic('search','lg')+'<p>Профиль не найден</p><span>Попробуйте имя или @ID</span></div>')+'</div>';
}
function togglePersonFollow(handle){db.peopleFollows=db.peopleFollows.includes(handle)?db.peopleFollows.filter(x=>x!==handle):[...db.peopleFollows,handle];save();render()}
function sharePerson(handle){let text='Профиль в Контакте: '+handle;navigator.clipboard?.writeText(text).then(()=>toast('Профиль скопирован')).catch(()=>toast(text))}
function openPersonChat(handle,name){s.chat='person-'+handle;s.personChatName=name;s.view='chat';render(true)}
function peopleProfileScreen(){
  let p=personByKey(s.personKey);if(!p)return peopleSearchScreen();
  let followed=db.peopleFollows.includes(p.handle);
  return header(p.name,iconbutton('send','sharePerson('+JSON.stringify(p.handle).replace(/"/g,'&quot;')+')')+iconbutton('back',"s.view='people-search';render(true)") )+
    '<div class="content"><div class="card people-profile-head"><span class="avatar big">'+img(p.pic,'avatar big')+'</span><div class="col"><h2>'+esc(p.name)+'</h2><span class="profile-handle">'+esc(p.handle)+'</span><span class="small muted">'+esc(p.role)+' · '+esc(p.location)+'</span></div></div>'+
    (p.description?'<p style="line-height:1.55;margin:12px 0">'+esc(p.description)+'</p>':'')+
    '<div class="row people-profile-actions">'+button(followed?'Вы подписаны':'Подписаться','togglePersonFollow('+JSON.stringify(p.handle).replace(/"/g,'&quot;')+')',followed?'btn secondary wide':'btn wide')+button('Написать','openPersonChat('+JSON.stringify(p.handle).replace(/"/g,'&quot;')+','+JSON.stringify(p.name).replace(/"/g,'&quot;')+')','btn secondary wide')+'</div>'+
    '<div class="notice">Это зарегистрированный профиль в Контакте. Здесь можно подписаться, написать сообщение или поделиться профилем.</div></div>';
}
const chatBeforePeopleProfiles=chat;
chat=function(){
  let id=String(s.chat||'');
  if(!id.startsWith('person-'))return chatBeforePeopleProfiles();
  let handle=id.slice(7),name=s.personChatName||peopleDirectory().find(x=>x.handle===handle)?.name||handle,items=db.chats[id]||[];
  return header(name,iconbutton('send','sharePerson('+JSON.stringify(handle).replace(/"/g,'&quot;')+')'),"s.view='';render(true)")+
    '<div class="content" style="min-height:70%"><div class="mini muted" style="text-align:center;margin:10px">Личное сообщение</div>'+
    (!items.length?'<div class="bubble">Здравствуйте! 👋</div>':'')+items.map(t=>'<div class="bubble mine">'+esc(t)+'<div class="mini muted" style="text-align:right">Только что ✓✓</div></div>').join('')+'</div>'+
    '<div class="compose">'+iconbutton('paper','toast("Вложения будут доступны позже")')+'<input id="msg" placeholder="Сообщение…" onkeydown="if(event.key===\'Enter\')sendMessage()">'+button(ic('send'),'sendMessage()')+'</div>';
};
const peopleSearchScreenBeforeEmptyState=peopleSearchScreen;
peopleSearchScreen=function(){
  let q=String(s.peopleQ||'').trim().toLowerCase();
  if(!q)return header('Поиск людей',iconbutton('x',"s.view='';render(true)")+'<div class="people-search-title">Найти профиль</div>')+'<div class="content">'+searchbox('Имя или @ID',s.peopleQ||'','peopleSearchQuery')+'<div class="empty people-search-empty">'+ic('search','lg')+'<p>Введите имя или @ID</p><span>Например: @dmitry24</span></div></div>';
  return peopleSearchScreenBeforeEmptyState();
};
const renderBeforePeopleScreens=render;
/* Full profile actions and persistent personal chats from people search. */
function personProfileData(p){
  let user=(db.users||[]).find(u=>u.name===p.name),masterIndex=masters.findIndex(m=>m.name===p.name),role=user?.role||p.role||'Клиент';
  let services=(db.services||[]).filter(x=>x.ownerName===p.name||x.owner===p.name||x.authorName===p.name);
  if(!services.length&&masterIndex===0)services=(db.services||[]).filter(x=>x.status!=='pending');
  let goods=(db.goods||[]).filter(x=>x.sellerName===p.name||x.ownerName===p.name||String(x.sellerId||'')===String(user?.id||'__none__'));
  let posts=(db.posts||[]).filter(x=>masterIndex>=0?x.master===masterIndex:(x.ownerName===p.name||x.authorName===p.name));
  if(!posts.length&&masterIndex===0)posts=(db.posts||[]).filter(x=>x.kind==='master');
  let current=!!(db.profile?.name&&db.profile.name===p.name),followers=current?(db.followers||[]).length:Number(p.followers||0),following=current?((db.peopleFollows||[]).length+(db.follows||[]).length):Number(p.following||0);
  let orders=masterIndex>=0?(db.orders||[]).filter(x=>x.master===masterIndex).length:0;
  return {user,role,masterIndex,services,goods,posts,current,followers,following,orders};
}
function personProfileCard(x,handle){return '<button class="service person-profile-service" onclick="openPersonWorks('+JSON.stringify(handle).replace(/"/g,'&quot;')+','+x.id+')">'+img(x.pic,'photo',x.custom)+'<div class="service-body"><div class="service-name">'+esc(x.name)+'</div><div class="service-price">'+money(x.price)+'</div>'+(x.avg?'<div class="avg">Средняя цена<br>'+money(x.avg)+'</div>':'')+'</div></button>'}
function openPersonWorks(handle,id){let p=personByKey(handle),d=p&&personProfileData(p),posts=d?.posts?.filter(x=>x.service===id)||[];s.personWorks={handle,id,posts};s.view='person-works';render(true)}
function personWorksScreen(){let w=s.personWorks||{},p=personByKey(w.handle),posts=w.posts||[];if(!p)return peopleSearchScreen();return header('Работы',iconbutton('back',"s.view='people-profile';render(true)"))+'<div class="content"><div class="small muted" style="margin-bottom:10px">'+esc(p.name)+'</div>'+(posts.length?posts.map(postCard).join(''):'<div class="empty">'+ic('image','lg')+'<p>Выполненных работ пока нет</p></div>')+'</div>'}
peopleProfileScreen=function(){
  let p=personByKey(s.personKey);if(!p)return peopleSearchScreen();
  let d=personProfileData(p),followed=db.peopleFollows.includes(p.handle),tab=s.personTab||'posts',hk=JSON.stringify(p.handle).replace(/"/g,'&quot;'),nm=JSON.stringify(p.name).replace(/"/g,'&quot;');
  let stats=(d.orders||d.followers||d.following)?'<div class="stats people-stats">'+(d.orders?'<button onclick="toast(\'Заказы пользователя\')"><strong>'+d.orders+'</strong><span>Заказы</span></button>':'')+(d.followers?'<button onclick="openPersonConnections('+hk+',\'followers\')"><strong>'+d.followers+'</strong><span>Подписчики</span></button>':'')+(d.following?'<button onclick="openPersonConnections('+hk+',\'following\')"><strong>'+d.following+'</strong><span>Подписки</span></button>':'')+'</div>':'';
  let role=d.role==='Мастер'?'Мастер':d.role==='Продавец'?'Продавец':'Клиент',items=role==='Мастер'?d.services:d.goods;
  let body=tab==='posts'?(d.posts.length?'<div class="gallery">'+d.posts.map(x=>'<button onclick="openPost('+x.id+')">'+img(x.pic,'photo',x.custom).replace('</span>','<span class="stat-overlay">♡ '+(x.likes||0)+'　'+ic('chat','sm')+' '+(x.comments||[]).length+'</span></span>')+'</button>').join('')+'</div>':'<div class="empty">'+ic('grid','lg')+'<p>Публикаций пока нет</p></div>'):'<div class="person-profile-grid">'+(items.length?items.map(x=>personProfileCard(x,p.handle)).join(''):'<div class="empty">'+ic(role==='Мастер'?'brief':'bag','lg')+'<p>'+(role==='Мастер'?'Услуги пока не добавлены':'Товары пока не добавлены')+'</p></div>')+'</div>';
  return header('Профиль',iconbutton('send','sharePerson('+hk+')')+iconbutton('back',"s.view='people-search';render(true)"))+'<div class="content"><div class="card people-profile-head"><span class="avatar big">'+img(p.pic,'avatar big')+'</span><div class="col"><h2>'+esc(p.name)+'</h2><span class="profile-handle">'+esc(p.handle)+'</span><span class="small muted">'+esc(role)+' · '+esc(p.location)+'</span>'+(d.user?.verified?'<span class="mini green">'+ic('verified','sm')+' Профиль проверен</span>':'')+'</div></div>'+(p.description?'<p style="line-height:1.55;margin:12px 0">'+esc(p.description)+'</p>':'')+stats+'<div class="row people-profile-actions">'+button(followed?'Отписаться':'Подписаться','togglePersonFollow('+hk+')',followed?'btn secondary wide':'btn wide')+button('Написать','openPersonChat('+hk+','+nm+')','btn secondary wide')+'</div><div class="tabs"><button class="'+(tab==='posts'?'on':'')+'" onclick="s.personTab=\'posts\';render()">'+ic('grid','sm')+'Публикации</button><button class="'+(tab==='catalog'?'on':'')+'" onclick="s.personTab=\'catalog\';render()">'+ic(role==='Мастер'?'brief':'bag','sm')+(role==='Мастер'?'Услуги':'Товары')+'</button></div>'+body+'</div>';
};
function openPersonConnections(handle,kind){let p=personByKey(handle),title=kind==='followers'?'Подписчики':'Подписки';sheet('<h2>'+title+'</h2><p class="small muted" style="margin:5px 0 12px">'+esc(p?.name||'Профиль')+'</p><div class="empty">'+ic('users','lg')+'<p>Список пока пуст</p></div>'+button('Закрыть','closeModal()','btn secondary wide'))}
togglePersonFollow=function(handle){
  let on=db.peopleFollows.includes(handle);
  db.peopleFollows=on?db.peopleFollows.filter(x=>x!==handle):[...db.peopleFollows,handle];
  save();render();toast(on?'Вы отписались':'Вы подписались');
};
function personalPeopleChatRows(){
  return Object.keys(db.chats||{}).filter(id=>id.startsWith('person-')).map(id=>{
  let handle=id.slice(7),p=peopleDirectory().find(x=>x.handle===handle),last=(db.chats[id]||[]).at(-1)||'Личное сообщение';
    return p?'<button class="chatitem" onclick="openPersonChat('+JSON.stringify(p.handle).replace(/"/g,'&quot;')+','+JSON.stringify(p.name).replace(/"/g,'&quot;')+')">'+av(p.pic)+'<div class="col"><b>'+esc(p.name)+'</b><span class="preview">'+esc(last)+'</span></div>'+ic('right','sm')+'</button>':'';
  }).join('');
}
messages=function(){
  let t=s.chatTab||'personal',people=personalPeopleChatRows(),body=t==='personal'?(people||'<div class="empty">'+ic('chat','lg')+'<p>Личных сообщений пока нет</p><span>Откройте профиль пользователя и нажмите «Написать».</span></div>'):t==='records'?'<div class="empty">'+ic('calendar','lg')+'<p>Здесь появятся ваши записи</p></div>':'<div class="empty">'+ic('brief','lg')+'<p>Рабочих сообщений пока нет</p></div>';
  return header('Сообщения',iconbutton('support',"openChat('support')"))+'<div class="content" style="padding-bottom:0">'+seg([['personal','Личные'],['work','Рабочие'],['records','Мои записи']],t,'setChatTab')+searchbox('Поиск сообщений',s.chatQ||'','chatQuery',true)+'</div><div class="chatlist">'+body+'</div>';
};

render=function(top=false){
  if(s.view==='people-search'){
    $('#app').innerHTML=peopleSearchScreen();$('#nav').style.display='none';if(top)$('#app').scrollTop=0;return;
  }
  if(s.view==='people-profile'){
    $('#app').innerHTML=peopleProfileScreen();$('#nav').style.display='none';if(top)$('#app').scrollTop=0;return;
  }
  if(s.view==='person-works'){
    $('#app').innerHTML=personWorksScreen();$('#nav').style.display='none';if(top)$('#app').scrollTop=0;return;
  }
  let result=renderBeforePeopleScreens(top);
  document.querySelectorAll('header').forEach(h=>{
    if(!h.querySelector('.global-people-search')){
      let b=document.createElement('button');b.className='icbtn global-people-search';b.title='Поиск людей';b.innerHTML=ic('search');b.onclick=()=>openPeopleSearch();h.appendChild(b);
    }
  });
  return result;
};
render(true);
approve=function(i){
  let a=db.applications[i],out=approveForFinalBusinessHandoff(i);
  if(a?.status==='Одобрено'){
    db.currentApplicantName=a.name;
    db.roleStatus.master=true;
    let profileName=String(db.profile?.name||'').trim(),hasCurrentUser=(db.users||[]).some(u=>u.name===profileName&&u.role==='Мастер'&&u.verified&&u.active);
    if(!profileName||!hasCurrentUser)db.profile.name=a.name;
    s.role='master';s.nav='business';s.view='';s.public=false;s.business='catalog';s.tab='catalog';
    save();render(true);
  }
  return out;
};

profile=function(pub){
  let html=profileBeforeHandle(pub),source=pub?(masters[s.master]||{}):(db.profile||{}),name=String(source.name||'').trim(),handle=source.handle||source.username||(!pub?suggestHandle(name):'');
  if(!pub&&!name){
    html=html.replaceAll('Ваш профиль','Гость');
  }else if(handle){
    let marker='<b style="font-size:17px">'+esc(name)+'</b>';
    if(html.includes(marker))html=html.replace(marker,marker+'<span class="profile-handle">'+esc(handle)+'</span>');
  }
  return html;
};
render(true);
db.darkMode=!!db.darkMode;
function applyTheme(){document.documentElement.classList.toggle('dark',!!db.darkMode)}
function toggleDarkMode(){db.darkMode=!db.darkMode;save();applyTheme();render(true);toast(db.darkMode?'Тёмная тема включена':'Светлая тема включена')}
settings=function(){let on=!!db.darkMode;return header('Настройки приложения','',"s.view='';render(true)")+'<div class="content"><div class="field"><label>Язык</label><select onchange="toast(\'Настройка сохранена\')"><option>Русский</option><option>Türkmençe</option><option>English</option></select></div><button class="menu-item theme-setting" onclick="toggleDarkMode()"><span class="theme-icon">'+ic('settings')+'</span><span class="col spacer"><b>Тёмная тема</b><span class="small muted">Комфортное оформление приложения</span></span><span class="theme-switch '+(on?'on':'')+'">'+(on?'Включена':'Выключена')+'</span></button><div class="menu-item"><span class="spacer">Уведомления</span><input type="checkbox" checked style="width:auto"></div><div class="menu-item"><span class="spacer">Город</span><span class="muted">Ашхабад</span></div></div>'}
const homeBeforeMapRemoval=home;
home=function(){return homeBeforeMapRemoval().replace(/<button class="row orange"[^>]*>[\s\S]*?<\/button>/,'')};
const resultsBeforeMapRemoval=results;
results=function(){return resultsBeforeMapRemoval().replace(/<button[^>]*onclick="s\.screen='map';render\(true\)"[^>]*>[\s\S]*?<\/button>/g,'')};
const renderBeforeDarkTheme=render;
render=function(top=false){if(s.screen==='map')s.screen='home';applyTheme();return renderBeforeDarkTheme(top)};
applyTheme();
db.adminTeam=db.adminTeam||[];
const adminAccessLevels=[
  {id:'full',name:'Старший администратор',description:'Полный доступ ко всем разделам',permissions:['Пользователи','Заявки','Каталог','Модерация','Жалобы','Публикации']},
  {id:'moderator',name:'Модератор',description:'Проверка заявок, услуг, товаров и публикаций',permissions:['Заявки','Модерация','Публикации']},
  {id:'manager',name:'Менеджер пользователей',description:'Пользователи, обращения и поддержка',permissions:['Пользователи','Жалобы','Поддержка']},
  {id:'viewer',name:'Наблюдатель',description:'Только просмотр панели',permissions:['Просмотр']}
];
function adminLevel(id){return adminAccessLevels.find(x=>x.id===id)||adminAccessLevels[3]}
function adminTeamView(){let rows=db.adminTeam.map((a,i)=>{let l=adminLevel(a.level);return '<div class="card admin-team-row"><div class="row"><span class="avatar sm">'+ic('shield','sm')+'</span><div class="col spacer"><b>'+esc(a.name)+'</b><span class="small muted">'+esc(a.contact||'Без контакта')+'</span><span class="mini '+(a.active===false?'muted':'green')+'">'+(a.active===false?'Отключён':'Активен')+' · '+esc(l.name)+'</span></div></div><p class="small muted admin-team-desc">'+esc(l.description)+'</p><div class="admin-permissions">'+l.permissions.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div class="row" style="margin-top:10px">'+button('Изменить','editAdminMember('+i+')','btn secondary wide')+button(a.active===false?'Включить':'Отключить','toggleAdminMember('+i+')','btn outline wide')+'</div></div>'}).join('');return adminListView('Команда администраторов','<div class="notice">Добавляйте сотрудников и назначайте каждому свой уровень доступа к панели.</div>'+button('Добавить администратора','addAdminMember()','btn wide')+'<div class="section-title">Уровни доступа</div><div class="admin-level-list">'+adminAccessLevels.map(l=>'<div class="card"><b>'+esc(l.name)+'</b><span class="small muted">'+esc(l.description)+'</span><div class="admin-permissions">'+l.permissions.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div></div>').join('')+'</div><div class="section-title">Ваша команда</div>'+(rows||'<div class="empty">Администраторов пока нет</div>'))}
function addAdminMember(){sheet('<h3>Добавить администратора</h3><div class="notice">Новый сотрудник получит доступ к панели после добавления.</div><div class="field"><label>Имя и фамилия</label><input id="teamAdminName" placeholder="Например, Анна М."></div><div class="field"><label>Телефон или @ID</label><input id="teamAdminContact" placeholder="+993… или @username"></div><div class="field"><label>Уровень доступа</label><select id="teamAdminLevel">'+adminAccessLevels.map(l=>'<option value="'+l.id+'">'+esc(l.name)+'</option>').join('')+'</select></div>'+button('Добавить в команду','saveAdminMember()','btn wide'))}
function saveAdminMember(){let name=$('#teamAdminName')?.value.trim(),contact=$('#teamAdminContact')?.value.trim(),level=$('#teamAdminLevel')?.value||'viewer';if(!name||!contact){toast('Укажите имя и контакт');return}db.adminTeam.push({id:Date.now(),name,contact,level,active:true});db.logs.unshift('Добавлен администратор '+name+' · '+adminLevel(level).name);save();closeModal();render(true);toast('Администратор добавлен в команду')}
function editAdminMember(i){let a=db.adminTeam[i];if(!a)return;sheet('<h3>Настроить доступ</h3><div class="field"><label>Имя и фамилия</label><input id="teamAdminName" value="'+esc(a.name)+'"></div><div class="field"><label>Телефон или @ID</label><input id="teamAdminContact" value="'+esc(a.contact||'')+'"></div><div class="field"><label>Уровень доступа</label><select id="teamAdminLevel">'+adminAccessLevels.map(l=>'<option value="'+l.id+'" '+(a.level===l.id?'selected':'')+'>'+esc(l.name)+'</option>').join('')+'</select></div>'+button('Сохранить','saveAdminMemberEdit('+i+')','btn wide')+'<div style="height:8px"></div>'+button('Удалить из команды','removeAdminMember('+i+')','btn danger wide'))}
function saveAdminMemberEdit(i){let a=db.adminTeam[i];if(!a)return;let name=$('#teamAdminName')?.value.trim(),contact=$('#teamAdminContact')?.value.trim();if(!name||!contact){toast('Укажите имя и контакт');return}a.name=name;a.contact=contact;a.level=$('#teamAdminLevel')?.value||a.level;db.logs.unshift('Изменён доступ администратора '+name);save();closeModal();render(true);toast('Доступ обновлён')}
function toggleAdminMember(i){let a=db.adminTeam[i];if(!a)return;a.active=a.active===false;db.logs.unshift((a.active?'Включён ':'Отключён ')+a.name);save();render(true);toast(a.active?'Доступ включён':'Доступ отключён')}
function removeAdminMember(i){let a=db.adminTeam[i];if(!a)return;if(!confirm('Удалить администратора из команды?'))return;db.logs.unshift('Удалён администратор '+a.name);db.adminTeam.splice(i,1);save();closeModal();render(true);toast('Администратор удалён из команды')}
const adminDashboardBeforeTeam=adminDashboard;
adminDashboard=function(){let html=adminDashboardBeforeTeam(),card=adminCard('Команда администраторов',db.adminTeam.length,'users','Команда администраторов');return html.replace('</div><button class="menu-item admin-history-link"',card+'</div><button class="menu-item admin-history-link"')};
const adminBeforeTeam=admin;
admin=function(){if(s.adminTab==='Команда администраторов')return adminTeamView();return adminBeforeTeam()};
const adminWithVisibleTeamLink=admin;
admin=function(){if(s.adminTab==='Команда администраторов')return adminTeamView();let html=adminWithVisibleTeamLink();if((s.adminTab||'home')==='home'){let link='<button class="menu-item admin-team-link" onclick="adminTab(\'Команда администраторов\')">'+ic('users')+'<span class="spacer">Команда администраторов</span><span class="mini muted">'+db.adminTeam.length+' участников</span>'+ic('right','sm')+'</button>',at=html.lastIndexOf('</div>');if(at>=0)html=html.slice(0,at)+link+html.slice(at)}return html};
db.personReviews=db.personReviews||[];
function personReviewsFor(handle){return db.personReviews.filter(x=>x.targetHandle===handle)}
function openPersonReview(handle,name){sheet('<h3>Отзыв о человеке</h3><p class="small muted" style="margin:6px 0 12px">Ваш отзыв будет отображаться в профиле '+esc(name)+'</p><div class="field"><label>Оценка человека</label><select id="personReviewRating"><option value="5">★★★★★ — Отлично</option><option value="4">★★★★☆ — Хорошо</option><option value="3">★★★☆☆ — Нормально</option><option value="2">★★☆☆☆ — Плохо</option><option value="1">★☆☆☆☆ — Очень плохо</option></select></div><div class="field"><label>Ваш отзыв</label><textarea id="personReviewText" rows="4" placeholder="Расскажите о сотрудничестве и общении"></textarea></div>'+button('Опубликовать отзыв','savePersonReview('+JSON.stringify(handle).replace(/"/g,'&quot;')+','+JSON.stringify(name).replace(/"/g,'&quot;')+')','btn wide'))}
function savePersonReview(handle,name){let text=$('#personReviewText')?.value.trim(),rating=Number($('#personReviewRating')?.value||5),author=String(db.profile?.name||'Гость');if(!text){toast('Напишите отзыв');return}let old=db.personReviews.find(x=>x.targetHandle===handle&&x.author===author);let item={id:old?.id||Date.now(),targetHandle:handle,targetName:name,author,rating,text,createdAt:Date.now()};if(old)Object.assign(old,item);else db.personReviews.unshift(item);db.logs.unshift('Добавлен отзыв о человеке '+name);save();closeModal();render(true);toast('Отзыв опубликован')}
function personReviewsBlock(handle){let list=personReviewsFor(handle),avg=list.length?(list.reduce((n,x)=>n+Number(x.rating||0),0)/list.length).toFixed(1):'';return '<div class="section-title">Отзывы о человеке'+(avg?' · <span class="orange">★ '+avg+'</span>':'')+'</div>'+(list.length?list.map(x=>'<div class="card person-review-card"><div class="row between"><b>'+esc(x.author||'Пользователь')+'</b><span class="orange">'+('★'.repeat(Number(x.rating||0)))+'</span></div><p style="margin:8px 0;line-height:1.45">'+esc(x.text)+'</p><span class="mini muted">'+new Date(x.createdAt||Date.now()).toLocaleDateString('ru-RU')+'</span></div>').join(''):'<div class="card small muted">Пока нет отзывов о человеке</div>')}
const peopleProfileScreenBeforePersonReview=peopleProfileScreen;
peopleProfileScreen=function(){let html=peopleProfileScreenBeforePersonReview(),p=personByKey(s.personKey);if(!p)return html;let hk=JSON.stringify(p.handle).replace(/"/g,'&quot;'),nm=JSON.stringify(p.name).replace(/"/g,'&quot;'),reviewButton=button('Оставить отзыв','openPersonReview('+hk+','+nm+')','btn outline wide'),block=personReviewsBlock(p.handle);return html.replace('</div><div class="tabs">','</div><div class="row people-profile-actions">'+reviewButton+'</div>'+block+'<div class="tabs">')};
const profileBeforePersonReview=profile;
profile=function(pub){let html=profileBeforePersonReview(pub);if(!pub)return html;let m=masters[s.master]||{},handle=m.handle||suggestHandle(m.name||'Мастер'),hk=JSON.stringify(handle).replace(/"/g,'&quot;'),nm=JSON.stringify(m.name||'Мастер').replace(/"/g,'&quot;');return html.replace('</div><div class="tabs">','</div><div class="row people-profile-actions">'+button('Оставить отзыв','openPersonReview('+hk+','+nm+')','btn outline wide')+'</div>'+personReviewsBlock(handle)+'<div class="tabs">')};
function personReviewAverage(handle){let list=personReviewsFor(handle);return list.length?(list.reduce((n,x)=>n+Number(x.rating||0),0)/list.length).toFixed(1).replace('.',','):''}
const peopleProfileWithReviews=peopleProfileScreen;
peopleProfileScreen=function(){let html=peopleProfileWithReviews(),p=personByKey(s.personKey);if(!p)return html;let avg=personReviewAverage(p.handle);if(!avg)return html;return html.replace('<h2>'+esc(p.name)+'</h2>','<h2>'+esc(p.name)+' <span class="inline-person-rating">'+avg+' ★</span></h2>')};
const profileWithReviews=profile;
profile=function(pub){let html=profileWithReviews(pub);if(!pub)return html;let m=masters[s.master]||{},avg=personReviewAverage(m.handle||suggestHandle(m.name||'Мастер'));if(!avg)return html;return html.replace('<b style="font-size:17px">'+esc(m.name||'Мастер')+'</b>','<b style="font-size:17px">'+esc(m.name||'Мастер')+' <span class="inline-person-rating">'+avg+' ★</span></b>')};
// Registration, login, recovery and logout are implemented in supabase-ui.js.
// The former demo authentication (including the fixed code) has been removed.
function normalizeUserModeration(u){let m=u.moderation;if(m?.status==='frozen'&&m.until&&m.until<=Date.now()){u.moderation={status:'active'};u.active=true}return u.moderation?.status||(!u.active?'blocked':'active')}
function moderationLabel(u){let status=normalizeUserModeration(u),m=u.moderation||{};if(status==='warning')return 'Предупреждение';if(status==='frozen')return 'Заморожен до '+new Date(m.until).toLocaleDateString('ru-RU');if(status==='blocked')return 'Заблокирован';return 'Активен'}
function moderationClass(u){let status=normalizeUserModeration(u);return status==='active'?'green':status==='warning'?'orange':'muted'}
adminUsersView=function(){return adminListView('Пользователи',searchbox('Поиск пользователя',s.adminQ||'','adminUserSearch')+(db.users.filter(u=>!s.adminQ||String(u.name||'').toLowerCase().includes(String(s.adminQ).toLowerCase())).map((u,i)=>'<div class="card"><div class="row between"><b>'+esc(u.name)+'</b><span class="mini '+moderationClass(u)+'">'+moderationLabel(u)+'</span></div><p class="small muted" style="margin:7px 0">'+esc(u.role||'Клиент')+' '+(u.verified?'· Проверен':'· Не проверен')+'</p>'+(u.moderation?.reason?'<p class="mini muted">Причина: '+esc(u.moderation.reason)+'</p>':'')+button('Управлять профилем','adminUser('+i+')','btn secondary wide')+'</div>').join('')||'<div class="empty">Пользователь не найден</div>'))}
adminUser=function(i){let u=db.users[i],cats=db.categories,jobs=db.professions.filter(j=>j.categoryId===u.categoryId),status=moderationLabel(u);sheet('<h3>Управление профилем</h3><div class="card moderation-current"><div class="row between"><b>Статус пользователя</b><span class="mini '+moderationClass(u)+'">'+status+'</span></div>'+(u.moderation?.reason?'<p class="small muted" style="margin-top:7px">Причина: '+esc(u.moderation.reason)+'</p>':'')+'</div><div class="field"><label>Имя</label><input id="adminName" value="'+esc(u.name)+'"></div><div class="field"><label>Роль</label><select id="adminRole">'+['Мастер','Продавец','Клиент'].map(x=>'<option '+(u.role===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div><div class="field"><label>Категория мастера</label><select id="adminCategory"><option value="">Не назначена</option>'+cats.map(c=>'<option value="'+c.id+'" '+(u.categoryId===c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></div><div class="field"><label>Профессия</label><select id="adminProfession"><option value="">Не назначена</option>'+jobs.map(j=>'<option value="'+j.id+'" '+(u.jobId===j.id?'selected':'')+'>'+esc(j.name)+'</option>').join('')+'</select></div><label class="row"><input id="adminVerified" type="checkbox" style="width:auto" '+(u.verified?'checked':'')+'> Верифицирован</label><div class="moderation-actions"><div class="section-title">Модерация</div><div class="field"><label>Причина нарушения</label><input id="adminModerationReason" value="'+esc(u.moderation?.reason||'')+'" placeholder="Например, жалобы клиентов"></div><div class="row"><button class="btn outline wide" onclick="warnAdminUser('+i+')">Предупреждение</button><button class="btn danger wide" onclick="blockAdminUser('+i+')">Блокировка</button></div><div class="field"><label>Срок временной заморозки</label><select id="adminBanDuration"><option value="1">1 день</option><option value="7" selected>7 дней</option><option value="30">30 дней</option></select></div>'+button('Заморозить временно','freezeAdminUser('+i+')','btn secondary wide')+(normalizeUserModeration(u)!=='active'?'<div style="height:8px"></div>'+button('Снять ограничения','unrestrictAdminUser('+i+')','btn outline wide'):'')+'</div><div style="height:12px"></div>'+button('Сохранить профиль','saveAdminUser('+i+')','btn wide')+'</div>')}
function moderationReason(){return $('#adminModerationReason')?.value.trim()||'Нарушение правил платформы'}
function warnAdminUser(i){let u=db.users[i];if(!u)return;u.moderation={status:'warning',reason:moderationReason(),updatedAt:Date.now()};db.logs.unshift('Предупреждение пользователю '+u.name+': '+u.moderation.reason);save();closeModal();render(true);toast('Предупреждение выдано')}
function freezeAdminUser(i){let u=db.users[i],days=Number($('#adminBanDuration')?.value||7);if(!u)return;u.moderation={status:'frozen',reason:moderationReason(),until:Date.now()+days*86400000,updatedAt:Date.now()};u.active=false;db.logs.unshift('Заморожен пользователь '+u.name+' на '+days+' дн.');save();closeModal();render(true);toast('Пользователь временно заморожен')}
function blockAdminUser(i){let u=db.users[i];if(!u)return;u.moderation={status:'blocked',reason:moderationReason(),updatedAt:Date.now()};u.active=false;db.logs.unshift('Заблокирован пользователь '+u.name+': '+u.moderation.reason);save();closeModal();render(true);toast('Пользователь заблокирован')}
function unrestrictAdminUser(i){let u=db.users[i];if(!u)return;u.moderation={status:'active'};u.active=true;db.logs.unshift('Сняты ограничения с '+u.name);save();closeModal();render(true);toast('Ограничения сняты')}
adminBlock=function(i){let u=db.users[i];if(!u)return;return normalizeUserModeration(u)==='active'?blockAdminUser(i):unrestrictAdminUser(i)};
function messagesWithPeople(){
  let t=s.chatTab||'personal',people=personalPeopleChatRows(),records=(db.orders||[]).filter(o=>o.mine);
  let body=t==='personal'?(people||'<div class="empty">'+ic('chat','lg')+'<p>Личных сообщений пока нет</p><span>Откройте профиль пользователя и нажмите «Написать».</span></div>'):
    t==='records'?(records.length?records.map(o=>{let m=masters[o.master]||{name:'Мастер',pic:0},status=o.status===0?'Ожидает подтверждения':o.status>=3?'Заказ завершён':'Запись подтверждена';return '<div class="chat-row"><button class="chatitem" onclick="openChat(\"master'+o.master+'\")">'+av(m.pic)+'<div class="col"><b>'+esc(m.name)+'</b><span class="preview">'+esc(o.items?.map(x=>x.name).join(', ')||'Запись к мастеру')+' · '+status+'</span></div><span class="mini muted">'+esc(o.date||'')+'</span>'+ic('right','sm')+'</button></div>'}).join(''):'<div class="empty">'+ic('calendar','lg')+'<p>Здесь появятся ваши записи</p></div>'):
    '<div class="empty">'+ic('brief','lg')+'<p>Рабочих сообщений пока нет</p></div>';
  return header('Сообщения',iconbutton('support',"openChat('support')"))+'<div class="content" style="padding-bottom:0">'+seg([['personal','Личные'],['work','Рабочие'],['records','Мои записи']],t,'setChatTab')+searchbox('Поиск сообщений',s.chatQ||'','chatQuery',true)+'</div><div class="chatlist">'+body+'</div>';
}
// Avoid replacing the authentication guard after startup.
messages=function(){let t=s.chatTab,records=(db.orders||[]).filter(o=>o.mine),body=t==='records'?(records.length?records.map(o=>{let m=masters[o.master]||{name:'Мастер',pic:0},status=o.status===0?'Ожидает подтверждения':o.status>=3?'Заказ завершён':'Запись подтверждена';return '<div class="chat-row"><button class="chatitem" onclick="openChat(&quot;master'+o.master+'&quot;)">'+av(m.pic)+'<div class="col"><b>'+esc(m.name)+'</b><span class="preview">'+esc(o.items?.map(x=>x.name).join(', ')||'Запись к мастеру')+' · '+status+'</span></div><span class="mini muted">'+esc(o.date||'')+'</span>'+ic('right','sm')+'</button><button class="chat-delete" aria-label="Удалить запись" onclick="event.stopPropagation();deleteOrder('+o.id+')">'+ic('trash','sm')+'</button></div>'}).join(''):'<div class="empty">'+ic('calendar','lg')+'<p>Здесь появятся ваши записи</p><span>После записи к мастеру заказ будет отображаться в этом разделе.</span></div>'):'<div class="empty">'+ic('chat','lg')+'<p>Сообщений пока нет</p><span>Здесь появятся личные и рабочие чаты после первых действий.</span></div>';return header('Сообщения',iconbutton('support',"openChat('support')"))+'<div class="content" style="padding-bottom:0">'+seg([['personal','Личные'],['work','Рабочие'],['records','Мои записи']],t,'setChatTab')+searchbox('Поиск сообщений',s.chatQ||'','chatQuery',true)+'</div><div class="chatlist">'+body+'</div>'};

// Keep the original delayed personal-chat implementation, before Auth wraps it.
messages=messagesWithPeople;
