import { clamp } from './engine.js';

export function createInput({zone,stick,thumb,boost,fire,onPause,onCycle,onFire,isActive,onGesture}){
  const state={x:0,brake:0,boost:false,fire:false};const keys=new Set();let pointer=null,anchor={x:0,y:0};const held={boost:null,fire:null};
  function reset(){pointer=null;held.boost=null;held.fire=null;keys.clear();state.x=0;state.brake=0;state.boost=false;state.fire=false;zone.classList.remove('engaged');stick.style.left='';stick.style.top='';stick.style.bottom='';thumb.style.transform='';boost.classList.remove('active');}
  zone.addEventListener('pointerdown',e=>{if(!isActive()||pointer!==null)return;e.preventDefault();onGesture();pointer=e.pointerId;zone.setPointerCapture(pointer);const box=zone.getBoundingClientRect();anchor={x:e.clientX-box.left,y:e.clientY-box.top};stick.style.left=`${anchor.x-56}px`;stick.style.top=`${anchor.y-56}px`;stick.style.bottom='auto';zone.classList.add('engaged');});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;e.preventDefault();const box=zone.getBoundingClientRect();let x=e.clientX-box.left-anchor.x,y=e.clientY-box.top-anchor.y;const length=Math.hypot(x,y);if(length>48){x*=48/length;y*=48/length;}thumb.style.transform=`translate(${x}px,${y}px)`;state.x=Math.abs(x)<4?0:clamp(x/42,-1,1);state.brake=clamp((y-10)/32,0,1);});
  const release=e=>{if(e.pointerId!==pointer)return;pointer=null;state.x=0;state.brake=0;zone.classList.remove('engaged');stick.style.left='';stick.style.top='';stick.style.bottom='';thumb.style.transform='';};
  for(const type of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(type,release);
  for(const [name,element] of Object.entries({boost,fire})){
    element.addEventListener('pointerdown',e=>{if(!isActive())return;e.preventDefault();onGesture();held[name]=e.pointerId;element.setPointerCapture(e.pointerId);state[name]=true;element.classList.add('active');if(name==='fire')onFire();});
    const end=e=>{if(held[name]!==e.pointerId)return;held[name]=null;state[name]=false;element.classList.remove('active');};for(const type of['pointerup','pointercancel','lostpointercapture'])element.addEventListener(type,end);
    element.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&isActive()){e.preventDefault();state[name]=true;onGesture();if(name==='fire'&&!e.repeat)onFire();}});element.addEventListener('keyup',()=>{state[name]=false;});element.addEventListener('blur',()=>{if(held[name]===null)state[name]=false;});
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){onPause();return;}if(!isActive()||e.target.closest('button,a,input'))return;const allowed=['ArrowLeft','ArrowRight','ArrowDown','a','d','s',' ','Shift','e'];if(!allowed.includes(e.key))return;e.preventDefault();onGesture();keys.add(e.key);if(e.key==='e'&&!e.repeat)onCycle();if(e.key===' '&&!e.repeat)onFire();});
  document.addEventListener('keyup',e=>keys.delete(e.key));
  function read(){return{x:pointer===null?Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a')):state.x,brake:Math.max(state.brake,Number(keys.has('ArrowDown')||keys.has('s'))),boost:state.boost||keys.has('Shift'),fire:state.fire||keys.has(' ')};}
  return{read,reset};
}
