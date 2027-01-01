import Phaser from '../vendor/phaser.js';
import {connectedGroup} from './rules.js';
export function makeScene(theme,hooks){return class PopScene extends Phaser.Scene{
 constructor(){super('pop');this.objects=new Set();this.previous=new Map();this.sweeping=false;this.replenish=0;this.effects=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;}
 preload(){this.load.image('background',theme.background);this.load.image('mascot',theme.mascot);this.load.image('peek',theme.peek);for(const item of theme.items)this.load.image(item.id,item.asset);}
 create(){this.bg=this.add.image(0,0,'background').setOrigin(.5);this.peek=this.add.image(0,0,'peek').setDepth(1).setOrigin(.5,1);this.hintRing=this.add.graphics().setDepth(4);this.hintDelay=1500;this.hintGroup=[];this.bounds();this.scale.on('resize',this.resize,this);this.events.once('shutdown',()=>this.scale.off('resize',this.resize,this));this.input.on('pointerdown',p=>{if(!hooks.canPop())return;hooks.unlock();this.previous.set(p.id,{x:p.x,y:p.y});this.hit(p.x,p.y);});this.input.on('pointermove',p=>{if(hooks.mode()==='combo'||!p.isDown||!hooks.canPop())return;const start=this.previous.get(p.id)||p;const distance=Math.hypot(p.x-start.x,p.y-start.y),steps=Math.min(30,Math.max(1,Math.ceil(distance/12)));for(let i=1;i<=steps;i++){const q=i/steps;this.hit(Phaser.Math.Linear(start.x,p.x,q),Phaser.Math.Linear(start.y,p.y,q));}this.previous.set(p.id,{x:p.x,y:p.y});});for(const event of ['pointerup','pointerupoutside'])this.input.on(event,p=>this.previous.delete(p.id));this.fill(true);hooks.ready(this);}
 bounds(){const w=this.scale.width,h=this.scale.height;const scale=Math.max(w/this.bg.width,h/this.bg.height);this.bg.setPosition(w/2,h/2).setScale(scale);this.matter.world.setBounds(0,-h*1.4,w,h*2.4-8,32,true,true,false,true);this.unit=Phaser.Math.Clamp(Math.min(w/385,h/405),.55,1.3);this.target=Phaser.Math.Clamp(Math.floor(w*h/(4100*this.unit*this.unit)),15,75);this.peek.setDisplaySize(90*this.unit,90*this.unit).setPosition(w-50*this.unit,Math.min(h*.27,95*this.unit));}
 resize(){this.bounds();for(const o of this.objects){o.setPosition(Phaser.Math.Clamp(o.x,o.r,Math.max(o.r,this.scale.width-o.r)),Phaser.Math.Clamp(o.y,-this.scale.height*.8,this.scale.height-o.r));o.setVelocity(0,0);}while(this.objects.size>this.target+5)this.remove([...this.objects][0]);}
 pick(){let n=Math.random()*theme.items.reduce((sum,i)=>sum+i.weight,0);return theme.items.find(i=>(n-=i.weight)<0)||theme.items[0];}
 spawn(x,y){let item=this.pick();const r=item.radius*this.unit*Phaser.Math.FloatBetween(.93,1.10);const w=this.scale.width;
 // A mild bias toward nearby matches makes Combo approachable without forcing a grid.
 if(hooks.mode()==='combo'&&Math.random()<.27&&this.objects.size){const existing=Phaser.Utils.Array.GetRandom([...this.objects]);item=existing.item;}
 const px=x??Phaser.Math.Between(Math.ceil(r),Math.max(Math.ceil(r),Math.floor(w-r))),py=y??-r-10;
 const o=this.matter.add.image(px,py,item.id).setDisplaySize(r*2.5,r*2.5).setCircle(r,{restitution:.36,friction:.10,frictionAir:.018,density:.0016});
 o.r=r;o.item=item;o.setAngle(Phaser.Math.Between(-24,24));o.setAngularVelocity(Phaser.Math.FloatBetween(-.04,.04));o.setDepth(3);
 o.shadow=this.add.ellipse(px,py+4,r*1.72,r*.95,0x102c15,.25).setDepth(2);this.objects.add(o);
 }
 fill(initial=false){if(initial){const w=this.scale.width,h=this.scale.height,cols=Math.max(3,Math.floor(w/(62*this.unit)));for(let i=0;i<this.target;i++){const row=Math.floor(i/cols);this.spawn((i%cols+.5)*w/cols,h-37*this.unit-row*62*this.unit-Phaser.Math.Between(0,8));}}else if(this.objects.size<this.target&&!this.sweeping)this.spawn();}
 remove(o){if(!this.objects.delete(o))return false;o.shadow?.destroy();o.destroy();return true;}
 hit(x,y){if(this.sweeping||!hooks.canPop())return;let best=null,bestD=Infinity;for(const o of this.objects){const d=Math.hypot(x-o.x,y-o.y);if(d<o.r*1.2&&d<bestD){best=o;bestD=d;}}if(!best)return;this.hintGroup=[];this.hintDelay=1500;
 const group=hooks.mode()==='combo'?connectedGroup(best,this.objects,7*this.unit):[best];
 const sound=group.some(object=>object.item.sound==='fart')?'fart':best.item.sound;
 const result=hooks.onPop(group.length,sound,false);if(!result)return;
 group.forEach((o,i)=>this.pop(o,i===0,Math.min(120,i*24)));const big=group.length>1||result.leveled;
 this.label(x,y,group.length>1?group.length+' MATCH!  +'+result.points:'+'+result.points,big);
 if(big){this.burst(x,y,0xffdf70,9,true);this.celebrate();if(!this.reduced)this.cameras.main.shake(75,.003);}
 if(result.powerReady&&!this.sweeping)this.zoomies();
 }
 pop(o,lead,delay=0){const {x,y,r,item,angle,displayWidth,displayHeight}=o;if(!this.remove(o))return;
 const ghost=this.add.image(x,y,item.id).setDisplaySize(displayWidth,displayHeight).setAngle(angle).setDepth(5);
 const sx=ghost.scaleX,sy=ghost.scaleY;this.tweens.add({targets:ghost,scaleX:sx*1.24,scaleY:sy*.72,duration:this.reduced?30:65,delay,onComplete:()=>this.tweens.add({targets:ghost,scaleX:sx*1.6,scaleY:sy*1.6,angle:angle+Phaser.Math.Between(-25,25),alpha:0,duration:150,ease:'Cubic.Out',onComplete:()=>ghost.destroy()})});
 if(delay)this.time.delayedCall(delay,()=>this.burst(x,y,item.color,lead?10:5));else this.burst(x,y,item.color,lead?10:5);
 if(lead&&!this.reduced){for(const n of this.objects){const dx=n.x-x,dy=n.y-y,d=Math.hypot(dx,dy);if(d>5&&d<r*2.7){const strength=1.45*(1-d/(r*2.7));n.setVelocity(Phaser.Math.Clamp(n.body.velocity.x+dx/d*strength,-8,8),Phaser.Math.Clamp(n.body.velocity.y+dy/d*strength,-8,8));}}}
 }
 burst(x,y,color,n,big=false){if(this.reduced)n=Math.min(n,4);n=Math.min(n,Math.max(0,160-this.effects));for(let i=0;i<n;i++){
 const a=Math.random()*Math.PI*2,d=Phaser.Math.Between(20,big?100:66)*this.unit,r=Phaser.Math.Between(2,6)*this.unit;
 const p=(i%4===0?this.add.star(x,y,4,r*.45,r*1.8,0xfff4b2):this.add.circle(x,y,r,i%3===0?0xffffff:color,.96)).setDepth(7);this.effects++;this.tweens.add({targets:p,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d+14*this.unit,angle:Phaser.Math.Between(-160,160),alpha:0,scale:.18,duration:Phaser.Math.Between(190,360),ease:'Cubic.Out',onComplete:()=>{p.destroy();this.effects--}});}
 const ring=this.add.circle(x,y,10).setStrokeStyle(big?4:2.5,0xfff5bf,.9).setFillStyle(color,0).setDepth(6);this.tweens.add({targets:ring,scale:(big?6:4)*this.unit,alpha:0,duration:260,ease:'Quad.Out',onComplete:()=>ring.destroy()});
 }
 label(x,y,str,big=false){if(this.effects>145&&!big)return;const t=this.add.text(Phaser.Math.Clamp(x,65,Math.max(65,this.scale.width-65)),Math.max(25,y-13),str,{fontFamily:'system-ui,sans-serif',fontSize:big?'19px':'13px',fontStyle:'bold',color:big?'#ffef90':'#ffffff',stroke:'#20472c',strokeThickness:big?5:3}).setOrigin(.5).setDepth(8);this.tweens.add({targets:t,y:t.y-38*this.unit,alpha:0,duration:big?680:440,ease:'Quad.Out',onComplete:()=>t.destroy()});}
 celebrate(){if(this.reduced)return;this.tweens.killTweensOf(this.peek);const w=this.scale.width;this.peek.setAngle(0);this.tweens.add({targets:this.peek,angle:-10,y:Math.min(this.scale.height*.27,95*this.unit)-8,duration:160,yoyo:true,onComplete:()=>this.peek.setPosition(w-50*this.unit,Math.min(this.scale.height*.27,95*this.unit))});}
 zoomies(){this.sweeping=true;hooks.toast(theme.special.name);hooks.special();const dog=this.add.image(-150,this.scale.height*.53,'mascot').setDepth(11);dog.setDisplaySize(205*this.unit,205*this.unit*dog.height/dog.width);const trail=this.add.graphics().setDepth(10);let last=0;
 this.tweens.add({targets:dog,x:this.scale.width+170,duration:850,ease:'Sine.InOut',onUpdate:()=>{dog.y=this.scale.height*.53+Math.sin(dog.x/23)*7*this.unit;dog.angle=Math.sin(dog.x/35)*4;trail.clear();if(!this.reduced){for(let i=0;i<5;i++){trail.lineStyle(3-i*.35,0xffe8a6,.4-i*.055);trail.beginPath();trail.moveTo(dog.x-65*this.unit-i*13,dog.y+(i-2)*12);trail.lineTo(dog.x-150*this.unit-i*14,dog.y+(i-2)*12);trail.strokePath();}}
 const caught=[...this.objects].filter(o=>o.x<dog.x+32*this.unit);if(caught.length){if(hooks.onPop(caught.length,null,true)){for(const o of caught)this.pop(o,false);}else {for(const o of caught)this.remove(o);}}if(dog.x-last>65){last=dog.x;this.burst(dog.x-60*this.unit,dog.y+30,0xfff3a4,5,true);}},onComplete:()=>{dog.destroy();trail.destroy();this.sweeping=false;if(!this.reduced)this.cameras.main.shake(100,.004);}});
 }
 drawHint(dt){
  this.hintRing.clear();
  if(!hooks.canPop()||this.sweeping)return;
  this.hintDelay-=dt;
  if(this.hintDelay<=0){
    this.hintDelay=900;
    const seen=new Set();
    this.hintGroup=[];
    for(const object of this.objects){
      if(seen.has(object)||object.y<object.r)continue;
      const group=connectedGroup(object,this.objects,7*this.unit);
      for(const member of group)seen.add(member);
      if(group.length>=2&&group.length>this.hintGroup.length)this.hintGroup=group;
    }
  }
  this.hintRing.lineStyle(2,0xffe599,.85);
  for(const object of this.hintGroup)if(this.objects.has(object))this.hintRing.strokeCircle(object.x,object.y,object.r*1.03);
 }
 update(_,dt){this.drawHint(dt);this.replenish+=dt;if(this.replenish>=55){this.replenish=0;this.fill();}for(const o of [...this.objects]){if(o.y>this.scale.height+100||o.y<-this.scale.height*1.3||!Number.isFinite(o.y)){this.remove(o);continue;}o.shadow.setPosition(o.x+2,o.y+o.r*.28);}}
};}
