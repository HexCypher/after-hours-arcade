import { CATS, WINGS, createGame, currentRoom, movePlayer, tick, interact, contextAction, feedCat, listen, enterWing, retryWing, serialize, restore, say, petCat, nearCat } from './engine.js';
import { Renderer, catSprite } from './renderer.js';
import { createFloatingJoystick, createFullscreenControl } from './mobile-controls.js';
const $=id=>document.getElementById(id),canvas=$('world'),renderer=new Renderer(canvas),SAVE='cat-lady.save.v1';
let game=createGame(),hasSave=false,saveAvailable=true;
try{const saved=restore(localStorage.getItem(SAVE));if(saved){game=saved;hasSave=true;}}catch{saveAvailable=false;}
let modalType='intro',started=false,sound=false,audio=null,last=performance.now(),saveClock=0,uiClock=0,lastEvent=game.event,toastTimer=0,hold=null,suppressClick=false,hasMoved=false;
let joystick=null,fullscreen=null;
function resetInput(){joystick?.clear();if(hold){const id=hold.id;hold=null;if($('context').hasPointerCapture(id))$('context').releasePointerCapture(id);}$('context').classList.remove('holding');suppressClick=false;}

function save(){if(!started)return;try{localStorage.setItem(SAVE,serialize(game));}catch{if(saveAvailable){saveAvailable=false;say(game,'Saving is unavailable in this browser. Keep this tab open to preserve your progress.');}}}
function tone(freq,duration=.13,type='sine',gain=.045,delay=0){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.8,t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.03);}catch{sound=false;}}
function chime(type){if(['rescue','home'].includes(type)){[392,494,587,784].forEach((f,i)=>tone(f,.22,'sine',.04,i*.09));}else if(type==='pet'||type==='meow'){tone(620,.2,'triangle',.035);tone(800,.15,'sine',.03,.13);}else if(type==='clear'||type==='pull'){tone(130,.1,'triangle',.06);}else if(type==='food')tone(800,.14);else if(type==='door')tone(260,.3,'sine',.04);}
function openModal(type,html){modalType=type;resetInput();$('action-prompt').hidden=true;$('game').classList.remove('has-prompt');$('overlay').hidden=false;$('modal').innerHTML=html;$('world').setAttribute('aria-hidden','true');for(const child of $('game').children)if(child.id!=='overlay')child.inert=true;requestAnimationFrame(()=>$('modal').querySelector('button:not(:disabled),a')?.focus());}
function closeModal(){modalType=null;$('overlay').hidden=true;for(const child of $('game').children)child.inert=false;$('world').removeAttribute('aria-hidden');canvas.focus({preventScroll:true});last=performance.now();if(game.phase==='failed')showFailure();else if(game.phase==='won')showVictory();}
const buttons='<div class="modal-actions"><button class="primary" data-action="close">Back to the house</button></div>';
function intro(){openModal('intro',`<div class="overline">AN AFTER HOURS ARCADE ORIGINAL</div><svg class="big-paw" viewBox="0 0 40 40" style="margin-top:20px" aria-hidden="true"><ellipse cx="20" cy="27" rx="10" ry="8"/><ellipse cx="8" cy="18" rx="4" ry="6"/><ellipse cx="16" cy="10" rx="4" ry="6"/><ellipse cx="26" cy="11" rx="4" ry="6"/><ellipse cx="33" cy="20" rx="4" ry="6"/></svg><h2 id="modal-title" class="intro-title">Cat Lady<span style="color:var(--gold)">.</span></h2><p class="subtitle">A little room for hope.</p><p>The house filled up slowly. Then one day, there was no way out. But somewhere behind the forgotten things, a small voice is asking for you.</p><p>Find the cats. Bring them home. Clear a little space for both of you.</p><div class="modal-actions"><button class="primary" data-action="start">${hasSave?'Continue your story':'Make a little room'}</button><button class="secondary" data-action="help">How to play</button><button class="secondary" data-action="fullscreen">Fullscreen</button><a class="secondary" href="../../">Return to arcade</a></div><p class="hint">Three rooms to explore. Nine little lives to find.<br>Touch and drag to move. Tap nearby prompts. Your story saves in this browser.</p>`);}
function showHelp(){openModal('help',`<div class="overline">A FEW SMALL THINGS</div><h2 id="modal-title">A house in your hands.</h2><dl class="instruction-list"><dt>Move</dt><dd>Touch the playfield and drag. A floating joystick appears under your thumb. Drag farther to move faster; release to stop.</dd><dt>Interact</dt><dd>Approach a cat, pile, tin, or doorway. Tap the action that pops up. Hold Clear path to keep pulling a loose pile.</dd><dt>Feed</dt><dd>Leave food appears beside a nearby cat. One tin restores hunger and buys more time.</dd><dt>Listen</dt><dd>Follow a meow and mark the nearest cat on your map.</dd><dt>Map / Cats</dt><dd>Open the house map or your cat journal. These pop-ups pause hunger.</dd><dt>Fullscreen</dt><dd>Use the top button or menu to enter or leave fullscreen where your browser supports it.</dd></dl><p>Carry two cats at a time. Follow the mint trail to the entrance and tap Bring them home. Rescue all three in a wing to open the next one.</p><p class="hint">Use one thumb to move and the other to tap prompts. Loose piles have a gold strip on top. If a cat runs out of time, retry the wing; cats already home stay safe.</p><div class="modal-actions"><button class="primary" data-action="${started?'close':'intro'}">Got it</button></div>`);}
function showWings(){openModal('wings',`<div class="overline">BEYOND THIS LITTLE CORNER</div><h2 id="modal-title">The rest of the house.</h2><p>There is more than clutter on the other side.<br>Take a breath. Take some food.</p><div class="chapter-list">${WINGS.map((wing,i)=>{const safe=game.rooms[i].cats.filter(c=>c.status==='safe').length;return `<button class="chapter-card" data-wing="${i}" ${i>game.unlocked?'disabled':''}><span class="number">${String(i+1).padStart(2,'0')}</span><span><strong>${wing.name}</strong><small>${i>game.unlocked?'Bring everyone home from the previous wing.':`${safe} / 3 cats home · ${wing.size} × ${wing.size} tiles`}</small></span><span class="chapter-state">${i>game.unlocked?'LOCKED':safe===3?'SAFE':'EXPLORE'}</span></button>`;}).join('')}</div>${buttons}`);}
function showPause(){openModal('pause',`<div class="overline">THE HOUSE CAN WAIT</div><h2 id="modal-title">A moment to breathe.</h2><p>Your cats are right where you left them. Time stands still while this menu is open.</p><div class="modal-actions"><button class="primary" data-action="close">Keep going</button><button class="secondary" data-action="help">How to play</button><button class="secondary" data-action="fullscreen">${fullscreen?.isActive()?'Exit fullscreen':'Fullscreen'}</button><button class="secondary" data-action="sound">Sound: ${sound?'on':'off'}</button>${game.scene!=='home'?'<button class="secondary" data-action="retry-confirm">Retry this wing</button>':''}<button class="secondary" data-action="new-confirm">Start a new story</button><a class="secondary" href="../../">Return to arcade</a></div><p class="save-note">${saveAvailable?'Progress is saved automatically on this browser.':'Browser saving is unavailable. Progress lasts for this tab.'}</p>`);save();}
function showJournal(){openModal('journal',`<div class="overline">THE ONES WHO MAKE A HOUSE A HOME</div><h2 id="modal-title">Your little family.</h2><p>${game.safe.length} of 9 cats safe. ${game.safe.length?'Every purr makes this place feel different.':'An empty page. Not for long.'}</p><div class="cat-grid">${CATS.map((cat,id)=>{const state=game.rooms[Math.floor(id/3)].cats[id%3],known=state.discovered||state.status!=='waiting';return `<div class="cat-card"><canvas width="60" height="50" data-cat="${id}" data-known="${known}"></canvas><strong>${known?cat.name:'???'}</strong><small>${state.status==='safe'?'Safe at home':state.status==='carried'?'In your arms':known?'Waiting for you':'Somewhere in the house'}</small>${state.status==='safe'&&game.scene==='home'?`<button data-pet="${id}" aria-label="Pet ${cat.name}">Pet ${cat.name}</button>`:''}</div>`;}).join('')}</div><p class="hint" id="journal-note">${game.scene==='home'?'You can pet a rescued cat here, or walk up to them in the sanctuary.':'Bring your passengers back to the sanctuary to keep them safe.'}</p>${buttons}`);for(const el of $('modal').querySelectorAll('[data-cat]')){const c=el.getContext('2d');c.imageSmoothingEnabled=false;if(el.dataset.known==='true')catSprite(c,30,43,Number(el.dataset.cat),0,1.4);else{c.globalAlpha=.25;catSprite(c,30,43,4,0,1.4);}}}
function showFailure(){openModal('failed',`<div class="overline">SOME DAYS ARE HARDER</div><h2 id="modal-title">A meow went quiet.</h2><p>${game.message||'A cat ran out of time.'} The house is a maze, and you are still learning its paths.</p><p>Try this wing again with full food and fresh hunger timers. Everyone already in your sanctuary stays safe.</p><div class="modal-actions"><button class="primary" data-action="retry">Try this wing again</button><button class="secondary" data-action="help">Rescue tips</button></div>`);save();}
function showVictory(){openModal('won',`<div class="overline">NINE SMALL REASONS TO KEEP GOING</div><div class="ending-number">9 / 9</div><h2 id="modal-title">Everyone is home.</h2><p>The house is still full of things. But this little corner is full of life. Miso, Button, Clover, Pickle, Fig, Peaches, Mochi, Cricket, and Juniper are safe because of you.</p><p>This is only the first chapter. For now, there are nine cats who would very much like a scratch behind the ears.</p><div class="modal-actions"><button class="primary" data-action="stay">Stay with your cats</button><button class="secondary" data-action="new-confirm">Play again</button></div>`);save();}
$('modal').addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.dataset.wing!==undefined){enterWing(game,Number(button.dataset.wing));closeModal();save();return;}if(button.dataset.pet!==undefined){const id=Number(button.dataset.pet);petCat(game,id);$('journal-note').textContent=CATS[id].pet;save();return;}switch(button.dataset.action){case'fullscreen':resetInput();fullscreen.toggle();break;case'sound':sound=!sound;button.textContent=`Sound: ${sound?'on':'off'}`;tone(523,.2);break;case'intro':intro();break;case'start':started=true;closeModal();if(!hasSave)say(game,'Touch and drag to move. Tap Explore the house when you are ready.');break;case'close':closeModal();break;case'help':showHelp();break;case'stay':game.phase='playing';closeModal();save();break;case'retry':retryWing(game);closeModal();save();break;case'new-confirm':openModal('confirm',`<div class="overline">A FRESH PAGE</div><h2 id="modal-title">Begin again?</h2><p>This replaces your saved story, including rescued cats. Your current story will be lost.</p><div class="modal-actions"><button class="secondary" data-action="pause">Keep this story</button><button class="primary" data-action="new">Start a new story</button></div>`);break;case'retry-confirm':openModal('confirm',`<h2 id="modal-title">Try this wing again?</h2><p>Waiting cats get full hunger and clutter returns. Cats in your arms return to their hiding places; cats already home stay safe.</p><div class="modal-actions"><button class="secondary" data-action="close">Keep going</button><button class="primary" data-action="retry">Retry this wing</button></div>`);break;case'pause':showPause();break;case'new':game=createGame();lastEvent=0;hasSave=false;started=true;closeModal();save();break;}});
function action() {
  if (modalType) return;
  const oldScene = game.scene, result = interact(game);
  if (result?.type === 'wings') showWings();
  if (oldScene !== game.scene) resetInput();
  save(); updateUI();
}
$('context').onclick = () => {
  if (suppressClick) { suppressClick = false; return; }
  action();
};
$('context').addEventListener('pointerdown', event => {
  const current = contextAction(game);
  if (modalType || event.button !== 0 || hold || current?.type !== 'clear') return;
  hold = { id: event.pointerId, x: current.x, y: current.y, time: .35, repeated: false };
  $('context').setPointerCapture(event.pointerId);
  $('context').classList.add('holding');
});
function endHold(event) {
  if (!hold || event.pointerId !== hold.id) return;
  suppressClick = event.type === 'pointerup' && hold.repeated;
  const id = hold.id; hold = null;
  $('context').classList.remove('holding');
  if ($('context').hasPointerCapture(id)) $('context').releasePointerCapture(id);
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) $('context').addEventListener(type, endHold);
$('pause').onclick = () => started ? showPause() : intro();
$('journal-button').onclick = showJournal;
$('listen').onclick = () => { if (!modalType) { listen(game); save(); } };
$('feed').onclick = () => { if (!modalType) { feedCat(game); save(); updateUI(); } };
function showMap() {
  openModal('map', `<div class="overline">HOUSE NOTES</div><h2 id="modal-title">One step at a time.</h2><canvas id="minimap" width="320" height="320" aria-label="Map: pink is you, mint is home, gold is a cat, brown is loose clutter."></canvas><p class="map-key"><span>● You</span><span>● Home</span><span>● Cat</span></p><p class="hint">Listen to mark the nearest cat. Unexplored paths stay hidden.</p>${buttons}`);
  renderer.minimap($('minimap'), game);
}
$('map-button').onclick = showMap;
const explore = document.createElement('button');
explore.id = 'explore'; explore.className = 'explore-button'; explore.textContent = 'Explore the house'; explore.onclick = showWings;
$('objective').querySelector('div').append(explore);
joystick = createFloatingJoystick({
  surface: canvas, container: $('game'), base: $('joystick'), thumb: $('joystick-thumb'),
  canStart: () => started && !modalType && game.phase === 'playing',
  onStart: () => { hasMoved = true; $('move-hint').hidden = true; },
});
fullscreen = createFullscreenControl({
  element: $('game'), document,
  onChange: active => {
    $('fullscreen').setAttribute('aria-pressed', String(active));
    $('fullscreen').setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
    $('fullscreen').querySelector('.fullscreen-label').textContent = active ? 'Exit full' : 'Fullscreen';
    for (const button of $('modal').querySelectorAll('[data-action="fullscreen"]')) button.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
    resetInput(); requestAnimationFrame(() => renderer.resize());
  },
  onUnavailable: message => say(game, message),
});
$('fullscreen').onclick = () => { resetInput(); fullscreen.toggle(); };
// Menus remain keyboard-accessible; movement uses the mobile controls on every screen.
window.addEventListener('keydown', event => {
  if (modalType && event.key === 'Tab') {
    const options = [...$('modal').querySelectorAll('button:not(:disabled),a')];
    if (!options.length) return;
    const i = options.indexOf(document.activeElement);
    const next = event.shiftKey ? (i <= 0 ? options.length - 1 : i - 1) : (i + 1) % options.length;
    event.preventDefault(); options[next].focus();
  }
  if (event.key === 'Escape' && started) {
    if (modalType && !['failed', 'won'].includes(modalType)) { event.preventDefault(); closeModal(); }
    else if (!modalType && !fullscreen.isActive()) { event.preventDefault(); showPause(); }
  }
});
window.addEventListener('blur', () => { resetInput(); if (started && !modalType) showPause(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resetInput(); save(); if (started && !modalType) showPause(); }
  last = performance.now();
});
window.addEventListener('pagehide', save);
function resizeGame() { resetInput(); renderer.resize(); }
window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', resizeGame);
window.visualViewport?.addEventListener('resize', resizeGame);

function updatePrompt() {
  const current = contextAction(game), cat = nearCat(game, 2), visible = !!(current || cat) && !modalType;
  $('action-prompt').hidden = !visible;
  $('game').classList.toggle('has-prompt', visible);
  $('move-hint').hidden = hasMoved || !!modalType;
  if (!visible) return;
  let title = '', detail = '', label = current?.label || '', kind = 'NEARBY';
  switch (current?.type) {
    case 'rescue':
      title = CATS[current.id].name; kind = 'A LITTLE LIFE';
      detail = game.carrying.length < 2 ? 'A place in your arms. A way back home.' : 'Your arms are full. Leave some food, then bring your passengers home.';
      label = 'Rescue'; break;
    case 'clear':
      title = 'A loose pile'; detail = `${current.label.split(' · ')[1]} left. Hold to keep pulling.`;
      label = 'Clear path'; kind = 'MAKE A LITTLE ROOM'; break;
    case 'home':
      title = 'The sanctuary'; detail = game.carrying.length ? 'Full bowls and a safe corner are waiting.' : 'Take a breath and refill your food bag.';
      label = game.carrying.length ? 'Bring them home' : 'Go home'; break;
    case 'wings': title = 'Beyond this corner'; detail = 'Someone in the house is waiting for you.'; label = 'Explore'; break;
    case 'food': title = 'A few spare tins'; detail = 'Save them for someone who needs more time.'; label = 'Collect food'; break;
    case 'restock': title = 'The food shelf'; detail = 'Fill your bag before heading back out.'; label = 'Refill bag'; break;
    case 'pet': title = CATS[current.id].name; detail = CATS[current.id].trait; label = `Pet ${title}`; kind = 'SAFE AT HOME'; break;
    default: if (cat) { title = CATS[cat.id].name; detail = 'You are close enough to leave a little food.'; kind = 'A LITTLE LIFE'; }
  }
  $('prompt-title').textContent = title; $('prompt-detail').textContent = detail; $('prompt-kind').textContent = kind;
  $('context').hidden = !current; $('context-label').textContent = label;
  $('context').disabled = current?.type === 'rescue' && game.carrying.length >= 2 || current?.type === 'food' && game.food >= 4;
  $('feed').hidden = !cat; $('feed').disabled = !game.food || cat?.hunger > 95;
  $('feed').textContent = cat?.hunger > 95 ? 'Well fed' : `Leave food (${game.food})`;
}
function updateUI() {
  const home = game.scene === 'home', room = currentRoom(game), wing = WINGS[game.scene];
  $('chapter').textContent = home ? 'A CORNER OF YOUR OWN' : wing.label;
  $('room-name').textContent = home ? 'The sanctuary' : wing.name;
  $('room-description').textContent = home ? 'A little less clutter. A little more hope.' : wing.subtitle;
  $('rescued').textContent = game.safe.length;
  $('rescue-progress').style.width = `${game.safe.length / 9 * 100}%`;
  $('food').textContent = `${game.food} ${game.food === 1 ? 'tin' : 'tins'}`;
  $('carrying').innerHTML = `${game.carrying.length ? game.carrying.map(id => CATS[id].name).join(' & ') : 'No passengers'} <small>${game.carrying.length} / 2</small>`;
  const waiting = room.cats.filter(c => c.status === 'waiting'), lowest = waiting.reduce((a, c) => Math.min(a, c.hunger), 100);
  $('room-status').textContent = home ? 'Safe here. Take your time.' : waiting.length ? `${waiting.length} waiting · ${Math.ceil(lowest / wing.decay / 60)} min of food left` : 'Everyone found. Bring them home.';
  $('objective-text').textContent = home ? game.safe.length === 9 ? 'Nine full bowls. Nine second chances.' : game.safe.length ? 'Your little family is growing.' : 'Someone is waiting.' : game.carrying.length === 2 ? 'Your arms are full. Follow the mint trail home.' : waiting.length ? 'Follow the meows. Leave no one behind.' : game.carrying.length ? 'Return to the entrance with your cats.' : 'This wing is safe. Return home.';
  explore.hidden = !home;
  updatePrompt();
  const visible = waiting.filter(c => c.discovered).sort((a, b) => a.hunger - b.hunger)[0];
  $('cat-alert').hidden = !visible;
  if (visible) {
    $('cat-alert-name').textContent = `${CATS[visible.id].name} is waiting`;
    $('cat-hunger').style.width = `${visible.hunger}%`;
    $('cat-hunger').style.background = visible.hunger < 30 ? '#e89583' : '#efc581';
    $('cat-alert-condition').textContent = visible.hunger < 30 ? 'Urgent' : visible.hunger < 60 ? 'Hungry' : 'Holding on';
  }
  if (modalType === 'map') renderer.minimap($('minimap'), game);
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  let moving = false;
  if (!modalType && started && !document.hidden) {
    const input = joystick.read(), strength = Math.min(1, Math.hypot(input.x, input.y));
    if (strength) { movePlayer(game, input.x + input.y, input.y - input.x, dt * strength); moving = true; }
    if (hold) {
      const current = contextAction(game);
      if (current?.type !== 'clear' || current.x !== hold.x || current.y !== hold.y) hold.time = Infinity;
      else { hold.time -= dt; if (hold.time <= 0) { hold.repeated = true; hold.time = .34; action(); } }
    }
    tick(game, dt);
    if (game.phase === 'failed') showFailure(); else if (game.phase === 'won') showVictory();
    saveClock += dt; if (saveClock > 3) { saveClock = 0; save(); }
  }
  if (game.event !== lastEvent) {
    lastEvent = game.event; $('toast').textContent = game.message; $('toast').classList.add('show'); toastTimer = 5;
    renderer.effect(game, game.eventType); chime(game.eventType);
  }
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
  uiClock += dt; if (uiClock > .12) { uiClock = 0; updateUI(); }
  renderer.render(game, dt, moving); requestAnimationFrame(frame);
}
intro(); updateUI(); requestAnimationFrame(frame);
