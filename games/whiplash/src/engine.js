export const VERSION=1;
export const LANES=[-1.5,-.5,.5,1.5];
export const ROUTES=[
  {id:'dry-county',name:'Dry County Run',tag:'ARIZONA · LATE AFTERNOON',description:'Open desert. Long straights. A rough introduction to the circuit.',length:4600,difficulty:1,cost:0,theme:'desert',reward:420},
  {id:'red-rock',name:'Red Rock Revenge',tag:'CANYON COUNTRY · SUNSET',description:'Sweeping bends, faster rivals, and very little forgiveness.',length:5400,difficulty:1.35,cost:650,theme:'sunset',reward:650},
  {id:'midnight',name:'Midnight Freight',tag:'BORDER HIGHWAY · AFTER DARK',description:'Neon truck stops and the meanest drivers on the road.',length:6200,difficulty:1.7,cost:1200,theme:'night',reward:900},
];
export const UPGRADES={engine:{name:'Engine tune',description:'Higher top speed and stronger acceleration.',cost:300},tires:{name:'Road grip',description:'Sharper steering and quicker recovery from a shove.',cost:250},armor:{name:'Steel reinforcement',description:'Takes the sting out of collisions and weapons.',cost:325}};
export const WEAPONS={oil:{name:'Oil slick',action:'DROP OIL',ammo:4,cost:0},bolts:{name:'Bolt cannon',action:'FIRE BOLTS',ammo:7,cost:450},smoke:{name:'Smoke screen',action:'SMOKE',ammo:3,cost:350}};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function newProfile(){return{version:VERSION,money:250,condition:100,upgrades:{engine:0,tires:0,armor:0},weapons:['oil'],equipped:'oil',routes:[0],completed:[],races:0,best:{},sound:false,tutorial:false};}
export function restoreProfile(raw){
  const p=newProfile();if(!raw||raw.version!==VERSION)return p;
  const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!integer(raw.money,10000000)||!Number.isFinite(raw.condition)||raw.condition<0||raw.condition>100)return p;
  if(!raw.upgrades||Object.keys(UPGRADES).some(k=>!integer(raw.upgrades[k],3)))return p;
  if(!Array.isArray(raw.weapons)||raw.weapons.some(w=>!Object.hasOwn(WEAPONS,w))||!raw.weapons.includes('oil'))return p;
  if(!Array.isArray(raw.routes)||raw.routes.some(r=>!integer(r,2))||!raw.routes.includes(0))return p;
  p.money=raw.money;p.condition=raw.condition;p.upgrades=Object.fromEntries(Object.keys(UPGRADES).map(k=>[k,raw.upgrades[k]]));p.weapons=[...new Set(raw.weapons)];p.equipped=p.weapons.includes(raw.equipped)?raw.equipped:'oil';p.routes=[...new Set(raw.routes)];
  p.completed=Array.isArray(raw.completed)?[...new Set(raw.completed.filter(v=>integer(v,2)))]:[];p.races=integer(raw.races,1000000)?raw.races:0;
  for(const r of ROUTES)if(integer(raw.best?.[r.id],6)&&raw.best[r.id]>0)p.best[r.id]=raw.best[r.id];
  p.sound=raw.sound===true;p.tutorial=raw.tutorial===true;return p;
}
export function price(p,type,key){if(type==='repair')return Math.ceil((100-p.condition)*2);if(type==='upgrade')return Object.hasOwn(UPGRADES,key)?UPGRADES[key].cost*(p.upgrades[key]+1):Infinity;if(type==='weapon')return Object.hasOwn(WEAPONS,key)?WEAPONS[key].cost:Infinity;if(type==='route')return ROUTES[key]?.cost??Infinity;return Infinity;}
export function purchase(p,type,key){
  const cost=price(p,type,key);if(!Number.isFinite(cost)||cost>p.money||cost<=0)return false;
  if(type==='upgrade'){if(p.upgrades[key]>=3)return false;p.upgrades[key]++;}
  else if(type==='weapon'){if(p.weapons.includes(key))return false;p.weapons.push(key);p.equipped=key;}
  else if(type==='route'){if(p.routes.includes(Number(key))||!p.completed.includes(Number(key)-1))return false;p.routes.push(Number(key));}
  else if(type==='repair')p.condition=100;else return false;
  p.money-=cost;return true;
}
function random(r){r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;return r.seed/4294967296;}
export function roadCurve(z,route=0){return Math.sin(z/440)*(.28+route*.13)+Math.sin(z/930)*.16;}
export function createRace(profile,routeIndex=0,seed=Date.now()){
  const route=ROUTES[routeIndex]??ROUTES[0],names=['IRON MAE','DUSTY','SIDEWINDER','BIG TEX','GHOST'];
  const r={routeIndex:ROUTES.indexOf(route),route,seed:seed>>>0,status:'countdown',countdown:3,time:0,distance:0,speed:0,x:-.5,vx:0,hp:Math.max(55,profile.condition),boost:100,boosting:false,weapon:profile.equipped,ammo:Object.fromEntries(profile.weapons.map(w=>[w,WEAPONS[w].ammo])),upgrades:{...profile.upgrades},weapons:[...profile.weapons],actors:[],hazards:[],projectiles:[],particles:[],events:[],spawnIn:1.5,cooldown:0,hitTimer:0,slow:0,smoke:0,flash:0,message:'',messageTime:0,overtakes:0,nearMisses:0,takedowns:0,result:null,paid:false,nextId:10};
  names.forEach((name,i)=>r.actors.push({id:i,name,kind:'rival',style:['rammer','blocker','gunner','rammer','blocker'][i],x:LANES[i%4],z:20+i*24,speed:0,base:31+i*.4+route.difficulty*1.2,maxHp:65,hp:65,attack:4+i*2,hitTimer:0,disabled:0,passed:false,finishedAt:null,color:i%5}));
  return r;
}
function event(r,text,type='info'){r.message=text;r.messageTime=2.2;r.events.push({type,text});}
function particle(r,x,z,type){for(let i=0;i<5;i++)r.particles.push({x:x+(random(r)-.5)*.2,z:z+(random(r)-.5)*4,life:.4+random(r)*.4,type});}
export function useWeapon(r){
  if(r.status!=='racing'||r.cooldown>0||!(r.ammo[r.weapon]>0))return false;
  r.ammo[r.weapon]--;r.cooldown=r.weapon==='bolts'?.42:1.5;
  if(r.weapon==='oil'){r.hazards.push({x:r.x,z:r.distance-9,type:'oil',owner:'player',life:12,used:[]});event(r,'OIL DOWN','weapon');}
  if(r.weapon==='bolts'){r.projectiles.push({x:r.x,z:r.distance+10,speed:110,owner:'player',life:2});event(r,'BOLT CANNON','weapon');}
  if(r.weapon==='smoke'){r.smoke=5;r.hazards.push({x:r.x,z:r.distance-10,type:'smoke',owner:'player',life:5,used:[]});event(r,'SMOKE SCREEN','weapon');}
  return true;
}
export function cycleWeapon(r){const index=r.weapons.indexOf(r.weapon);r.weapon=r.weapons[(index+1)%r.weapons.length];return r.weapon;}
export function racePosition(r){return 1+r.actors.filter(a=>a.kind==='rival'&&(a.finishedAt!==null||a.z>r.distance)).length;}
function hurtPlayer(r,amount,push=0){if(r.hitTimer>0)return;r.hp=Math.max(0,r.hp-amount*(1-r.upgrades.armor*.17));r.vx+=push;r.speed*=.88;r.hitTimer=.85;r.flash=.22;particle(r,r.x,r.distance,'spark');r.events.push({type:'hit'});}
function hurtRival(r,a,amount){if(a.hp<=0)return;a.hp-=amount;a.hitTimer=.65;particle(r,a.x,a.z,'spark');if(a.hp<=0){a.disabled=5;a.speed=8;r.takedowns++;event(r,`${a.name} SPUN OUT`,'takedown');}}
export function stepRace(r,input,dt){
  if(!['countdown','racing'].includes(r.status))return;
  dt=clamp(Number.isFinite(dt)?dt:0,0,.05);if(r.status==='countdown'){r.countdown-=dt;if(r.countdown<=0){r.status='racing';event(r,'KEEP IT IN ONE PIECE');}return;}
  r.time+=dt;r.cooldown=Math.max(0,r.cooldown-dt);r.hitTimer=Math.max(0,r.hitTimer-dt);r.flash=Math.max(0,r.flash-dt);r.slow=Math.max(0,r.slow-dt);r.smoke=Math.max(0,r.smoke-dt);r.messageTime=Math.max(0,r.messageTime-dt);
  const steering=clamp(Number(input.x)||0,-1,1),brake=clamp(Number(input.brake)||0,0,1),offroad=Math.abs(r.x)>1.96;
  r.boosting=!!input.boost&&r.boost>1&&!offroad&&brake<.3;
  const top=35+r.upgrades.engine*3.3,target=(top+(r.boosting?16:0))*(1-brake*.78)*(offroad?.55:1)*(r.slow>0?.67:1);
  r.speed+=(target-r.speed)*dt*(target>r.speed?.48+r.upgrades.engine*.055:1.7);
  r.boost=clamp(r.boost+dt*(r.boosting?-29:5.5),0,100);
  const grip=3.6+r.upgrades.tires*.8;
  r.vx+=(steering*(1.8+r.upgrades.tires*.17)*(0.35+r.speed/55)-r.vx)*dt*grip;
  r.x=clamp(r.x+r.vx*dt-roadCurve(r.distance,r.routeIndex)*r.speed*.0017*dt,-2.65,2.65);
  if(offroad){r.hp=Math.max(0,r.hp-dt*(Math.abs(r.x)>2.4?3.5:1.3));if(r.messageTime===0)event(r,'SHOULDER — GET BACK ON THE ROAD');}
  r.distance+=r.speed*dt;
  if(input.fire)useWeapon(r);
  for(const a of r.actors){
    a.hitTimer=Math.max(0,a.hitTimer-dt);a.disabled=Math.max(0,a.disabled-dt);const dz=a.z-r.distance;
    if(a.kind==='rival'){
      if(a.finishedAt!==null){a.z+=a.speed*dt;continue;}
      if(a.hp<=0&&a.disabled===0)a.hp=45;
      a.attack-=dt;
      let laneTarget=LANES[a.id%4],aiSpeed=a.base+Math.sin(r.time*.45+a.id)*2;
      if(a.disabled>0)aiSpeed=10;
      else if(r.smoke<=0){
        if(a.style==='blocker'&&dz>10&&dz<65){laneTarget=r.x;aiSpeed=r.speed+1;}
        if(a.style==='rammer'&&Math.abs(dz)<23){laneTarget=r.x;aiSpeed=r.speed+(dz<0?4:-1.2);}
        if(a.style==='gunner'&&dz>18&&dz<100&&a.attack<=0){r.hazards.push({x:a.x,z:a.z-8,type:'oil',owner:a.id,life:12,used:[]});a.attack=9+random(r)*4;event(r,`${a.name} DROPPED OIL`,'warning');}
      }
      a.x+=(clamp(laneTarget,-1.65,1.65)-a.x)*dt*(a.style==='rammer'?.9:.55)*r.route.difficulty;
      a.speed+=(aiSpeed-a.speed)*dt*.6;
      if(a.disabled>0)a.x=clamp(a.x+Math.sin(r.time*4+a.id)*dt*.5,-2.2,2.2);
    }
    a.z+=a.speed*dt;
    if(a.kind==='rival'&&a.z>=r.route.length&&a.finishedAt===null)a.finishedAt=r.time;
    const gap=a.z-r.distance,side=Math.abs(a.x-r.x),collisionLength=a.kind==='rival'?11:8;
    if(Math.abs(gap)<collisionLength&&side<(a.kind==='rival'?.55:.45)){
      if(r.hitTimer<=0){hurtPlayer(r,a.kind==='rival'?7:9,(r.x>=a.x?1:-1)*1.5);if(a.kind==='rival'&&a.hitTimer<=0)hurtRival(r,a,r.boosting?34:18);a.x=clamp(a.x+(a.x>=r.x?1:-1)*.22,-2.4,2.4);}
    }
    if(gap<-12&&!a.passed){a.passed=true;if(a.kind==='traffic'&&side>.45&&side<.95){r.nearMisses++;event(r,'CLOSE CALL +$15','bonus');}else if(a.kind==='rival'){r.overtakes++;event(r,`${a.name} IN THE MIRRORS`);}}
  }
  r.spawnIn-=dt;if(r.spawnIn<=0){r.spawnIn=2.8+random(r)*2.5;const x=LANES[Math.floor(random(r)*4)],z=r.distance+240+random(r)*90;if(!r.actors.some(a=>Math.abs(a.z-z)<25&&Math.abs(a.x-x)<.6))r.actors.push({id:r.nextId++,kind:'traffic',x,z,speed:19+random(r)*9,hp:99,hitTimer:0,disabled:0,color:Math.floor(random(r)*4),passed:false});}
  r.actors=r.actors.filter(a=>a.kind==='rival'||a.z>r.distance-80);
  for(const h of r.hazards){h.life-=dt;
    if(h.owner!=='player'&&!h.used.includes('player')&&Math.abs(h.z-r.distance)<9&&Math.abs(h.x-r.x)<.48){h.used.push('player');r.slow=1.8;hurtPlayer(r,4,(random(r)>.5?1:-1)*1.9);event(r,'OIL! HOLD YOUR LINE','warning');}
    if(h.owner==='player')for(const a of r.actors.filter(a=>a.kind==='rival')){if(!h.used.includes(a.id)&&Math.abs(h.z-a.z)<10&&Math.abs(h.x-a.x)<(h.type==='smoke'?1.2:.5)){h.used.push(a.id);a.disabled=h.type==='oil'?2.8:1.5;if(h.type==='oil')hurtRival(r,a,24);}}
  }
  r.hazards=r.hazards.filter(h=>h.life>0&&h.z>r.distance-150);
  for(const p of r.projectiles){p.life-=dt;const previous=p.z;p.z+=p.speed*dt;const target=r.actors.filter(a=>a.kind==='rival'&&a.hp>0&&a.z>=previous-8&&a.z<=p.z+8&&Math.abs(a.x-p.x)<.45).sort((a,b)=>a.z-b.z)[0];if(target){hurtRival(r,target,30);p.life=0;}}
  r.projectiles=r.projectiles.filter(p=>p.life>0);
  r.particles.forEach(p=>p.life-=dt);r.particles=r.particles.filter(p=>p.life>0);
  if(r.hp<=0){r.status='wrecked';r.boosting=false;r.result=makeResult(r);}
  else if(r.distance>=r.route.length){r.status='finished';r.boosting=false;r.result=makeResult(r);}
}
function makeResult(r){const finished=r.status==='finished',position=racePosition(r),finish=finished?r.route.reward:Math.round(r.route.reward*.16*clamp(r.distance/r.route.length,0,1)),placing=finished?(6-position)*65:0,condition=finished?Math.round(r.hp*1.5):0,combat=r.takedowns*45,driving=r.nearMisses*15;return{finished,position,finish,placing,condition,combat,driving,total:finish+placing+condition+combat+driving,time:r.time,hp:Math.round(r.hp)};}
export function settleRace(profile,r){if(!r.result||r.paid)return false;r.paid=true;profile.money+=r.result.total;profile.condition=Math.max(55,Math.round(r.hp));profile.races++;if(r.result.finished){if(!profile.completed.includes(r.routeIndex))profile.completed.push(r.routeIndex);profile.best[r.route.id]=Math.min(profile.best[r.route.id]??6,r.result.position);}return true;}
