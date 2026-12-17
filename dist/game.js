import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const ui={clock:document.querySelector('#clock'),money:document.querySelector('#money'),action:document.querySelector('#actionbar'),hint:document.querySelector('#hint'),backdrop:document.querySelector('#backdrop'),modal:document.querySelector('#modal'),title:document.querySelector('#modalTitle'),eyebrow:document.querySelector('#modalEyebrow'),content:document.querySelector('#modalContent')};
const state={inside:false,money:250,energy:82,hunger:72,mood:88,hour:8,minute:15,weather:'sun',bill:148,foods:0,wardrobe:'Pastel baju'};
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9d8d1');scene.fog=new THREE.Fog('#a9d8d1',35,88);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,200);const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight('#fffaf0','#728b73',2.2));const sun=new THREE.DirectionalLight('#fff4d6',3.2);sun.position.set(-25,35,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.05)=>new THREE.MeshStandardMaterial({color:c,roughness:r});const add=(geo,m,parent=scene)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
const box=(x,y,z,w,h,d,c,parent=scene)=>{const o=add(new THREE.BoxGeometry(w,h,d),mat(c),parent);o.position.set(x,y+h/2,z);return o};
const cyl=(x,y,z,r,h,c,parent=scene)=>{const o=add(new THREE.CylinderGeometry(r,r,h,12),mat(c),parent);o.position.set(x,y+h/2,z);return o};

const town=new THREE.Group();scene.add(town);const ground=add(new THREE.PlaneGeometry(110,110),mat('#75b98a'),town);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
// Roads and pavement
box(0,.02,0,110,.04,12,'#809090',town);box(0,.02,0,12,.04,110,'#809090',town);box(-18,.03,0,4,.05,110,'#e9dcb9',town);box(18,.03,0,4,.05,110,'#e9dcb9',town);

function house(x,z,color='#efaa91',roof='#6c5a54',door=true){const g=new THREE.Group();g.position.set(x,0,z);town.add(g);box(0,0,0,12,7,10,color,g);const roofM=mat(roof);const r=add(new THREE.ConeGeometry(8.5,4,4),roofM,g);r.position.set(0,8,0);r.rotation.y=Math.PI/4;r.scale.z=.75;if(door){box(-2,0,5.05,2.8,4.6,.2,'#6d9b8c',g);box(2.8,.1,5.1,3,1.4,.2,'#a4c8bb',g)}return g}
house(-30,-25,'#f1b59d','#7a5b52');house(-30,25,'#ddd09a','#71816e');house(31,-24,'#a9cec1','#6f6a62');house(31,24,'#e7a79a','#7c6961');

function building(x,z,w,d,color,label,sign){const g=new THREE.Group();g.position.set(x,0,z);town.add(g);box(0,0,0,w,7,d,color,g);box(-w*.22,0,d/2+.05,2.5,4,.15,'#6c9b9b',g);box(w*.22,0,d/2+.05,2.5,4,.15,'#6c9b9b',g);box(0,5,d/2+.08,w*.75,.8,.15,'#fff1c8',g);const b=box(0,5.35,d/2+.12,w*.48,.25,.12,'#d86d60',g);b.name=label;return g}
building(-38,1,13,10,'#e8c98f','Kedai Ria','grocer');building(38,1,12,10,'#91bdad','Mamak Cafe','cafe');building(38,-38,12,9,'#a4bda2','Klinik','clinic');building(-38,-38,12,9,'#cfb3a7','Laundry','laundry');
// Bank and park structures
building(0,-39,12,9,'#c8d6bd','Bank','bank');box(0,.1,39,18,.3,14,'#c7a96a',town);for(let i=0;i<5;i++){const x=-15+i*7;cyl(x,.1,39,.8,2.8,'#4f8c66',town);const crown=add(new THREE.IcosahedronGeometry(2.2,1),mat('#70ad72'),town);crown.position.set(x,3.4,39)}
// Kampung details
for(let i=-45;i<=45;i+=9){if(Math.abs(i)>5){cyl(i,.1,7,.18,2.2,'#98795c',town);cyl(i,.1,-15,.18,2.2,'#98795c',town)}}

function vehicle(x,z,c){const g=new THREE.Group();g.position.set(x,.1,z);town.add(g);box(0,.8,-.5,4,1.5,2,c,g);box(-.7,2,0,2.5,1.4,1.8,c,g);for(const sx of [-1.3,1.3])for(const sz of [-1.1,1.1]){const w=cyl(sx,0,sz,.55,.35,'#4b5350',g);w.rotation.z=Math.PI/2}return g}
vehicle(-3,-24,'#d67862');vehicle(7,23,'#6fa6a6');

function person(color='#e58a72',shirt='#6aa4a8',x=0,z=0){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const body=add(new THREE.CapsuleGeometry(.55,1.2,4,8),mat(shirt),g);body.position.y=2.15;const head=add(new THREE.SphereGeometry(.48,16,12),mat('#9a6344'),g);head.position.y=3.55;const hair=add(new THREE.SphereGeometry(.5,12,8,0,Math.PI*2,0,Math.PI*.48),mat('#302e2d'),g);hair.position.y=3.72;cyl(-.25,.05,.05,.18,1.15,'#98705a',g).rotation.z=.08;cyl(.25,.05,.05,.18,1.15,'#98705a',g).rotation.z=-.08;g.userData.legs=[];return g}
const player=person('#9a6344','#e7a568',-30,32);player.scale.set(.9,.9,.9);const neighbor=person('#94623f','#b6d1a0',-22,32);neighbor.scale.set(.9,.9,.9);

// Interior scene group
const home=new THREE.Group();scene.add(home);home.visible=false;box(0,-.05,0,28,.12,20,'#e8d3b1',home);box(-14,0,0,.25,8,20,'#e7eddf',home);box(14,0,0,.25,8,20,'#e7eddf',home);box(0,0,-10,28,8,.25,'#e7eddf',home);box(0,0,10,28,8,.25,'#e7eddf',home);
// kitchen
box(-10,0,-8,7,3,3,'#93b5a5',home);cyl(-8,3,-8,.35,.12,'#5f7d76',home);box(-12,0,-8,2,4,.5,'#b77d62',home);box(-5,0,-8,3,4,.5,'#b77d62',home);
// living
box(-1,0,-6,7,1,3,'#84aaa2',home);box(-1,1,-6,7,.7,3,'#d8bea1',home);box(5,0,-7,4,.25,2,'#c79275',home);box(5,1,-7,4,.8,.8,'#7d5c4b',home);
// dining
box(7,0,3,6,.2,4,'#b98e62',home);for(const x of [5,9])for(const z of [1.5,4.5]){box(x,0,z,.9,1.5,.9,'#6c8e7a',home)}
// bedroom
box(8,0,-7,5,1.1,7,'#f0d1a5',home);box(8,1,-7,5,.3,7,'#9bb4a7',home);cyl(11,0,-9,.8,3,'#8e6a55',home);
// bathroom
box(-11,0,5,5,2,4,'#b9d1d0',home);box(-11,2,5,4,.3,3,'#dce9e5',home);box(-7,0,7,1.5,3,.8,'#dfe9df',home);
// laundry
box(-12,0,9,4,2,3,'#d9ddd6',home);cyl(-11.5,2,9,1.2,.8,'#9daaa4',home);cyl(-9.5,2,9,1.2,.8,'#9daaa4',home);

const interactables=[
 {kind:'portal',action:'home',x:-30,z:29,radius:4,label:'Enter your home'},
 {kind:'portal',action:'out',x:-30,z:29,radius:4,label:'Go outside'},
 {kind:'market',x:-38,z:7,radius:5,label:'Shop groceries'}, {kind:'cafe',x:38,z:7,radius:5,label:'Eat at the mamak'}, {kind:'clinic',x:38,z:-34,radius:5,label:'Health check-up'}, {kind:'laundry',x:-38,z:-34,radius:5,label:'Public laundry'}, {kind:'bank',x:0,z:-34,radius:5,label:'Pay bills & save'},
 {kind:'cook',x:-8,z:-8,radius:3.5,label:'Cook breakfast'}, {kind:'eat',x:7,z:3,radius:3.5,label:'Dine together'}, {kind:'rest',x:8,z:-7,radius:3.5,label:'Rest in bed'}, {kind:'sleep',x:8,z:-7,radius:3.5,label:'Sleep'}, {kind:'shower',x:-11,z:5,radius:3.5,label:'Take a shower'}, {kind:'laundryHome',x:-10,z:9,radius:3.5,label:'Wash clothes'}
];
let nearest=null,nearNPC=false,dragging=false,lastX=0,lastY=0,camYaw=0,camPitch=.38,walkTime=0,lastTick=performance.now(),elapsed=lastTick,move={x:0,z:0};

function card(icon,title,desc,button,action){return `<button class="card" data-action="${action}"><span>${icon}</span><div><strong>${title}</strong><small>${desc}</small></div><b>${button} ›</b></button>`}
function modal(ey,title,html){ui.eyebrow.textContent=ey;ui.title.textContent=title;ui.content.innerHTML=html;ui.backdrop.classList.add('show');ui.modal.classList.add('show')}
function closeModal(){ui.backdrop.classList.remove('show');ui.modal.classList.remove('show')}
function notify(text){const n=document.querySelector('#toast');n.textContent=text;n.classList.add('show');clearTimeout(notify.t);notify.t=setTimeout(()=>n.classList.remove('show'),2600)}
function setNeed(k,v){state[k]=THREE.MathUtils.clamp(v,0,100);updateHUD()}
function updateHUD(){ui.clock.textContent=`${String(state.hour).padStart(2,'0')}:${String(state.minute).padStart(2,'0')} ${state.hour>=12?'PM':'AM'}`.replace(/^\d{2}:\d{2}/,m=>m);ui.money.textContent=`RM ${Math.round(state.money)}`;document.querySelector('#energyBar').style.width=state.energy+'%';document.querySelector('#hungerBar').style.width=state.hunger+'%';document.querySelector('#moodBar').style.width=state.mood+'%'}
function advance(minutes){state.minute+=minutes;if(state.minute>=60){state.minute-=60;state.hour=(state.hour+1)%24}setNeed('hunger',state.hunger-.18);setNeed('mood',state.mood-.04);updateHUD()}

function openMap(){modal('Where to?','Town map',`<div class="map"><div class="maproad"></div><button style="left:12%;top:22%" data-action="goto:home">🏡<span>Home</span></button><button style="right:14%;top:22%" data-action="goto:cafe">🍜<span>Mamak</span></button><button style="left:12%;bottom:18%" data-action="goto:market">🛍️<span>Market</span></button><button style="right:14%;bottom:18%" data-action="goto:clinic">✚<span>Clinic</span></button><button style="left:43%;bottom:42%" data-action="goto:park">🌳<span>Taman</span></button></div>`)}
function openPhone(){modal('Your phone','Life & plans',`<div class="items">${card('💼','Part-time helper','Earn RM 45 · 2 hours','Work','work')}${card('💵','Savings','RM 320 saved','View','savings')}${card('🧾','House bills','RM ${state.bill} due','Pay','pay')}${card('👥','Family chat','Aunty Lina says “Makan dulu!”','Chat','chat')}</div>`)}
function openWardrobe(){modal('Personal style','Wardrobe',`<div class="items"><button class="card" data-action="style:Pastel"><span>🌸</span><div><strong>Pastel baju</strong><small>Soft & cheerful</small></div><b>Wear ›</b></button><button class="card" data-action="style:Bat"><span>🦋</span><div><strong>Batik kurung</strong><small>Classic Malaysian</small></div><b>Wear ›</b></button><button class="card" data-action="style:Casual"><span>☀️</span><div><strong>Weekend casual</strong><small>Easy & comfortable</small></div><b>Wear ›</b></button></div>`)}

function interact(o){switch(o.kind){
 case'portal':enter(o.action);break;
 case'market':modal('Kedai Ria','Groceries',`<p>Fresh ingredients for tonight.</p><div class="items">${card('🍚','Rice','RM 8','Add','buy:rice')}${card('🥚','Eggs','RM 12','Add','buy:eggs')}${card('🥦','Vegetables','RM 15','Add','buy:veg')}</div>`);break;
 case'cafe':modal('Mamak Corner','A warm meal',`<div class="items">${card('🍜','Mee goreng','RM 9','Eat','eat:cafe')}${card('🥞','Roti canai','RM 5','Eat','eat:roti')}${card('🥤','Teh tarik','RM 4','Drink','eat:tea')}</div>`);break;
 case'clinic':modal('Klinik Ceria','Health check-up',`<p>Doctor: “Your family has a healthy day ahead.”</p><div class="items">${card('🩺','General check','Free','Start','check')}</div>`);break;
 case'laundry':modal('Taman Laundry','Wash & dry',`<div class="items">${card('👕','Wash clothes','RM 6 · 30 min','Wash','laundry:public')}</div>`);break;
 case'bank':modal('Bank Desa','Money matters',`<div class="items">${card('🧾','Pay utilities','RM ${state.bill}','Pay','pay')}${card('🏦','Save RM 50','Move to savings','Save','save')}</div>`);break;
 case'talk':modal('Aunty Lina','Friendly neighbour','<p>“Eh, good morning! Don’t forget to eat and enjoy the sunshine.”</p><div class="items">'+card('🌼','A little kindness','+ Mood','Talk','kindness')+'</div>');break;
 case'cook':modal('Kitchen','Cooking time','<div class="items">'+card('🍳','Fried eggs','Ready in 15 min','Cook','cook')+card('🍲','Nasi goreng','Use groceries','Cook','cook:rice')+'</div>');break;
 case'eat':setNeed('hunger',state.hunger+18);setNeed('mood',state.mood+5);advance(20);notify('A delicious family meal 🍲');break;
 case'rest':setNeed('energy',state.energy+15);advance(30);notify('You rested for a while');break;
 case'sleep':modal('Bedtime','Rest until morning','<p>Sleep now and wake refreshed?</p><div class="items">'+card('🌙','Sleep','Restore energy','Sleep','sleep')+'</div>');break;
 case'shower':setNeed('mood',state.mood+8);advance(15);notify('Fresh and clean! 🚿');break;
 case'laundryHome':advance(30);setNeed('mood',state.mood+3);notify('Laundry done');break;
}}
function enter(where){if(where==='home'||where==='goto:home'){town.visible=false;home.visible=true;state.inside=true;player.position.set(-11,-1,8);camera.position.set(-8,7,12)}else{town.visible=true;home.visible=false;state.inside=false;player.position.set(-30,0,33)}closeModal();notify(where==='home'?'Welcome home! 🏡':'Back in the neighbourhood')}

ui.content.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a.startsWith('goto:')){const target=a.slice(5);if(target==='home')enter('home');else if(target==='cafe'||target==='market'||target==='clinic'){town.visible=true;home.visible=false;state.inside=false;const p={cafe:[38,12],market:[-38,12],clinic:[38,-29]}[target];player.position.set(p[0],0,p[1]);closeModal()}else if(target==='park'){player.position.set(0,0,32);closeModal()} }
 else if(a.startsWith('buy:')){if(state.money>=15){state.money-=a==='buy:rice'?8:a==='buy:eggs'?12:15;state.foods++;updateHUD();notify('Groceries added to your basket')}}
 else if(a.startsWith('eat:')){const cost=a==='eat:cafe'?9:a==='eat:roti'?5:4;if(state.money>=cost){state.money-=cost;setNeed('hunger',state.hunger+18);setNeed('mood',state.mood+4);advance(15);updateHUD();closeModal();notify('Sedap!')}}
 else if(a==='check'){setNeed('mood',state.mood+5);advance(20);closeModal();notify('Feeling healthy!')}
 else if(a.startsWith('laundry')){if(state.money>=6){state.money-=6;advance(30);updateHUD();closeModal();notify('Clothes washed & folded')}}
 else if(a==='pay'){if(state.money>=state.bill){state.money-=state.bill;state.bill=0;updateHUD();closeModal();notify('Bills paid ✓')}}
 else if(a==='save'){if(state.money>=50){state.money-=50;updateHUD();notify('RM 50 added to savings')}}
 else if(a==='work'){setNeed('energy',state.energy-12);state.money+=45;advance(120);updateHUD();closeModal();notify('You earned RM 45')} 
 else if(a==='sleep'){state.energy=100;state.hour=7;state.minute=30;updateHUD();closeModal();notify('Good morning! ☀️')}
 else if(a.startsWith('cook')){if(state.foods>0||a==='cook'){if(a==='cook:rice')state.foods=Math.max(0,state.foods-1);setNeed('hunger',state.hunger+22);setNeed('energy',state.energy-5);advance(15);updateHUD();closeModal();notify('Breakfast is ready! 🍳')}}
 else if(a==='kindness'){setNeed('mood',state.mood+8);closeModal();notify('Kind words shared 💛')}
 else if(a==='map')openMap();else if(a==='phone')openPhone();else if(a==='chat')openPhone();else if(a==='resume')closeModal();else if(a==='savings')openPhone();else if(a.startsWith('style:')){state.wardrobe=a.slice(6);player.userData&&closeModal();notify(`${state.wardrobe} outfit on!`)}
});

function updateNearby(){nearest=null;nearNPC=false;let best=999;for(const o of interactables){if(state.inside&&['home','market','cafe','clinic','laundry','bank','shop'].includes(o.kind))continue;if(!state.inside&&['cook','eat','rest','sleep','shower','laundryHome'].includes(o.kind))continue;if(state.inside&&o.kind==='portal')continue;let d=Math.hypot(player.position.x-o.x,player.position.z-o.z);if(d<(o.radius||3.5)&&d<best){best=d;nearest=o}}if(!state.inside&&Math.hypot(player.position.x-neighbor.position.x,player.position.z-neighbor.position.z)<3.5)nearNPC=true;if(nearest||nearNPC){ui.action.style.display='flex';ui.action.innerHTML='';const btn=document.createElement('button');btn.textContent=nearNPC?'💬 Talk to Aunty Lina':'✨ '+(nearest.label||nearest.name);btn.onclick=()=>nearNPC?interact({kind:'talk'}):interact(nearest);ui.action.appendChild(btn);ui.hint.innerHTML='Press <b>E</b> to interact · <b>W A S D</b> to move'}else{ui.action.style.display='none';ui.hint.innerHTML='Move with <b>W A S D</b> · look around with mouse · press <b>E</b> to interact'}}
function doInteract(){if(nearNPC)interact({kind:'talk'});else if(nearest)interact(nearest)}
const keys={};window.addEventListener('keydown',e=>{e.key.toLowerCase().includes('arrow')&&e.preventDefault();keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')doInteract();if(e.key==='Escape')closeModal()});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointermove',e=>{if(dragging){camYaw-= (e.clientX-lastX)*.006;camPitch=THREE.MathUtils.clamp(camPitch+(e.clientY-lastY)*.004,-.05,.8);lastX=e.clientX;lastY=e.clientY}});
renderer.domElement.addEventListener('wheel',e=>{camera.fov=THREE.MathUtils.clamp(camera.fov+e.deltaY*.025,35,68);camera.updateProjectionMatrix()},{passive:true});
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>({map:openMap,phone:openPhone,wardrobe:openWardrobe}[b.dataset.open])());document.querySelector('#menuBtn').onclick=()=>modal('Take a little break','IEYAWORLD',`<p>Selamat datang to your little corner of Malaysia.</p><div class="items">${card('🗺️','Town map','Find your next stop','Open map','map')}${card('📱','Your phone','Jobs, bills & plans','Open phone','phone')}${card('🏡','Head home','Put your feet up','Go home','goto:home')}${card('▶️','Resume day','Back to your adventure','Continue','resume')}</div>`);
document.querySelector('#weatherBtn').onclick=()=>{state.weather=state.weather==='sun'?'rain':'sun';if(state.weather==='rain'){scene.fog.color.set('#93b9bd');scene.background.set('#93b9bd');sun.intensity=1.3;notify('A gentle tropical shower 🌧️')}else{scene.fog.color.set('#a9d8d1');scene.background.set('#a9d8d1');sun.intensity=3.2;notify('Sunshine is back! ☀️')}document.querySelector('#weatherBtn').textContent=state.weather==='sun'?'☀️':'🌧️'};
const stick=document.querySelector('#stick');let stickPointer=null;stick.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e)});stick.addEventListener('pointermove',e=>{if(stickPointer===e.pointerId)updateStick(e)});stick.addEventListener('pointerup',e=>{if(stickPointer===e.pointerId){stickPointer=null;move.x=move.z=0;stick.style.setProperty('--sx','0px');stick.style.setProperty('--sy','0px')}});function updateStick(e){let r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),k=Math.min(1,45/(len||1));move.x=dx*k/45;move.z=dy*k/45;stick.style.setProperty('--sx',`${dx*k}px`);stick.style.setProperty('--sy',`${dy*k}px`)}document.querySelector('#touchAction').onclick=doInteract;
function movement(dt){let x=move.x,z=move.z;if(keys.w||keys.arrowup)z-=1;if(keys.s||keys.arrowdown)z+=1;if(keys.a||keys.arrowleft)x-=1;if(keys.d||keys.arrowright)x+=1;let l=Math.hypot(x,z);if(l>1){x/=l;z/=l}if(!l)return;const ca=Math.cos(camYaw),sa=Math.sin(camYaw),dx=x*ca+z*sa,dz=-x*sa+z*ca,speed=keys.shift?7.2:4.2;const old=player.position.clone();player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;if(!state.inside){player.position.x=THREE.MathUtils.clamp(player.position.x,-50,50);player.position.z=THREE.MathUtils.clamp(player.position.z,-46,42)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-12,12);player.position.z=THREE.MathUtils.clamp(player.position.z,-8,8)}player.rotation.y=Math.atan2(dx,dz);walkTime+=dt*10;if(Math.random()<dt*2)setNeed('energy',state.energy-.02)}
function updateCamera(){let target=new THREE.Vector3(player.position.x,player.position.y+1.05,player.position.z),dist=8.5,c=camPitch;camera.position.set(target.x+Math.sin(camYaw)*Math.cos(c)*dist,target.y+Math.sin(c)*dist+2,target.z+Math.cos(camYaw)*Math.cos(c)*dist);camera.lookAt(target)}
function animate(now){requestAnimationFrame(animate);let dt=Math.min(.05,(now-lastTick)/1000||.016);lastTick=now;movement(dt);if(now-elapsed>5000){advance(.25);elapsed=now}updateNearby();updateCamera();renderer.render(scene,camera)}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});updateHUD();updateNearby();requestAnimationFrame(animate);
