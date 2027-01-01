import {startDrop} from './engine/drop.js';
import Phaser from './vendor/phaser.js';
import {makeScene} from './engine/scene.js';
import {MODES,Round} from './engine/rules.js';
import {Sound} from './engine/audio.js';
import {load,save} from './engine/storage.js';
import {makeTheme,skins} from './themes/index.js';
let theme=makeTheme('daisy'), skin='daisy', observer;
const $=s=>document.querySelector(s),state=load(),audio=new Sound(state.sound),round=new Round('combo',theme.special.every),stage=$('#stage'),offline=$('#offline'),soundBtn=$('#sound'),toast=$('#toast'),welcome=$('#welcome'),results=$('#results'),start=$('#start'),updateBtn=$('#update');
let toastTimer,saveTimer,game,scene,ready=false,active=false,finished=false,lastSavedScore=0,lastRendered='';
const fmt=n=>n.toLocaleString();
function render(force=false){const time=round.remaining(performance.now()),best=state.best[round.mode],key=[round.mode,round.score,time,round.multiplier,round.power,round.streak,state.pops,state.sound,best].join('|');if(!force&&key===lastRendered)return;lastRendered=key;
 $('#score').textContent=fmt(round.score);$('#time-label').textContent='MOVES';$('#timer').textContent=String(round.moves);$('#timer').classList.toggle('urgent',round.moves<=3);$('#multiplier').textContent=round.multiplier+'×';$('#combo-fill').style.width=Math.min(100,round.streak/20*100)+'%';$('#power-fill').style.width=(round.power/round.powerGoal*100)+'%';$('.combo-meter').setAttribute('aria-valuenow',Math.min(round.streak,20));$('.power-meter').setAttribute('aria-valuenow',round.power);$('#power-count').textContent=round.power+'/'+round.powerGoal;$('#lifetime').textContent=fmt(state.pops)+' lifetime pops';soundBtn.setAttribute('aria-pressed',String(state.sound));soundBtn.textContent=state.sound?'♪':'♪̸';
 for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===round.mode));$('#welcome-desc').textContent=MODES[round.mode].description;$('#hint').textContent=round.mode==='rush'?(round.deadline===null?'First pop starts the timer.':'Keep popping!') : round.mode==='combo'?'Pop matching groups for bonuses.':'Tap anything. Swipe everything.';
}
function notify(s){toast.textContent=s;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1900)}
function persist(){state.best[round.mode]=Math.max(state.best[round.mode],round.score);save(state)}
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(persist,300)}
function reset(mode,showWelcome=false){persist();state.mode=mode;$('input[name=play-mode][value='+mode+']').checked=true;round.reset(mode);active=!showWelcome&&ready;finished=false;results.hidden=true;welcome.hidden=!showWelcome;lastSavedScore=state.best[mode];if(showWelcome){start.textContent=ready?'Let’s pop!':'Loading the yard…';start.disabled=!ready;}scene?.previous.clear();render(true);save(state);}
function activate(){if(!ready)return;audio.unlock();active=true;finished=false;welcome.hidden=true;results.hidden=true;render(true);}
function celebrate(){const dog=$('#daisy-meter');dog.classList.remove('wiggle');void dog.offsetWidth;dog.classList.add('wiggle')}
function finish(){if(finished)return;finished=true;active=false;persist();$('#final-score').textContent=fmt(round.score);$('#result-message').textContent=round.score>lastSavedScore?'New personal best!':theme.lines[0];$('#result-details').textContent=fmt(round.pops)+' pops · '+round.largestGroup+' largest group';results.hidden=false;render(true);}
function canPop(){return ready&&active&&!round.ended&&!document.querySelector('dialog[open]')}
function onPop(count,sound,sweep){if(!active)return null;const result=round.hit(count,performance.now(),{sweep});if(!result){if(round.ended)finish();return null;}state.pops+=count;state.best[round.mode]=Math.max(state.best[round.mode],round.score);if(sound)audio.play(sound);if(!sweep){try{navigator.vibrate?.(count>1?14:7)}catch{}if(count>=4){celebrate();notify(count+' MATCH! Move refunded')}else if(result.leveled){celebrate();notify(result.multiplier+'× COMBO!')}else if(count>=3){celebrate();notify(count+' MATCH CHAIN!')}else if(round.pops%19===0){notify(Phaser.Utils.Array.GetRandom(theme.lines));}}queueSave();render(true);return result;}
soundBtn.onclick=()=>{state.sound=!state.sound;audio.enabled=state.sound;audio.unlock();if(state.sound)audio.play('pop');render(true);save(state)};
for(const el of document.querySelectorAll('[data-mode]'))el.onclick=()=>{if(el.dataset.mode===round.mode&&!finished)return;audio.unlock();reset(el.dataset.mode,!active);if(active)notify(MODES[round.mode].description);};
start.onclick=activate;$('#again').onclick=()=>{play.click()};$('#back').onclick=()=>{$('#choose').click()};$('#help').onclick=()=>$('#howto').showModal();
for(const el of document.querySelectorAll('[data-close]'))el.onclick=()=>$('#'+el.dataset.close).close();
const install=$('#install');let promptEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)install.hidden=true;install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;}else $('#install-help').showModal();};window.addEventListener('appinstalled',()=>install.hidden=true);
window.addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();else updateFrame()});
function updateFrame(){round.tick(performance.now());if(active&&round.ended)finish();render();}
setInterval(updateFrame,100);
const picker=$('#picker'), shell=$('.shell'), play=$('#play');
const pickerDetail=$('#mode-detail');
const previewSounds={daisy:['ball','tennis ball squeak'],band:['drill','drill book page flip'],ra:['freshman','freshman whine']};
const checkSound=$('#sound-check');
checkSound.onclick=()=>{
 state.sound=true;audio.enabled=true;audio.unlock();save(state);render(true);
 const [effect,label]=previewSounds[$('input[name=skin]:checked').value];
 audio.play(effect);
 checkSound.textContent='Test again · '+label;
};
function syncPicker(){
 checkSound.textContent=state.sound?'Test sound':'Enable and test sound';
 const mode=$('input[name=play-mode]:checked').value;
 pickerDetail.textContent=mode==='drop'?'Catch the pictured item. Four catches advance the wave. Three mistakes end the run.':MODES[mode].description;
 document.body.dataset.skin=$('input[name=skin]:checked').value;
}
const dropSound=$('.drop-sound');
function syncDropSound(){
 dropSound.setAttribute('aria-pressed',String(state.sound));
 dropSound.textContent=state.sound?'♪':'♪̸';
}
dropSound.onclick=()=>{soundBtn.click();syncDropSound()};
picker.onchange=syncPicker;
syncPicker();
$('#choose').onclick=()=>{
 persist();
 active=false;
 shell.hidden=true;
 picker.hidden=false;
 syncPicker();
 play.focus();
};
function configureSkin(nextSkin){
 skin=nextSkin;
 theme=makeTheme(skin);
 audio.preload(theme.items);
 shell.dataset.skin=skin;
 $('.brand span').textContent=skins[skin].name;
 $('.mini-daisy').src=theme.peek;
 $('#daisy-meter').src=theme.peek;
 $('.result-daisy').src=theme.resting;
 $('.result-daisy').alt='';
 $('#power-name').textContent=skins[skin].power;
 $('.power-meter').setAttribute('aria-label',skins[skin].power+' power');
}
play.onclick=()=>{
 audio.unlock();
 const nextSkin=$('input[name=skin]:checked').value;
 const mode=$('input[name=play-mode]:checked').value;
 picker.hidden=true;
 if(mode==='drop'){
   syncDropSound();
   active=false;
   game?.loop.sleep();
   const dropTheme=makeTheme(nextSkin);
   audio.preload(dropTheme.items);
   startDrop(dropTheme,audio,()=>{state.pops++;queueSave();},()=>{
     persist();picker.hidden=false;syncPicker();play.focus();
   });
   return;
 }
 game?.loop.wake();
 shell.hidden=false;
 const begin=()=>{
   configureSkin(nextSkin);
   reset(mode);
   boot();
 };
 if(game){
   ready=false;
   scene=null;
   observer.disconnect();
   game.events.once(Phaser.Core.Events.DESTROY,()=>queueMicrotask(begin));
   game.destroy(true);
   game=null;
 }else begin();
 $('#choose').focus();
};
function boot(){const PopScene=makeScene(theme,{mode:()=>round.mode,canPop,unlock:()=>audio.unlock(),onPop,toast:notify,special:()=>{audio.play(theme.special.sound);celebrate();try{navigator.vibrate?.([35,30,35])}catch{}},ready:s=>{scene=s;lastSavedScore=state.best[round.mode];ready=true;active=true;start.disabled=false;start.textContent='Let’s pop!';render(true);}});
 game=new Phaser.Game({type:Phaser.AUTO,parent:stage,transparent:true,width:Math.max(1,stage.clientWidth),height:Math.max(1,stage.clientHeight),resolution:Math.min(window.devicePixelRatio||1,2),scale:{mode:Phaser.Scale.RESIZE},physics:{default:'matter',matter:{gravity:{y:1.15},enableSleeping:true,debug:false}},input:{activePointers:3},scene:[PopScene],render:{antialias:true,powerPreference:'high-performance'}});
 observer=new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(game?.scale&&w>0&&h>0&&(game.scale.width!==w||game.scale.height!==h))game.scale.resize(w,h)});observer.observe(stage);
 // read-only diagnostics expose test state without adding gameplay controls.
 window.popTherapy={version:'6.1.0',getSnapshot:()=>({skin,mode:round.mode,score:round.score,pops:round.pops,remaining:round.remaining(performance.now()),multiplier:round.multiplier,power:round.power,ended:round.ended,active,ready,objects:scene?[...scene.objects].map(o=>({x:o.x,y:o.y,r:o.r,id:o.item.id,bodyRadius:o.body.circleRadius})):[]})};
}
render(true);
if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').then(reg=>{const showUpdate=()=>{if(reg.waiting&&navigator.serviceWorker.controller)updateBtn.hidden=false};showUpdate();reg.addEventListener('updatefound',()=>{reg.installing?.addEventListener('statechange',showUpdate)});updateBtn.onclick=()=>reg.waiting?.postMessage({type:'SKIP_WAITING'});let updating=false;updateBtn.addEventListener('click',()=>updating=true);navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating)location.reload()});return navigator.serviceWorker.ready;}).then(()=>offline.textContent='Ready offline · v6.1').catch(()=>offline.textContent='Online play · offline setup unavailable');}else offline.textContent='Online play · offline not supported';
