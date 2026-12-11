export function createAudio(){
  let context,engine,gain,enabled=false;
  function wake(){if(!enabled)return;try{if(!context){context=new(window.AudioContext||window.webkitAudioContext)();engine=context.createOscillator();gain=context.createGain();const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=220;engine.type='sawtooth';engine.frequency.value=38;gain.gain.value=0;engine.connect(filter);filter.connect(gain);gain.connect(context.destination);engine.start();}context.resume().catch(()=>{});}catch{enabled=false;}}
  function setEnabled(value){enabled=value;if(!enabled&&gain)gain.gain.value=0;else wake();}
  function update(speed,active){if(!context||!gain)return;engine.frequency.setTargetAtTime(32+speed*1.6,context.currentTime,.1);gain.gain.setTargetAtTime(enabled&&active?.045:0,context.currentTime,.08);}
  function effect(type){if(!enabled||!context)return;const osc=context.createOscillator(),volume=context.createGain();osc.type=type==='hit'?'square':'triangle';osc.frequency.setValueAtTime(type==='hit'?95:type==='weapon'?170:550,context.currentTime);osc.frequency.exponentialRampToValueAtTime(type==='hit'?35:type==='weapon'?65:800,context.currentTime+.12);volume.gain.setValueAtTime(.045,context.currentTime);volume.gain.exponentialRampToValueAtTime(.001,context.currentTime+.18);osc.connect(volume);volume.connect(context.destination);osc.start();osc.stop(context.currentTime+.2);}
  return{wake,setEnabled,update,effect};
}
