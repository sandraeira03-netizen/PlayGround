import * as THREE from 'three';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene(); scene.background=new THREE.Color('#a9cdb5'); scene.fog=new THREE.Fog('#a9cdb5',34,105);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight('#e5f4db','#657d56',2.1));
const sun=new THREE.DirectionalLight('#fff0ce',3.2); sun.position.set(-18,30,13); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;scene.add(sun);
const mats={}; const mat=(name,color,rough=.85)=>mats[name]|| (mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough}));
const world=new THREE.Group();scene.add(world);const interior=new THREE.Group();scene.add(interior);interior.visible=false;
const groundMat=mat('grass','#86aa72'), concrete=mat('concrete','#d7d0b9'), roadMat=mat('road','#555d58'), white=mat('white','#f6f1dc'), dark=mat('dark','#394b42'), leaf=mat('leaf','#4b8550'), leaf2=mat('leaf2','#76a95e'), wood=mat('wood','#a76f48'), roof=mat('roof','#b85f4c');
function box(parent,x,y,z,w,h,d,material,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=opts.cast!==false;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,x,y,z,r,material,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function plane(parent,x,y,z,w,d,material){return box(parent,x,y,z,w,.12,d,material,{cast:false})}
function label(parent,text,x,y,z,color='#fff5cf',size=.17){const c=document.createElement('canvas'),ctx=c.getContext('2d');c.width=512;c.height=128;ctx.fillStyle='rgba(38,57,43,.9)';ctx.beginPath();ctx.roundRect(10,10,492,108,22);ctx.fill();ctx.fillStyle=color;ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size*5,.48),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));mesh.position.set(x,y,z);parent.add(mesh);return mesh}
function buildWorld(){
 plane(world,0,-.2,0,110,110,groundMat);
 // connected neighbourhood roads and footpaths
 plane(world,0,-.08,-1,88,9,roadMat);plane(world,-2,-.07,0,8,66,roadMat);plane(world,0,-.01,4.35,88,1.5,concrete);plane(world,0,-.01,-6.35,88,1.5,concrete);plane(world,5,-.01,0,1.4,66,concrete);plane(world,-9,-.01,0,1.4,66,concrete);
 for(let x=-42;x<44;x+=7) box(world,x,.005,-1,.1,.02,3.2,white,{cast:false});
 // kerb markings and small zebra crossing
 for(let n=0;n<7;n++)box(world,-2.1+n*.65,.015,-.95,.36,.025,2.1,white,{cast:false});
 // plot garden and terrace home
 plane(world,0,.01,10,20,13,mat('lawn','#90b77c'));plane(world,0,.08,4.7,7,.2,wood);
 buildHouse(world,0,8.5,'RUMAH IEYA','#ead9b9','#d97860');
 // neighborhood row of colorful homes
 for(let i=0;i<6;i++){let x=-34+i*7.5;if(Math.abs(x)<4)continue;buildHouse(world,x,12, i%2?'RUMAH':'TAMAN SRI',i%2?'#f0d7b6':'#d9e3cb',i%2?'#bf7157':'#627f6c',.76)}
 // landmark buildings
 buildShop(world,-16,-10,'PASAR MINI','GROCERIES','#d79d49');buildShop(world,-5,-12,'KEDAI KOPI','TEH TARIK & ROTI','#c66b4b');buildShop(world,10,-12,'KLINIK SERI','CLINIC','#6e9e9a');buildShop(world,22,-9,'SEKOLAH','TADIKA CERIA','#d6ac57');
 // park
 plane(world,15,.02,13,17,17,mat('park','#9cbd78')); for(let i=0;i<10;i++){let x=9+(i%4)*4,z=8+Math.floor(i/4)*4;tree(world,x,z,.85)}
 box(world,15,.55,13,5,.12,.12,mat('bench','#956d4a'));box(world,13.2,.35,13,.12,.6,.12,wood);box(world,16.8,.35,13,.12,.6,.12,wood);
 // lamp posts, palms, vehicles, stalls
 for(const [x,z] of [[-25,5],[26,5],[-29,-15],[30,-17],[-12,17],[8,20]]){streetLamp(world,x,z)}
 for(const [x,z] of [[-23,-3],[28,2],[-29,11],[31,14],[-18,19],[4,-23]])tree(world,x,z,1.1);
 makeCar(world,-12,1.3,'#d85848',false);makeCar(world,28,-1.7,'#e4bc62',false);makeCar(world,7,-2.7,'#5d8192',true);
 makeStall(world,-9,-8);
 // distant foliage & sky features
 for(let x=-45;x<50;x+=7){tree(world,x,-27,.8);tree(world,x,27,.75)}
}
function buildHouse(parent,x,z,name,wall,roofColor,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);let w=8,d=6;
 box(g,0,1.35,0,w,2.7,d,mat('wall'+wall,wall));box(g,0,2.78,0,w+.45,.35,d+.45,mat('roof'+roofColor,roofColor));
 box(g,0,3.1,-.4,w+.7,.35,d*.52,mat('roofhi'+roofColor,roofColor));
 for(let side of [-1,1]){box(g,side*2.35,1.65,3.03,1.3,1.25,.12,mat('glass','#8eb7b1',.3));box(g,side*2.35,1.65,2.94,1.4,.08,.2,white);box(g,side*2.35,1.65,3.1,.08,1.3,.14,white)}
 box(g,0,.85,3.08,1.35,1.7,.18,wood);box(g,0,.05,3.4,2.2,.12,1.2,concrete);box(g,-3.15,.42,3.17,.12,.8,.14,white);box(g,3.15,.42,3.17,.12,.8,.14,white);
 // porch supports
 for(let xx of [-3.4,3.4])box(g,xx,1.3,3.55,.18,2.6,.18,white);
 label(g,name,0,2.1,3.18,'#fff2c9',.16);
 // potted tropical plants
 for(let xx of [-4.7,4.7]){cylinder(g,xx,.32,2.5,.32,.5,wood);sphere(g,xx,.85,2.5,.48,leaf,1,.6,1)}
 return g}
function buildShop(parent,x,z,title,subtitle,color){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);let wallMat=mat('shop'+title,color);box(g,0,1.7,0,8,3.4,6,wallMat);box(g,0,3.5,0,8.4,.3,6.4,roof);box(g,0,1.25,3.04,3.3,2.1,.13,mat('shopglass'+title,'#86aaa2',.3));box(g,0,.7,3.14,1.15,1.4,.2,wood);box(g,-2.4,1.5,3.14,1.3,1.3,.15,mat('window'+title,'#afdad0',.25));box(g,2.4,1.5,3.14,1.3,1.3,.15,mat('window2'+title,'#afdad0',.25));label(g,title,0,2.95,3.2);label(g,subtitle,0,2.42,3.21,'#ffe7ae',.1);return g}
function cylinder(parent,x,y,z,r,h,material){let m=new THREE.Mesh(new THREE.CylinderGeometry(r*.88,r,h,12),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function tree(parent,x,z,s=1){cylinder(parent,x,.85*s,z,.17*s,1.7*s,mat('bark','#805b3d'));let c=sphere(parent,x,2*s,z,.9*s,leaf,1.05,1.2,1.02);sphere(parent,x-.45*s,1.8*s,z+.2*s,.62*s,leaf2,1,1,1);sphere(parent,x+.43*s,2.15*s,z-.25*s,.65*s,leaf,1,1,1);return c}
function streetLamp(parent,x,z){cylinder(parent,x,1.7,z,.07,3.4,dark);box(parent,x,3.35,z,.7,.12,.25,dark);sphere(parent,x+.28,3.25,z,.17,mat('lamp','#ffe7a4'),1,1,.8)}
function makeCar(parent,x,z,color,moto){let g=new THREE.Group();g.position.set(x,.22,z);parent.add(g);let body=mat('vehicle'+color,color,.35);if(moto){box(g,0,.45,0,1.4,.65,2.3,body);sphere(g,0,.85,-.35,.43,mat('seat','#292c28'),1,.4,1);for(let zz of [-.8,.8]){let w=new THREE.Mesh(new THREE.TorusGeometry(.24,.09,8,12),mat('tire','#252c2a'));w.rotation.y=Math.PI/2;w.position.set(0,.25,zz);g.add(w)}}else{box(g,0,.48,0,2.6,.72,4.3,body);box(g,0,1.06,-.2,1.85,.62,2.1,mat('carwindow'+color,'#8baaa5',.25));for(let xx of [-1.12,1.12])for(let zz of [-1.35,1.35]){let w=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.16,12),mat('tire','#252a29'));w.rotation.z=Math.PI/2;w.position.set(xx,.3,zz);g.add(w)}}return g}
function makeStall(parent,x,z){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);box(g,0,1.2,0,4,.2,2,wood);for(let xx of [-1.7,1.7])for(let zz of [-.8,.8])box(g,xx,.6,zz,.12,1.2,.12,wood);for(let i=0;i<5;i++){let a=new THREE.Mesh(new THREE.ConeGeometry(.8,.5,4),mat('awning'+i,['#e7d19a','#b95d4d'][i%2]));a.position.set(-1.6+i*.8,2.2,0);a.rotation.y=Math.PI/4;g.add(a)}label(g,'NASI LEMAK',0,1.8,.95);}
buildWorld();

// A bright, open-roof home interior that can be entered from the front porch.
function furniture(parent,x,z,w,h,d,color,topColor=color){box(parent,x,h/2,z,w,h,d,mat('furn'+color,color));if(h<1.1)box(parent,x,h+.08,z,w+.08,.16,d+.08,mat('top'+topColor,topColor))}
function buildInterior(){
 const floor=mat('floor','#d8c6a5'),wall=mat('insidewall','#f0e5cf'),mint=mat('mint','#c4d7bf');
 plane(interior,0,-.08,0,20,16,floor);
 // Low walls keep the rooms readable while preserving an open top view.
 box(interior,0,1.3,-8,20,2.6,.25,wall);box(interior,-10,1.3,0,.25,2.6,16,wall);box(interior,10,1.3,0,.25,2.6,16,wall);
 box(interior,-5,1.05,2,.2,2.1,8,mint);box(interior,4.5,1.05,2,.2,2.1,8,mint);box(interior,0,1.05,3,9,.12,.2,mint);
 // Living room: sofa, coffee table, TV and rug.
 plane(interior,-5,.01,4,8,7,mat('rug','#8fa887'));furniture(interior,-7,2,3.8,.85,1.1,'#78917a');furniture(interior,-7,1.25,3.5,.4,.45,'#e3cfaa');box(interior,-8.2,.9,2.04,.12,.8,.12,wood);box(interior,-5.8,.9,2.04,.12,.8,.12,wood);
 furniture(interior,-3.6,1,1.6,.3,.85,'#936847');box(interior,-3.6,1.05,.95,1.35,.8,.12,dark);box(interior,-3.6,1.08,.86,1.1,.56,.05,mat('screen','#8ab5a8',.3));
 // Dining table and four stools.
 furniture(interior,0,-2.1,2.5,.22,1.5,'#9b704d');for(const [x,z] of [[-1.6,-2.1],[1.6,-2.1],[0,-3.2],[0,-1]]){furniture(interior,x,z,.65,.52,.65,'#d7ad72');cylinder(interior,x,.27,z,.07,.5,wood)}
 // Kitchen counters, cooker, sink, fridge.
 furniture(interior,6,-5,5,.95,.8,'#78927a','#e8dfc9');box(interior,5,-4.43,-5.05,2.8,.12,.9,mat('countertop','#ece3cc'));box(interior,6,-4.25,-5.1,.5,.1,.45,dark);box(interior,7.8,1.4,-5.5,1.2,2.8,1.25,mat('fridge','#dde2d8',.35));box(interior,8.35,1.4,-4.85,.04,2.4,.08,dark);
 box(interior,4,1.4,-5.85,3.2,1.45,.12,mat('cabinet','#bd956a'));box(interior,4,2.25,-5.76,3.5,.18,.4,wood);box(interior,4,1.4,-5.76,.08,1.2,.16,white);
 // Bedroom and bathroom
 furniture(interior,-6,-5.6,3.1,.55,4,'#e9dfc9');furniture(interior,-6,-4.6,3.15,.42,1.55,'#78917a');box(interior,-6,1.15,-7,2.3,.28,1.7,mat('blanket','#8c9f81'));
 box(interior,7,1.3,1.5,5.8,2.6,.18,white);furniture(interior,7,1.7,-.3,2.4,.16,white);cylinder(interior,7,1.15,-.3,.62,.9,white);box(interior,8.8,.9,2.2,1.3,.8,1.2,mint);box(interior,8.8,1.48,2.2,1.5,.14,white);
 // Laundry nook, plants and ceiling-free light fixtures.
 box(interior,7,.65,-2.7,1.2,1.3,1.2,mat('washer','#e3e5dc'));cylinder(interior,7,1.15,-2.7,.39,.08,mat('washerglass','#80aaa5',.25));box(interior,8.8,1.5,-2.9,1.5,.09,.6,wood);for(let n=0;n<3;n++)sphere(interior,8.2+n*.55,1.74,-2.9,.18,mat('laundry'+n,['#e7bb72','#db8675','#80a8a2'][n]),1,.7,1);
 for(const [x,z] of [[-9,6],[9,6],[-9,-6],[9,-6],[0,6]]){cylinder(interior,x,.23,z,.24,.46,wood);sphere(interior,x,.8,z,.47,leaf,1,1.2,1)}
 // Warm interior lighting.
 const lamp=new THREE.PointLight('#ffe3a8',45,30);lamp.position.set(0,7,0);interior.add(lamp);
}
buildInterior();

const player=new THREE.Group();scene.add(player);player.position.set(0,0,13.2);player.rotation.y=Math.PI;
const skinTones=['#edbd93','#d89a70','#a96e50','#714b3c'];const outfitColors=['#e9a29a','#84a999','#d4ad62','#a7a5d6','#f0eee3'];let skinIndex=1,outfitIndex=0;
const avatarParts={};
function makeAvatar(parent,group){
 const skin=mat('avatarSkin'+group,skinTones[skinIndex]);const shirt=mat('avatarShirt'+group,outfitColors[outfitIndex]);const trousers=mat('avatarPants'+group,'#536e67');const hair=mat('avatarHair'+group,'#3b2c27');
 const torso=box(parent,0,1.15,0,.62,.72,.35,shirt);const head=sphere(parent,0,1.88,0,.31,skin,1,.95,.92);sphere(parent,0,2.07,-.04,.33,hair,1,.58,.96);sphere(parent,-.12,1.91,.27,.035,mat('eye'+group,'#352f2b'));sphere(parent,.12,1.91,.27,.035,mat('eye2'+group,'#352f2b'));sphere(parent,0,1.8,.3,.045,mat('cheek'+group,'#df8c7d'),1.4,.55,.3);
 const limbs=[];for(let s of [-1,1]){const arm=new THREE.Group();arm.position.set(s*.39,1.4,0);parent.add(arm);cylinder(arm,0,-.28,0,.12,.58,shirt);sphere(arm,0,-.58,0,.13,skin);limbs.push(arm);
 const leg=new THREE.Group();leg.position.set(s*.17,.79,0);parent.add(leg);cylinder(leg,0,-.28,0,.14,.58,trousers);sphere(leg,0,-.59,.08,.17,mat('shoe'+group,'#f1e8d5'),1,.55,1);limbs.push(leg)}
 avatarParts[group]={head,torso,limbs,shirt,skin};return parent;
}
makeAvatar(player,'player');
const child=new THREE.Group();child.position.set(1.7,0,1.8);player.add(child);makeAvatar(child,'child');child.scale.setScalar(.68);

const state={cash:248,bank:1260,hunger:78,energy:86,home:92,joy:72,clock:8.25,day:1,inside:false,weather:'SUNNY',rain:false,quest:0,toastTimer:null,near:null,location:'TAMAN SERI IMPIAN',busy:0};
const interactables=[];
function addTarget(name,x,z,r,action,group='world',hint=name){interactables.push({name,x,z,r,action,group,hint})}
addTarget('Front door',0,4.8,1.5,()=>toggleHome(),'world','Enter your home');
addTarget('Kitchen',5,-5,2.6,()=>openActivity('cook'),'inside','Cook a Malaysian favourite');
addTarget('Fridge',8,-5.5,1.7,()=>openActivity('fridge'),'inside','Check the fridge');
addTarget('Sofa',-7,2.5,2.5,()=>action('rest'),'inside','Take a little rest');
addTarget('Bed',-6,-5.5,2.2,()=>action('sleep'),'inside','Take a nap');
addTarget('Bathroom',7,1.4,2.1,()=>openActivity('care'),'inside','Freshen up');
addTarget('Laundry',7,-2.7,2.1,()=>action('laundry'),'inside','Do a load of laundry');
addTarget('Family',1.7,1.8,2.2,()=>openActivity('family'),'inside','Spend time together');
addTarget('Pasar Mini',-16,-10,5,()=>openActivity('market'),'world','Shop for groceries');
addTarget('Kedai Kopi',-5,-12,5,()=>openActivity('cafe'),'world','Grab a teh tarik');
addTarget('Klinik Seri',10,-12,5,()=>openActivity('clinic'),'world','Visit the clinic');
addTarget('Sekolah Ceria',22,-9,5,()=>openActivity('school'),'world','Pick up the little one');
addTarget('Park',15,13,5,()=>action('park'),'world','Enjoy the park together');
// Needs, family, food, work and home routines make each little outing matter.
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove('show'),2400)}
function refreshUI(){for(const k of ['hunger','energy','home','joy']){let v=Math.max(0,Math.min(100,Math.round(state[k])));document.querySelector('#'+k+'Bar').style.width=v+'%';document.querySelector('#'+k+'Num').textContent=v}
 document.querySelector('#cash').textContent='RM '+state.cash;document.querySelector('#moodLabel').textContent=state.energy<25?'NEED A REST':state.hunger<25?'A LITTLE HUNGRY':state.joy>82?'FEELING LOVELY':'FEELING GOOD';document.querySelector('#questCount').textContent=state.quest+'/3';document.querySelector('#questBar').style.width=(state.quest/3*100)+'%';
 const h=Math.floor(state.clock),m=Math.floor((state.clock-h)*60),ampm=h>=12?'PM':'AM',hh=h%12||12;document.querySelector('#clock').textContent=['MON','TUE','WED','THU','FRI','SAT','SUN'][(state.day-1)%7]+' · '+String(hh).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+ampm;
 document.querySelector('#locationName').textContent=state.inside?'RUMAH IEYA · HOME':state.location;
}
function addQuest(){if(state.quest<3){state.quest++;refreshUI();if(state.quest===3){state.cash+=45;toast('Lovely! Your morning plan is complete · +RM 45');}else toast(['','One little thing done!','Two down — almost there!'][state.quest]);}}
function setNeeds(values){for(const [k,v] of Object.entries(values))state[k]=Math.max(0,Math.min(100,state[k]+v));refreshUI()}
function action(which){if(state.busy)return;state.busy=1;setTimeout(()=>state.busy=0,350);
 const acts={
  rest:()=>{setNeeds({energy:23,joy:3});toast('A cozy rest feels good.');},
  sleep:()=>{setNeeds({energy:48,hunger:-12,home:5});state.clock=(state.clock+3)%24;toast('You wake up refreshed. Good morning!');},
  shower:()=>{setNeeds({home:8,joy:7});toast('All fresh and ready for the day!');},
  brush:()=>{setNeeds({home:4,joy:2});toast('Sparkly clean!');},
  meal:()=>{if(state.cash<5){toast('Not enough cash for that yet.');return}state.cash-=5;setNeeds({hunger:24,joy:4});toast('A delicious meal shared together · −RM 5');addQuest();},
  groceries:()=>{if(state.cash<28){toast('You need RM 28 for groceries.');return}state.cash-=28;state.groceries=(state.groceries||0)+4;setNeeds({joy:3});toast('Fresh groceries tucked in your basket · −RM 28');},
  cook:()=>{if((state.groceries||0)<1){toast('The fridge is a little empty — visit Pasar Mini!');return}state.groceries--;setNeeds({hunger:30,joy:7});toast('Nasi lemak is ready! The family loves it.');addQuest();},
  teh:()=>{if(state.cash<7){toast('You need RM 7 for a teh tarik.');return}state.cash-=7;setNeeds({hunger:9,joy:12,energy:5});toast('Teh tarik kaw! Just the pick-me-up. · −RM 7');},
  work:()=>{setNeeds({energy:-18,joy:2});state.cash+=65;toast('A few hours at the kedai — +RM 65');},
  homework:()=>{setNeeds({home:12,energy:-8,joy:3});toast('Your home is looking lovely!');addQuest();},
  laundry:()=>{setNeeds({home:8,energy:-5});toast('Fresh laundry on the line.');},
  park:()=>{setNeeds({joy:18,energy:-4});toast('A lovely little play at the park!');addQuest();},
  family:()=>{setNeeds({joy:16,hunger:-4});toast('A warm family moment. These are the best days.');addQuest();},
  clinic:()=>{setNeeds({home:5,joy:-2});toast('A quick check-up at Klinik Seri. All good!');},
  school:()=>{setNeeds({joy:10,energy:-2});toast('Your little one is happy to see you!');},
  sell:()=>{state.cash+=35;setNeeds({energy:-7,joy:5});toast('Your homemade kuih sold out! +RM 35');},
  bank:()=>{openActivity('bank');}
 };if(acts[which])acts[which]();refreshUI()}
const menus={
 cook:{eyebrow:'FROM YOUR KITCHEN',title:'What shall we make?',desc:'Make a little something for your family. Cooking uses one basket of groceries.',options:[['🍚','Nasi lemak','Coconut rice, sambal & a happy table','cook'],['🍳','Nasi goreng','A quick favourite with the family','cook'],['🍜','Mee goreng','Stir-fried noodles, made with love','cook'],['🥞','Roti canai & teh tarik','A classic mamak breakfast','cook']]},
 fridge:{eyebrow:'KITCHEN',title:'Your little fridge',desc:()=>`You have ${state.groceries||0} grocery basket${state.groceries===1?'':'s'} at home. Fresh things make lovely meals.`,options:[['🥬','Cook a meal','Use one basket of groceries','cook'],['🛒','Go to Pasar Mini','Pick up fresh ingredients','market']]},
 market:{eyebrow:'PASAR MINI · TAMAN SERI IMPIAN',title:'Fresh from the neighbourhood',desc:'Stock up on pantry staples and local treats. Cash: RM '+state.cash,options:[['🥬','Grocery basket','Rice, eggs, coconut milk & greens','groceries','RM 28'],['🍘','Kuih-muih','A sweet little snack for the family','snack','RM 8'],['🧴','Household essentials','Soap, detergent and the little things','essentials','RM 16']]},
 cafe:{eyebrow:'KEDAI KOPI',title:'A little mamak break',desc:'The smell of roti and freshly pulled teh tarik drifts down the street.',options:[['🫖','Teh tarik','Sweet, frothy and freshly pulled','teh','RM 7'],['🥘','Roti canai','Flaky roti with dhal curry','meal','RM 5'],['🍛','Mee goreng mamak','Hot, spicy, and so satisfying','meal','RM 5']]},
 care:{eyebrow:'A MOMENT FOR YOU',title:'Feel fresh again',desc:'A little self-care can make the whole day feel brighter.',options:[['🚿','Take a shower','Freshen up and feel lovely','shower'],['🪥','Brush your teeth','A fresh start to the morning','brush'],['🛏️','Rest for a while','Put your feet up on the sofa','rest']]},
 family:{eyebrow:'AT HOME TOGETHER',title:'A little family time',desc:'Your family has its own routines, but they always make time for you.',options:[['♡','Talk about the day','Listen, laugh, and catch up','family'],['🍽️','Share a meal','Gather everyone around the table','meal'],['🧸','Play with the little one','A little play makes a big difference','family']]},
 bank:{eyebrow:'BANK RAKYAT',title:'Your family savings',desc:()=>`Wallet RM ${state.cash} · Savings RM ${state.bank}. Your home bills are due at the end of the week.`,options:[['↗','Save RM 50','Put a little away for a rainy day','deposit'],['↙','Withdraw RM 50','Take a little cash out','withdraw']]},
 clinic:{eyebrow:'KLINIK SERI',title:'Care close to home',desc:'A friendly local clinic, just around the corner.',options:[['🩺','Quick health check','A little reassurance for the family','clinic']]},
 school:{eyebrow:'SEKOLAH CERIA',title:'Pick-up time!',desc:'The little one has had a lovely day learning and playing.',options:[['🎒','Pick up your child','Head home together','school']]}
};
function openActivity(key){const menu=menus[key];if(!menu)return;const root=document.querySelector('#modalRoot');let desc=typeof menu.desc==='function'?menu.desc():menu.desc;
 root.innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-head"><div><small>${menu.eyebrow}</small><h2>${menu.title}</h2></div><button class="close-modal">×</button></div><p>${desc}</p><div class="choice-list">${menu.options.map((o,i)=>`<button class="choice" data-choice="${i}"><span class="choice-icon">${o[0]}</span><span><strong>${o[1]}</strong><small>${o[2]}</small></span>${o[4]?`<em>${o[4]}</em>`:''}</button>`).join('')}</div></div></div>`;
 root.querySelector('.close-modal').onclick=()=>root.innerHTML='';root.querySelector('.modal-backdrop').onclick=e=>{if(e.target.classList.contains('modal-backdrop'))root.innerHTML=''};root.querySelectorAll('.choice').forEach((el,i)=>el.onclick=()=>{root.innerHTML='';choose(menu.options[i][3])});}
function choose(key){if(key==='deposit'){if(state.cash<50){toast('You need RM 50 in your wallet first.');return}state.cash-=50;state.bank+=50;toast('RM 50 safely tucked into savings.')}else if(key==='withdraw'){if(state.bank<50){toast('Your savings are below RM 50.');return}state.cash+=50;state.bank-=50;toast('RM 50 withdrawn.');}else if(key==='snack'){if(state.cash<8){toast('Not enough cash.');return}state.cash-=8;setNeeds({hunger:7,joy:3});toast('A sweet kuih-muih treat! · −RM 8')}else if(key==='essentials'){if(state.cash<16){toast('Not enough cash.');return}state.cash-=16;setNeeds({home:6});toast('The rumah is stocked up. · −RM 16')}else action(key);refreshUI()}
function wardrobe(){const root=document.querySelector('#modalRoot');root.innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-head"><div><small>A LITTLE PERSONAL STYLE</small><h2>Make yourself at home</h2></div><button class="close-modal">×</button></div><div class="character-preview">🧍🏻‍♀️</div><p>Choose an outfit colour and a skin tone. Your look is saved for this visit.</p><div class="swatches">${outfitColors.map((c,i)=>`<button class="swatch ${i===outfitIndex?'selected':''}" data-outfit="${i}" style="background:${c}" aria-label="Outfit ${i+1}"></button>`).join('')}</div><div class="swatches">${skinTones.map((c,i)=>`<button class="swatch ${i===skinIndex?'selected':''}" data-skin="${i}" style="background:${c}" aria-label="Skin tone ${i+1}"></button>`).join('')}</div><div class="modal-footer"><button class="action-btn" id="styleDone">Looking lovely!</button></div></div></div>`;root.querySelector('.close-modal').onclick=()=>root.innerHTML='';root.querySelector('#styleDone').onclick=()=>{root.innerHTML='';toast('A fresh new look!')};root.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{outfitIndex=+b.dataset.outfit;avatarParts.player.shirt.color.set(outfitColors[outfitIndex]);root.querySelectorAll('[data-outfit]').forEach(x=>x.classList.toggle('selected',x===b))});root.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{skinIndex=+b.dataset.skin;avatarParts.player.skin.color.set(skinTones[skinIndex]);root.querySelectorAll('[data-skin]').forEach(x=>x.classList.toggle('selected',x===b))})}
function showMap(){const places=[['⌂','Rumah Ieya','Your family home',0,6],['🛒','Pasar Mini','Fresh groceries',-16,-10],['☕','Kedai Kopi','Teh tarik & roti',-5,-12],['🌳','Taman Rekreasi','Park & playground',15,13],['＋','Klinik Seri','Neighbourhood clinic',10,-12],['🎒','Sekolah Ceria','Little local school',22,-9]];const root=document.querySelector('#modalRoot');root.innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-head"><div><small>AROUND THE NEIGHBOURHOOD</small><h2>Taman Seri Impian</h2></div><button class="close-modal">×</button></div><p>A friendly little Malaysian town. Pick a place to wander over to.</p><div class="map-grid">${places.map((p,i)=>`<button class="map-place" data-place="${i}"><strong>${p[0]} &nbsp;${p[1]}</strong><small>${p[2]}</small></button>`).join('')}</div></div></div>`;root.querySelector('.close-modal').onclick=()=>root.innerHTML='';root.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{const p=places[+b.dataset.place];if(state.inside)toggleHome();player.position.set(p[3],0,p[4]+(p[4]>0?-3:3));root.innerHTML='';state.location=p[1].toUpperCase();refreshUI();toast('Off you go to '+p[1]+'!')})}
function toggleHome(){state.inside=!state.inside;world.visible=!state.inside;interior.visible=state.inside;player.position.set(0,0,state.inside?6.6:5.1);state.location=state.inside?'RUMAH IEYA · HOME':'TAMAN SERI IMPIAN';document.querySelector('#locationName').textContent=state.location;toast(state.inside?'Welcome home!':'See you soon — take care!')}
function updateTarget(){let best=null,bestD=99;for(const t of interactables){if((t.group==='inside')!==state.inside)continue;let dx=player.position.x-t.x,dz=player.position.z-t.z,d=Math.hypot(dx,dz);if(d<t.r&&d<bestD){best=t;bestD=d}}if(state.inside){let d=Math.hypot(player.position.x,player.position.z-7.5);if(d<1.6){best={hint:'Head back out to the neighbourhood',action:toggleHome};bestD=d}}state.near=best;const prompt=document.querySelector('#prompt');if(best){document.querySelector('#promptText').textContent=best.hint;prompt.classList.add('visible')}else{prompt.classList.remove('visible');document.querySelector('#promptText').textContent='Explore your neighbourhood'}}
function interact(){if(document.querySelector('#modalRoot').innerHTML)return;if(state.near)state.near.action();else toast('Take a stroll and see what you find!')}
function setClockLighting(){const t=(state.clock/24)*Math.PI*2-Math.PI/2;const daylight=Math.max(.16,(Math.sin(t)+1)/2);sun.intensity=.55+daylight*2.7;scene.background.set(state.rain?'#819893':daylight<.3?'#596a72':'#a9cdb5');scene.fog.color.copy(scene.background);sun.color.set(daylight<.3?'#8297c0':'#fff0ce');}

const keys={};let yaw=0,camPitch=.38,drag=null,walkCycle=0;
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact();if(e.key==='Escape')document.querySelector('#modalRoot').innerHTML=''});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.clientX>innerWidth*.42){drag={id:e.pointerId,x:e.clientX,y:e.clientY,kind:'look'};canvas.setPointerCapture(e.pointerId)}else{drag={id:e.pointerId,x:e.clientX,y:e.clientY,kind:'move'};canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(drag.kind==='look'){yaw-=dx*.006;camPitch=Math.max(.12,Math.min(.7,camPitch+dy*.003))}else{keys.touchX=Math.max(-1,Math.min(1,dx/45));keys.touchY=Math.max(-1,Math.min(1,dy/45))}});
function stopPointer(e){if(drag?.id===e.pointerId){drag=null;keys.touchX=0;keys.touchY=0}}
canvas.addEventListener('pointerup',stopPointer);canvas.addEventListener('pointercancel',stopPointer);
const quickMap={cook:()=>openActivity('cook'),care:()=>openActivity('care'),homework:()=>action('homework'),work:()=>openActivity('workdesk'),family:()=>openActivity('family'),wardrobe};
menus.workdesk={eyebrow:'A LITTLE EXTRA INCOME',title:'Ways to earn a little',desc:'Help out around town or sell the kuih you made at home.',options:[['🧺','Part-time at the kedai','A few hours helping at Pasar Mini','work'],['🍡','Sell homemade kuih','Share your cooking with the neighbours','sell'],['📱','Online little business','Package orders from home','sell']]};
document.querySelectorAll('.quick-actions button').forEach(b=>b.onclick=()=>quickMap[b.dataset.action]?.());
document.querySelector('#prompt').onclick=interact;document.querySelector('#mapButton').onclick=showMap;document.querySelector('#bankButton').onclick=()=>openActivity('bank');
// A light drizzle comes and goes with the town's tropical afternoon weather.
const rainGeo=new THREE.BufferGeometry(),rainCount=420,rainPositions=new Float32Array(rainCount*3);for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*60;rainPositions[i*3+1]=Math.random()*18;rainPositions[i*3+2]=(Math.random()-.5)*55}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:'#d8ebef',size:.07,transparent:true,opacity:.7}));rain.visible=false;scene.add(rain);
let elapsed=0,needTick=0,last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;
 if(!document.querySelector('#modalRoot').innerHTML){let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);forward-=keys.touchY||0;side+=keys.touchX||0;let len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len}const moving=len>.08;let speed=keys.shift?7.3:4.15;if(moving){const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);player.position.x+=(fx*forward+rx*side)*speed*dt;player.position.z+=(fz*forward+rz*side)*speed*dt;player.position.x=Math.max(-39,Math.min(39,player.position.x));player.position.z=Math.max(-24,Math.min(23,player.position.z));player.rotation.y=Math.atan2(fx*forward+rx*side,fz*forward+rz*side);walkCycle+=dt*(keys.shift?13:9);avatarParts.player.limbs[0].rotation.x=Math.sin(walkCycle)*.62;avatarParts.player.limbs[1].rotation.x=-Math.sin(walkCycle)*.62;avatarParts.player.limbs[2].rotation.x=-Math.sin(walkCycle)*.75;avatarParts.player.limbs[3].rotation.x=Math.sin(walkCycle)*.75;setNeeds({energy:-dt*(keys.shift?.34:.12),hunger:-dt*.055})}else{for(let p of avatarParts.player.limbs)p.rotation.x*=.8}
 }
 // Follow player with a free 360-degree orbit camera.
 const dist=8.6,target=new THREE.Vector3(player.position.x,1.15,player.position.z);const horiz=dist*Math.cos(camPitch);camera.position.set(target.x+Math.sin(yaw)*horiz,target.y+Math.sin(camPitch)*dist,target.z-Math.cos(yaw)*horiz);camera.lookAt(target);
 updateTarget();child.position.x=1.7+Math.sin(elapsed*.65)*.22;child.position.z=1.8+Math.cos(elapsed*.65)*.22;child.rotation.y=Math.sin(elapsed*.7)*.4;child.children.forEach((p,i)=>{if(p.geometry?.type==='SphereGeometry')p.position.y+=Math.sin(elapsed*2+i)*.001});
 state.clock+=dt*.04;if(state.clock>=24){state.clock-=24;state.day++;if(state.day%7===0){let bill=42;if(state.cash>=bill){state.cash-=bill;toast('Weekly home bills paid · RM 42')}else toast('A little reminder: home bills of RM 42 are due.');} }if(Math.floor(elapsed/55)!==Math.floor((elapsed-dt)/55)){state.rain=!state.rain;rain.visible=state.rain;document.querySelector('#weather').textContent=state.rain?'LIGHT RAIN':'SUNNY';toast(state.rain?'A tropical shower is passing by.':'The sun is out again!')}
 if(state.rain){let a=rainGeo.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]-=dt*13;if(a[i]<0)a[i]=17}rainGeo.attributes.position.needsUpdate=true}
 needTick+=dt;if(needTick>5){needTick=0;setNeeds({hunger:-.35,energy:-.16});refreshUI()}if(Math.floor(elapsed*2)%2===0)setClockLighting();renderer.render(scene,camera);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
refreshUI();setClockLighting();requestAnimationFrame(frame);setTimeout(()=>document.querySelector('#loading').classList.add('done'),1200);

