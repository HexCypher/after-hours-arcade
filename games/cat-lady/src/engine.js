export const VERSION = 1;
export const MAX_FOOD = 4;
export const CAPACITY = 2;
export const WINGS = [
  { name: 'The forgotten hallway', subtitle: 'Behind every pile, a small heartbeat.', label: 'THE GROUND FLOOR', size: 15, seed: 419, decay: .29, palette: 'hall' },
  { name: 'The overgrown pantry', subtitle: 'The cupboards are full. The bowls are empty.', label: 'THE EAST WING', size: 17, seed: 723, decay: .32, palette: 'pantry' },
  { name: 'The quiet attic', subtitle: 'Even up here, someone is still waiting.', label: 'UNDER THE EAVES', size: 19, seed: 998, decay: .34, palette: 'attic' },
];
export const CATS = [
  { name: 'Miso', color: '#d99b5b', light: '#f4d09a', trait: 'A tiny engine with a very loud purr.', pet: 'Miso folds into your hand. The purring starts immediately.' },
  { name: 'Button', color: '#626b7a', light: '#d7d5c6', trait: 'Small paws. Enormous opinions.', pet: 'Button headbutts your hand, then demands another turn.' },
  { name: 'Clover', color: '#e8dcca', light: '#faf0d9', trait: 'Sunbeam enthusiast. Shy at first.', pet: 'Clover closes her eyes. For a moment, everything is alright.' },
  { name: 'Pickle', color: '#9a8979', light: '#e1c5a0', trait: 'Has never met a box he did not love.', pet: 'Pickle rolls over, all paws and absolutely no dignity.' },
  { name: 'Fig', color: '#494b57', light: '#b7b4b6', trait: 'A little shadow who follows you home.', pet: 'Fig presses against your ankle. You are her person now.' },
  { name: 'Peaches', color: '#d99275', light: '#f8d7b7', trait: 'Expert biscuit maker. Amateur menace.', pet: 'Peaches kneads your cardigan with the utmost concentration.' },
  { name: 'Mochi', color: '#d6d9d2', light: '#f5efd8', trait: 'Perfectly round. Perfectly content.', pet: 'Mochi flops sideways. This is clearly your problem now.' },
  { name: 'Cricket', color: '#7f8074', light: '#d5ceb6', trait: 'Always has something to say.', pet: 'Cricket chirps a whole conversation. You agree with all of it.' },
  { name: 'Juniper', color: '#b27a4b', light: '#eaca98', trait: 'The oldest soul in the house.', pet: 'Juniper settles beside you, as if she has always been there.' },
];
export const key = (x,y) => `${x},${y}`;
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
function rng(seed){return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};}
export function tileAt(room,x,y){return room.tiles[Math.floor(y)]?.[Math.floor(x)]??'#';}
export function walkable(room,x,y){return '.DS'.includes(tileAt(room,x,y));}
export function pathfind(room,from,to,allowClutter=false){
  const start={x:Math.floor(from.x),y:Math.floor(from.y)},end={x:Math.floor(to.x),y:Math.floor(to.y)};
  const queue=[start],prev=new Map([[key(start.x,start.y),null]]);
  for(let i=0;i<queue.length;i++){const p=queue[i];if(p.x===end.x&&p.y===end.y){const result=[];let current=p;while(current){result.push({x:current.x+.5,y:current.y+.5});current=prev.get(key(current.x,current.y));}return result.reverse().slice(1);}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(!prev.has(k)&&(walkable(room,x,y)||(allowClutter&&tileAt(room,x,y)==='J'))){prev.set(k,p);queue.push({x,y});}}
  }return null;
}
function makeWing(index){
  const config=WINGS[index],n=config.size,random=rng(config.seed),tiles=Array.from({length:n},()=>Array(n).fill('#'));
  const stack=[[1,1]];tiles[1][1]='.';
  while(stack.length){const[x,y]=stack.at(-1);const dirs=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>x+dx>0&&x+dx<n-1&&y+dy>0&&y+dy<n-1&&tiles[y+dy][x+dx]==='#');if(!dirs.length){stack.pop();continue;}const[dx,dy]=dirs[Math.floor(random()*dirs.length)];tiles[y+dy/2][x+dx/2]='.';tiles[y+dy][x+dx]='.';stack.push([x+dx,y+dy]);}
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)if(tiles[y][x]==='#'&&random()<.13&&((tiles[y][x-1]==='.'&&tiles[y][x+1]==='.')||(tiles[y-1][x]==='.'&&tiles[y+1][x]==='.')))tiles[y][x]='.';
  for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)tiles[y][x]='.';
  tiles[1][1]='D';
  const room={id:index,size:n,tiles,entrance:{x:1.5,y:1.5},cats:[],food:[],clutter:{},revealed:[],elapsed:0};
  const floors=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++)if(tiles[y][x]==='.')floors.push({x:x+.5,y:y+.5,d:pathfind(room,room.entrance,{x,y}).length});
  floors.sort((a,b)=>a.d-b.d);const used=[];
  for(let c=0;c<3;c++){const target=Math.floor(floors.length*[.20,.55,.94][c]);const choices=floors.slice(target).concat(floors.slice(0,target).reverse());const spot=choices.find(p=>distance(p,room.entrance)>4&&used.every(q=>distance(p,q)>4))||choices[0];used.push(spot);room.cats.push({id:index*3+c,x:spot.x,y:spot.y,hunger:100-c*7,status:'waiting',discovered:false});}
  for(let f=0;f<3;f++){const spot=floors[Math.floor(floors.length*[.13,.4,.73][f])];if(!used.some(p=>distance(p,spot)<1)){room.food.push({x:spot.x,y:spot.y,taken:false});used.push(spot);}}
  for(let c=0;c<5+index;c++){const spot=floors[Math.floor(floors.length*(.15+c*.11))];if(distance(spot,room.entrance)>4&&!used.some(p=>distance(p,spot)<1.5)){const x=Math.floor(spot.x),y=Math.floor(spot.y);tiles[y][x]='J';room.clutter[key(x,y)]=2+index;}}
  return room;
}
function makeHome(){const n=11,tiles=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>(x===0||y===0||x===n-1||y===n-1)?'#':'.'));for(const[x,y]of[[1,2],[1,3],[1,4],[2,2],[2,3],[2,4],[3,1],[4,1],[6,1],[7,1],[8,1],[2,8],[3,8],[8,7],[8,8]])tiles[y][x]='#';tiles[2][8]='D';tiles[7][1]='S';return{id:'home',size:n,tiles,entrance:{x:5.5,y:6.5},cats:[],food:[],clutter:{},revealed:[],elapsed:0};}
export function createGame(){const game={version:VERSION,scene:'home',player:{x:5.5,y:6.5,facing:1},rooms:WINGS.map((_,i)=>makeWing(i)),home:makeHome(),food:MAX_FOOD,carrying:[],safe:[],pets:{},unlocked:0,steps:0,cleared:0,phase:'playing',message:'',event:0};reveal(game);return game;}
export function currentRoom(game){return game.scene==='home'?game.home:game.rooms[game.scene];}
export function say(game,message,type='note'){game.message=message;game.event++;game.eventType=type;}
export function reveal(game){const room=currentRoom(game),seen=new Set(room.revealed);for(let y=Math.max(0,Math.floor(game.player.y)-4);y<Math.min(room.size,game.player.y+5);y++)for(let x=Math.max(0,Math.floor(game.player.x)-4);x<Math.min(room.size,game.player.x+5);x++)if(distance(game.player,{x:x+.5,y:y+.5})<4.8||game.scene==='home')seen.add(key(x,y));room.revealed=[...seen];for(const cat of room.cats)if(distance(game.player,cat)<3.6)cat.discovered=true;}
export function movePlayer(game,dx,dy,dt){if(game.phase!=='playing')return;const room=currentRoom(game),p=game.player,length=Math.hypot(dx,dy);if(!length)return;const step=Math.min(dt,.05)*2.65/length,r=.19,can=(x,y)=>[[-r,-r],[r,-r],[-r,r],[r,r]].every(([a,b])=>walkable(room,x+a,y+b));if(can(p.x+dx*step,p.y))p.x+=dx*step;if(can(p.x,p.y+dy*step))p.y+=dy*step;if(dx-dy)p.facing=dx-dy>0?1:-1;game.steps+=step;reveal(game);}
export function tick(game,dt){if(game.phase!=='playing'||game.scene==='home')return;const room=currentRoom(game);room.elapsed+=dt;for(const cat of room.cats)if(cat.status==='waiting'){cat.hunger=Math.max(0,cat.hunger-WINGS[game.scene].decay*dt);if(cat.hunger<=0){game.phase='failed';say(game,`${CATS[cat.id].name} ran out of time. Try this wing again.`,'failed');return;}}}
export function enterWing(game,index){if(!Number.isInteger(index)||index<0||index>=WINGS.length||index>game.unlocked||game.scene!=='home'||game.phase!=='playing')return false;game.scene=index;game.player={...game.rooms[index].entrance,facing:1};reveal(game);say(game,'Listen closely. Press Q to follow the nearest meow.','door');return true;}
export function returnHome(game){if(game.scene==='home')return;const room=currentRoom(game),passengers=[...game.carrying];for(const id of passengers){if(!game.safe.includes(id))game.safe.push(id);room.cats.find(c=>c.id===id).status='safe';}game.carrying=[];if(room.cats.every(c=>c.status==='safe'))game.unlocked=Math.min(2,Math.max(game.unlocked,game.scene+1));game.scene='home';game.player={x:7.5,y:3.5,facing:-1};game.food=MAX_FOOD;game.phase=game.safe.length===CATS.length?'won':'playing';reveal(game);say(game,passengers.length?`${passengers.map(id=>CATS[id].name).join(' & ')} ${passengers.length===1?'is':'are'} home. Bowls full. Safe at last.`:'Home again. Your food bag is restocked.','home');}
export function homeCatPosition(game,id,time=0){const index=game.safe.indexOf(id),spots=[[4.5,5.5],[6.5,6.5],[3.5,6.5],[6.5,4.5],[4.5,7.5],[7.5,5.5],[5.5,4.5],[6.5,8.5],[3.5,5.5]],[x,y]=spots[Math.max(0,index)%spots.length];return{x:x+Math.sin(time*.35+id*3)*.24,y:y+Math.cos(time*.28+id)*.2};}
export function reachable(room,from,to){const steps=Math.ceil(distance(from,to)*10);for(let i=1;i<=steps;i++){const t=i/steps;if(!walkable(room,from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t))return false;}return true;}
export function nearCat(game,range=1.6){if(game.scene==='home')return null;const room=currentRoom(game);return room.cats.filter(c=>c.status==='waiting'&&distance(game.player,c)<range&&reachable(room,game.player,c)).sort((a,b)=>distance(game.player,a)-distance(game.player,b))[0]||null;}
export function contextAction(game){const room=currentRoom(game),p=game.player;if(game.scene==='home'){for(const id of game.safe)if(distance(p,homeCatPosition(game,id))<1.1)return{type:'pet',id,label:`Pet ${CATS[id].name}`};if(distance(p,{x:8.5,y:2.5})<1.5)return{type:'wings',label:'Explore the house'};if(distance(p,{x:1.5,y:7.5})<1.5)return{type:'restock',label:'Refill the food bag'};return null;}
  const cat=nearCat(game);if(cat)return{type:'rescue',id:cat.id,label:game.carrying.length<CAPACITY?`Rescue ${CATS[cat.id].name}`:`Arms full · F to feed ${CATS[cat.id].name}`};
  if(distance(p,room.entrance)<1.3)return{type:'home',label:game.carrying.length?'Bring your cats home':'Return to the sanctuary'};
  for(const food of room.food)if(!food.taken&&distance(p,food)<1.3&&reachable(room,p,food))return{type:'food',food,label:'Collect cat food'};
  const candidates=[];for(let y=Math.floor(p.y)-1;y<=Math.floor(p.y)+1;y++)for(let x=Math.floor(p.x)-1;x<=Math.floor(p.x)+1;x++)if(tileAt(room,x,y)==='J'&&distance(p,{x:x+.5,y:y+.5})<1.55)candidates.push({x,y});
  if(candidates.length){candidates.sort((a,b)=>distance(p,{x:a.x+.5,y:a.y+.5})-distance(p,{x:b.x+.5,y:b.y+.5}));const{x,y}=candidates[0];return{type:'clear',x,y,label:`Clear a path · ${room.clutter[key(x,y)]} pulls`};}return null;
}
export function petCat(game,id){if(!game.safe.includes(id))return false;game.pets[id]=(game.pets[id]||0)+1;say(game,CATS[id].pet,'pet');return true;}
export function interact(game){if(game.phase!=='playing')return null;const action=contextAction(game);if(!action)return null;const room=currentRoom(game);
  if(action.type==='rescue'){if(game.carrying.length>=CAPACITY){say(game,'Your arms are full. Take these two home, or press F to leave food.');return action;}const cat=room.cats.find(c=>c.id===action.id);cat.status='carried';game.carrying.push(cat.id);say(game,`${CATS[cat.id].name} is safe in your arms. Follow the mint trail home.`,'rescue');}
  else if(action.type==='home')returnHome(game);
  else if(action.type==='clear'){const k=key(action.x,action.y);room.clutter[k]--;if(room.clutter[k]<=0){room.tiles[action.y][action.x]='.';delete room.clutter[k];game.cleared++;say(game,'One less pile. One more way through.','clear');}else say(game,'It shifts a little. Keep pulling.','pull');}
  else if(action.type==='food'){if(game.food>=MAX_FOOD)say(game,'Your food bag is full. Leave this tin for later.');else{action.food.taken=true;game.food=Math.min(MAX_FOOD,game.food+2);say(game,'Found a couple of tins. Someone will be grateful.','food');}}
  else if(action.type==='restock'){game.food=MAX_FOOD;say(game,'Four tins, a deep breath, and a little more courage.','food');}
  else if(action.type==='pet')petCat(game,action.id);
  return action;
}
export function feedCat(game){if(game.phase!=='playing')return false;const cat=nearCat(game,2);if(!cat){say(game,game.scene==='home'?'Everyone here has a full bowl.':'Get close to a waiting cat to leave some food.');return false;}if(!game.food){say(game,'No tins left. Look for food, or restock at home.');return false;}if(cat.hunger>95){say(game,`${CATS[cat.id].name} has enough food for now.`);return false;}game.food--;cat.hunger=Math.min(100,cat.hunger+45);say(game,`${CATS[cat.id].name} eats gratefully. You bought a little more time.`,'food');return true;}
export function listen(game){if(game.scene==='home'){say(game,game.safe.length?'A chorus of contented purrs. This corner is yours.':'A faint meow drifts through the doorway to the northeast.');return null;}const cat=currentRoom(game).cats.filter(c=>c.status==='waiting').sort((a,b)=>distance(game.player,a)-distance(game.player,b))[0];if(!cat){say(game,game.carrying.length?'No more meows. Time to bring your passengers home.':'This wing is quiet. Everyone here is safe.');return null;}const dx=cat.x-game.player.x,dy=cat.y-game.player.y,sx=dx-dy,sy=dx+dy;const direction=Math.abs(sx)>Math.abs(sy)*1.8?(sx>0?'right':'left'):Math.abs(sy)>Math.abs(sx)*1.8?(sy>0?'below you':'above you'):`${sy>0?'lower':'upper'} ${sx>0?'right':'left'}`;say(game,`A ${cat.hunger<30?'weak':'small'} meow, ${direction}. ${distance(game.player,cat)<5?'Very close.':'Keep looking.'}`,'meow');cat.discovered=true;return cat;}
export function retryWing(game){if(game.scene==='home')return;const index=game.scene,fresh=makeWing(index);for(const cat of fresh.cats)if(game.safe.includes(cat.id))cat.status='safe';game.rooms[index]=fresh;game.carrying=[];game.food=MAX_FOOD;game.player={...fresh.entrance,facing:1};game.phase='playing';reveal(game);say(game,'A fresh start. Your cats at home are still safe.','door');}
export function serialize(game){return JSON.stringify({version:VERSION,scene:game.scene,player:game.player,food:game.food,carrying:game.carrying,safe:game.safe,pets:game.pets,unlocked:game.unlocked,steps:game.steps,cleared:game.cleared,phase:game.phase,rooms:game.rooms.map(r=>({tiles:r.tiles,cats:r.cats,food:r.food,clutter:r.clutter,revealed:r.revealed,elapsed:r.elapsed}))});}
export function restore(raw){try{const data=JSON.parse(raw);if(data.version!==VERSION||!Array.isArray(data.rooms)||data.rooms.length!==3)return null;const game=createGame(),validIds=a=>Array.isArray(a)&&a.every(id=>Number.isInteger(id)&&id>=0&&id<9)&&new Set(a).size===a.length;if(!validIds(data.safe)||!validIds(data.carrying)||data.carrying.length>2||data.safe.some(id=>data.carrying.includes(id)))return null;
  if(!(data.scene==='home'||Number.isInteger(data.scene)&&data.scene>=0&&data.scene<3)||!['playing','failed','won'].includes(data.phase)||!Number.isInteger(data.unlocked)||data.unlocked<0||data.unlocked>2||!Number.isInteger(data.food)||data.food<0||data.food>MAX_FOOD)return null;
  for(let i=0;i<3;i++){const r=data.rooms[i],original=game.rooms[i],n=original.size;if(!Array.isArray(r.tiles)||r.tiles.length!==n||r.tiles.some(row=>!Array.isArray(row)||row.length!==n||row.some(t=>!['#','.','J','D'].includes(t))))return null;if(!Array.isArray(r.cats)||r.cats.length!==3||r.cats.some((c,j)=>c.id!==i*3+j||c.x!==original.cats[j].x||c.y!==original.cats[j].y||!Number.isFinite(c.hunger)||c.hunger<0||c.hunger>100||!['waiting','carried','safe'].includes(c.status)||((c.status==='safe')!==data.safe.includes(c.id))||((c.status==='carried')!==data.carrying.includes(c.id))))return null;
    if(!Array.isArray(r.food)||r.food.length!==original.food.length||r.food.some((f,j)=>f.x!==original.food[j].x||f.y!==original.food[j].y||typeof f.taken!=='boolean')||!Array.isArray(r.revealed)||r.revealed.length>n*n||r.revealed.some(k=>typeof k!=='string'||!/^\d+,\d+$/.test(k))||!Number.isFinite(r.elapsed)||r.elapsed<0||!r.clutter||typeof r.clutter!=='object')return null;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const t=r.tiles[y][x],o=original.tiles[y][x];if(t!==o&&!(o==='J'&&t==='.'))return null;if(t==='J'&&(!Number.isInteger(r.clutter[key(x,y)])||r.clutter[key(x,y)]<1||r.clutter[key(x,y)]>2+i))return null;}Object.assign(original,r);}
  Object.assign(game,{scene:data.scene,player:data.player,food:data.food,carrying:data.carrying,safe:data.safe,unlocked:data.unlocked,phase:data.phase,pets:{},steps:Number.isFinite(data.steps)?data.steps:0,cleared:Number.isInteger(data.cleared)?data.cleared:0});for(const id of game.safe)if(Number.isInteger(data.pets?.[id])&&data.pets[id]>=0)game.pets[id]=data.pets[id];
  if(!game.player||!Number.isFinite(game.player.x)||!Number.isFinite(game.player.y)||!walkable(currentRoom(game),game.player.x,game.player.y)||game.scene==='home'&&game.carrying.length||game.scene!=='home'&&(game.scene>game.unlocked||game.carrying.some(id=>Math.floor(id/3)!==game.scene))||game.phase==='won'&&game.safe.length!==9)return null;
  reveal(game);return game;
}catch{return null;}}
