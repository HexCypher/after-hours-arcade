import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from '../src/input.js';
class Element {
  constructor(){this.events={};this.style={};this.classes=new Set();this.classList={add:s=>this.classes.add(s),remove:s=>this.classes.delete(s)};}
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
  getBoundingClientRect(){return{left:0,top:0};}
  setPointerCapture(id){this.captured=id;}
  closest(){return null;}
  send(type,options={}){const event={pointerId:1,clientX:80,clientY:100,preventDefault(){},target:this,...options};for(const fn of this.events[type]??[])fn(event);}
}
function setup(){globalThis.document=new Element();const zone=new Element(),stick=new Element(),thumb=new Element(),boost=new Element(),fire=new Element();let fired=0,active=true;const input=createInput({zone,stick,thumb,boost,fire,onPause(){},onCycle(){},onFire(){fired++;},isActive:()=>active,onGesture(){}});return{zone,stick,thumb,boost,fire,input,fired:()=>fired,deactivate:()=>active=false};}
test('floating joystick anchors at the touch and releases to neutral',()=>{const t=setup();t.zone.send('pointerdown');assert.equal(t.stick.style.left,'24px');assert.equal(t.stick.style.top,'44px');t.zone.send('pointermove',{clientX:120});assert(t.input.read().x>.9);t.zone.send('pointerup');assert.equal(t.input.read().x,0);assert.equal(t.thumb.style.transform,'');});
test('downward joystick drag brakes and is capped at full input',()=>{const t=setup();t.zone.send('pointerdown');t.zone.send('pointermove',{clientY:300});assert.equal(t.input.read().brake,1);assert.equal(t.input.read().x,0);});
test('steering, boost, and fire track independent simultaneous pointers',()=>{const t=setup();t.zone.send('pointerdown',{pointerId:1});t.zone.send('pointermove',{pointerId:1,clientX:120});t.boost.send('pointerdown',{pointerId:2});t.fire.send('pointerdown',{pointerId:3});assert.equal(t.fired(),1);assert(t.input.read().x>0);assert(t.input.read().boost);assert(t.input.read().fire);t.fire.send('pointerup',{pointerId:3});assert(t.input.read().boost);assert(!t.input.read().fire);assert(t.input.read().x>0);});
test('a quick fire tap is delivered immediately even between simulation frames',()=>{const t=setup();t.fire.send('pointerdown');t.fire.send('pointerup');assert.equal(t.fired(),1);assert(!t.input.read().fire);});
test('cancelled pointers and lifecycle reset cannot leave controls held',()=>{const t=setup();t.zone.send('pointerdown');t.zone.send('pointermove',{clientX:110});t.boost.send('pointerdown',{pointerId:2});t.zone.send('pointercancel');assert.equal(t.input.read().x,0);t.input.reset();assert.deepEqual(t.input.read(),{x:0,brake:0,boost:false,fire:false});});
test('extra steering touch and touches while menus are open are ignored',()=>{const t=setup();t.zone.send('pointerdown');t.zone.send('pointerdown',{pointerId:2,clientX:180});t.zone.send('pointermove',{pointerId:2,clientX:200});assert.equal(t.input.read().x,0);assert.equal(t.stick.style.left,'24px');t.input.reset();t.deactivate();t.fire.send('pointerdown');assert.equal(t.fired(),0);});
