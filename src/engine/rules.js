export const MODES={
 zen:{title:'Zen',description:'Tap or swipe. No timer, no losing. Pure relaxation.',duration:null},
 combo:{title:'Combo',description:'12 moves. Tap touching matches together. Groups of 4+ earn your move back.',duration:null},
 rush:{title:'Rush',description:'60 seconds to rack up points. The timer starts on your first pop.',duration:60000}
};
export class Round {
 constructor(mode='zen',powerGoal=50){this.powerGoal=powerGoal;this.reset(mode)}
 reset(mode){this.mode=Object.hasOwn(MODES,mode)?mode:'zen';this.score=0;this.pops=0;this.streak=0;this.bestChain=0;this.lastAt=-Infinity;this.power=0;this.deadline=null;this.ended=false;this.multiplier=1;this.largestGroup=0;this.moves=12;return this}
 tick(now){if(this.deadline!==null&&now>=this.deadline)this.ended=true;if(now-this.lastAt>900){this.streak=0;this.multiplier=1}return this.remaining(now)}
 remaining(now){return this.mode==='rush'?Math.max(0,this.deadline===null?60:Math.ceil((this.deadline-now)/1000)):null}
 hit(count,now,{sweep=false}={}){
  if(!Number.isInteger(count)||count<1||this.ended)return null;
  this.tick(now);if(this.ended)return null;
  if(this.mode==='rush'&&this.deadline===null){if(sweep)return null;this.deadline=now+MODES.rush.duration;}
  const prev=this.multiplier;
  if(!sweep){this.streak+=count;this.bestChain=Math.max(this.bestChain,this.streak);this.multiplier=Math.min(5,1+Math.floor(this.streak/5));this.lastAt=now;this.largestGroup=Math.max(this.largestGroup,count);}
  this.pops+=count;
  const points=sweep?count*50:count*100*this.multiplier+(this.mode==='combo'&&count>1?count*(count-1)*40:0);
  this.score+=points;
  if(this.mode==='combo'&&!sweep&&count<4){
    this.moves--;
    if(this.moves===0)this.ended=true;
  }
  if(!sweep)this.power+=count;
  const powerReady=this.power>=this.powerGoal;
  if(powerReady)this.power=0;
  return {points,multiplier:this.multiplier,leveled:this.multiplier>prev,powerReady,streak:this.streak};
 }
}
export function connectedGroup(start,items,margin){const group=[start],seen=new Set(group);for(let i=0;i<group.length;i++){const a=group[i];for(const b of items){if(!seen.has(b)&&b.item.id===start.item.id&&Math.hypot(a.x-b.x,a.y-b.y)<=a.r+b.r+margin){seen.add(b);group.push(b);}}}return group;}
