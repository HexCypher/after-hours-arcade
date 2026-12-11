import { clamp, roadCurve } from './engine.js';

const THEMES={
  desert:{sky:['#40758d','#6f9caa','#a2bdb5','#d5c9a5'],sun:'#f5d38d',far:'#7b8089',near:'#a27b70',ground:'#b98a61',shade:'#9c7056',rock:'#785d54',road:'#4c505c',stripe:'#e6d8b2',green:'#5e735d'},
  sunset:{sky:['#424d77','#8b6c8c','#cd8f8b','#f0b680'],sun:'#ffe0a1',far:'#766882',near:'#9e6d79',ground:'#ab7160',shade:'#8c5a58',rock:'#674756',road:'#494655',stripe:'#e2c5a3',green:'#505f57'},
  night:{sky:['#101a31','#192a46','#27425b','#487080'],sun:'#d2d3b3',far:'#26354c',near:'#36505b',ground:'#3c555c',shade:'#30454f',rock:'#293e4a',road:'#2b3545',stripe:'#9baeb0',green:'#294c50'},
};
const COLORS=[['#aa594d','#d98f65'],['#9b8f74','#cfbc90'],['#725f86','#ad90ae'],['#65846c','#a5b48c'],['#b0834e','#dfb776']];
export function createRenderer(canvas){
  const c=canvas.getContext('2d',{alpha:false});let width=360,height=640;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){const b=canvas.getBoundingClientRect();width=360;height=Math.max(380,Math.round(360*b.height/Math.max(1,b.width)));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;c.imageSmoothingEnabled=false;}}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function poly(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill();}
  function ellipse(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(Math.round(x),Math.round(y),Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);c.fill();}
  function truck(x,y,scale,color,light,steer=0,hp=100,time=0,player=false){
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);if(!reduced)c.rotate(clamp(steer,-1,1)*.045);
    ellipse(3,1,25,6,'#19253499');
    rect(-12,-80,24,20,color);rect(-11,-80,22,3,light);rect(-9,-75,18,7,'#1c3e52');rect(-7,-74,14,2,'#93aeb2');
    rect(-18,-59,7,24,'#101e2a');rect(11,-59,7,24,'#101e2a');
    rect(-21,-29,8,27,'#121d28');rect(13,-29,8,27,'#121d28');
    rect(-20,-27,2,23,'#46515c');rect(18,-27,2,23,'#46515c');
    rect(-16,-28,32,4,'#798992');rect(-16,-13,32,4,'#798992');rect(-8,-33,16,32,'#293a48');rect(-6,-31,3,30,'#788087');rect(3,-31,3,30,'#788087');
    ellipse(0,-18,9,7,'#132b3b');ellipse(0,-20,8,4,'#667e8b');rect(-2,-18,4,6,'#2e4252');
    rect(-17,-63,34,31,color);poly([[-17,-63],[-12,-70],[12,-70],[17,-63]],light);rect(-17,-62,4,28,light);rect(13,-62,4,28,'#203b55');
    rect(-12,-60,24,3,light);rect(-10,-54,20,11,'#243d54');rect(-8,-52,16,7,'#3b6785');rect(-6,-52,12,2,'#91a9af');rect(-1,-52,2,8,'#243e57');
    rect(-12,-39,24,2,light);rect(-12,-35,24,3,'#d4c7a7');rect(-17,-31,34,4,'#b9c5c1');
    rect(-23,-69,4,41,'#9cabb0');rect(19,-69,4,41,'#9cabb0');rect(-23,-69,2,38,'#d9d5bf');rect(21,-69,2,38,'#d9d5bf');rect(-24,-70,5,2,'#5b7583');rect(19,-70,5,2,'#5b7583');
    rect(-25,-54,6,2,'#a4b8bd');rect(19,-54,6,2,'#a4b8bd');rect(-27,-56,3,6,'#d4d5bd');rect(24,-56,3,6,'#d4d5bd');
    rect(-20,-32,5,4,'#bec5bd');rect(15,-32,5,4,'#bec5bd');
    rect(-19,-3,38,4,'#a9b8b7');rect(-18,-3,6,3,'#df805e');rect(12,-3,6,3,'#df805e');rect(-4,-2,8,3,'#e0d6b5');
    for(let i=-10;i<=10;i+=5)rect(i,-68,2,2,'#ffd49a');
    if(player){rect(-2,-37,4,4,'#d4cbb4');rect(-1,-36,2,2,'#49718e');rect(-11,-43,4,1,'#263d55');rect(7,-37,5,1,'#263d55');}
    if(hp<45||player){for(let i=0;i<3;i++){const phase=(time*2+i*.35)%1;const a=hp<45?.45:.18;c.globalAlpha=a*(1-phase);rect(-26-phase*8,-75-phase*30,5+phase*9,4+phase*8,hp<45?'#18212c':'#d7d2ba');rect(21+phase*6,-74-phase*27,5+phase*8,4+phase*9,hp<45?'#18212c':'#d7d2ba');}c.globalAlpha=1;}
    c.restore();
  }
  function car(x,y,s,color){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);ellipse(1,1,16,4,'#19253499');rect(-15,-27,5,26,'#12212c');rect(10,-27,5,26,'#12212c');rect(-12,-38,24,37,color);rect(-10,-35,20,7,'#b5c4bc');rect(-9,-26,18,9,'#243e50');rect(-7,-25,14,2,'#748f9a');rect(-12,-6,24,5,'#c1c8b7');rect(-10,-6,5,2,'#d56c53');rect(5,-6,5,2,'#d56c53');c.restore();}
  function render(r,attract=false){
    resize();const W=width,H=height,h=Math.round(H*(attract?.33:.25)),py=attract?H*.61:Math.max(h+90,Math.min(H*.70,H-260*W/canvas.clientWidth)),depth=py-h,roadHalf=W*.43,theme=THEMES[r.route.theme],distance=r.distance;
    c.save();if(r.flash>0&&!reduced)c.translate(Math.round(Math.sin(r.time*90)*2),0);
    for(let i=0;i<4;i++)rect(0,h*i/4,W,h/4+1,theme.sky[i]);
    if(r.route.theme==='night'){for(let i=0;i<28;i++)rect((i*71+19)%W,(i*29+15)%Math.max(20,h-25),i%7===0?2:1,1,'#bfcac1');}
    const sx=270-roadCurve(distance,r.routeIndex)*20,sy=h*.61;
    ellipse(sx,sy,19,19,theme.sun);rect(sx-22,sy+5,44,3,theme.sky[2]);rect(sx-22,sy+12,44,3,theme.sky[3]);
    for(let i=0;i<4;i++){const x=(i*93+20+Math.sin(distance/2000)*14)%W;rect(x,h*.32+i%2*15,38,2,theme.sky[2]);rect(x+8,h*.32-3+i%2*15,17,3,theme.sky[2]);}
    const drift=roadCurve(distance,r.routeIndex)*22;
    for(let layer=0;layer<2;layer++){
      const points=[[-40,h+8]];for(let i=-1;i<11;i++){const x=i*42-drift*(layer+1),top=h-12-(Math.sin(i*9.4+layer*3)+1)*17-layer*2;points.push([x,top+8],[x+6,top+8],[x+6,top],[x+25,top],[x+25,top+6],[x+40,top+12]);}points.push([W+50,h+10]);poly(points,layer?theme.near:theme.far);
    }
    rect(0,h,W,H-h,theme.ground);
    const curve=roadCurve(distance,r.routeIndex);
    function center(z){return W/2+(roadCurve(distance+Math.min(z,900),r.routeIndex)-curve)*70*Math.min(1,Math.max(0,z/160));}
    function project(x,z){const scale=70/(z+70);return{x:center(z)+x*roadHalf*scale/2,y:h+depth*scale,s:scale};}
    for(let y=h+1;y<H;y++){
      const t=(y-h)/depth,z=70/t-70,mid=center(z),hw=roadHalf*t,shoulder=Math.max(1,7*t);
      if(Math.floor((z+distance)/12)%2===0)rect(0,y,W,1,theme.shade);
      rect(mid-hw-shoulder,y,2*(hw+shoulder),1,Math.floor((z+distance)/9)%2?'#d1b18b':theme.rock);
      rect(mid-hw,y,2*hw,1,theme.road);
      rect(mid-hw+2*t,y,Math.max(1,1.5*t),1,theme.stripe);rect(mid+hw-4*t,y,Math.max(1,1.5*t),1,theme.stripe);
      if(Math.floor((z+distance)/12)%3===0)for(const lane of[-.5,0,.5])rect(mid+hw*lane,y,Math.max(1,1.4*t),1,theme.stripe);
      if(Math.floor((z+distance)/4)%11===0)rect(mid-hw*.73,y,hw*.27,1,'#262d3b1c');
    }
    const scenery=[];for(let i=Math.floor((distance-70)/30);i<Math.floor((distance+700)/30);i++){const z=i*30-distance;if(z<-20)continue;const side=i%2===0?1:-1;scenery.push({z,index:i,x:side*(2.65+(Math.abs(i*7)%6)*.13)});}
    scenery.sort((a,b)=>b.z-a.z).forEach(o=>{const p=project(o.x,o.z),s=p.s;if(s<.06||s>2.5)return;
      if(o.index%9===0){rect(p.x-2*s,p.y-32*s,3*s,32*s,theme.rock);rect(p.x-27*s,p.y-51*s,54*s,24*s,r.route.theme==='night'?'#244453':'#385e59');rect(p.x-25*s,p.y-49*s,50*s,1*s,'#93b2a2');if(s>.35){c.fillStyle=r.route.theme==='night'?'#dfad8e':'#d1d4b8';c.font=`${Math.max(4,Math.round(8*s))}px monospace`;c.textAlign='center';c.fillText(o.index%18===0?'LAST GAS':'TRUCK STOP',p.x,p.y-37*s);}}
      else if(o.index%4===0){rect(p.x,p.y-28*s,5*s,28*s,theme.green);rect(p.x-8*s,p.y-18*s,8*s,4*s,theme.green);rect(p.x-8*s,p.y-26*s,3*s,9*s,theme.green);rect(p.x+5*s,p.y-12*s,8*s,4*s,theme.green);rect(p.x+10*s,p.y-21*s,3*s,10*s,theme.green);}
      else{poly([[p.x-8*s,p.y],[p.x-5*s,p.y-4*s],[p.x+3*s,p.y-5*s],[p.x+10*s,p.y]],theme.rock);rect(p.x+10*s,p.y+2*s,14*s,1,theme.shade);}
    });
    if(r.route.theme==='night'){const p=project(r.x,0);poly([[p.x-26,p.y-63],[p.x-90,p.y-200],[p.x+80,p.y-200],[p.x+24,p.y-63]],'#e6d5a611');}
    const finishZ=r.route.length-distance;if(finishZ>-20&&finishZ<500){const p=project(0,finishZ),half=roadHalf*p.s;for(let i=0;i<12;i++)for(let row=0;row<2;row++)rect(p.x-half+i*half/6,p.y+row*4*p.s,half/6+1,4*p.s,(i+row)%2?'#222f3e':'#ded6bc');if(p.s>.25){c.textAlign='center';c.font=`${Math.round(14*p.s)}px monospace`;c.fillStyle='#f7d28c';c.fillText('FINISH',p.x,p.y-14*p.s);}}
    const things=[...r.hazards.map(o=>({...o,draw:'hazard'})),...r.actors.map(o=>({...o,draw:'actor'})),...r.projectiles.map(o=>({...o,draw:'bolt'})),{x:r.x,z:distance,draw:'player'}].sort((a,b)=>b.z-a.z);
    for(const o of things){const z=o.z-distance;if(z<-35||z>650)continue;const p=project(o.x,z);if(p.s<.06||p.s>2.4)continue;
      if(o.draw==='hazard'){if(o.type==='oil'){ellipse(p.x,p.y,19*p.s,5*p.s,'#17283c');ellipse(p.x-2*p.s,p.y-1*p.s,11*p.s,2*p.s,'#5a617d');}else{c.globalAlpha=.35;for(let i=0;i<4;i++)ellipse(p.x+(i-2)*20*p.s,p.y-16*p.s-i%2*12*p.s,23*p.s,19*p.s,'#b9b9ae');c.globalAlpha=1;}}
      else if(o.draw==='bolt'){rect(p.x,p.y,3*p.s,12*p.s,'#ffd896');rect(p.x-1,p.y,5*p.s,3*p.s,'#fff1c7');}
      else if(o.draw==='player'){if(r.hitTimer>0&&Math.floor(r.time*15)%2===0)c.globalAlpha=.72;truck(p.x,p.y,attract?1.55:1.2,'#315f91','#6c9bb5',r.vx,r.hp,r.time,true);c.globalAlpha=1;if(r.boosting)for(const side of[-1,1])rect(p.x+side*21,p.y+4,3,8+Math.sin(r.time*40)*5,'#d7d2a0');}
      else if(o.kind==='traffic')car(p.x,p.y,p.s*.95,['#bbac83','#648e9b','#bd775d','#b7beb0'][o.color]);
      else{const colors=COLORS[o.color];truck(p.x,p.y,p.s*1.2,colors[0],colors[1],o.disabled?Math.sin(r.time*12):0,o.hp,r.time);if(z<100&&z>12){rect(p.x-14*p.s,p.y-103*p.s,28*p.s,2,'#223544');rect(p.x-14*p.s,p.y-103*p.s,28*p.s*clamp(o.hp/65,0,1),2,'#dd9e6b');}}
    }
    for(const particle of r.particles){const p=project(particle.x,particle.z-distance);rect(p.x+Math.sin(particle.life*30)*8,p.y-12,2,3,particle.life>.4?'#ffe6a5':'#db8a53');}
    if(r.flash>0){rect(0,0,W,H,'#d8824f18');}c.restore();
  }
  return{render,resize};
}
