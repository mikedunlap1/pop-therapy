const KEY='pop-therapy:v1'; // preserve v1 lifetime count and sound settings
const num=v=>Number.isFinite(v)?Math.max(0,Math.round(v)):0;
export function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return {pops:num(x?.pops),sound:x?.sound!==false,best:{zen:num(x?.best?.zen),combo:num(x?.best?.combo),rush:num(x?.best?.rush)},mode:['zen','combo','rush'].includes(x?.mode)?x.mode:'zen'}}catch{return {pops:0,sound:true,best:{zen:0,combo:0,rush:0},mode:'zen'}}}
export function save(state){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
