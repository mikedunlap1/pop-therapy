export class Sound {
 constructor(enabled=true){this.enabled=enabled;this.ctx=null;this.last=0;this.sampleIndex=0;
 this.samples=['raspberry','sputter'].map(name=>{const sample=new Audio('/src/media/'+name+'.mp3');sample.preload='auto';return sample;});}
 unlock(){if(!this.enabled)return;try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch{}}
 play(type='pop'){if(!this.enabled)return;
 if(type==='fart'){
   const sample=this.samples[this.sampleIndex++%this.samples.length];
   sample.currentTime=0;sample.volume=.8;sample.play().catch(()=>{});return;
 }
 if(!this.ctx||this.ctx.state!=='running')return;const t=this.ctx.currentTime;if(t-this.last<.045)return;this.last=t;const sound={pop:[440,100,.10,'sine',.15],squeak:[1100,360,.13,'triangle',.13],clink:[1300,580,.15,'sine',.10],bark:[210,65,.18,'triangle',.16]}[type]||[440,100,.10,'sine',.1];const [a,b,d,w,v]=sound;const osc=this.ctx.createOscillator(), gain=this.ctx.createGain();osc.type=w;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(v,t+.009);gain.gain.exponentialRampToValueAtTime(.001,t+d);osc.connect(gain);gain.connect(this.ctx.destination);osc.start(t);osc.stop(t+d+.02);osc.onended=()=>{osc.disconnect();gain.disconnect()};}
}
