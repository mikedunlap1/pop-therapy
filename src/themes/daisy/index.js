const root='/assets/daisy/';
export default {
 id:'daisy', name:"Daisy’s Pop Therapy", background:root+'backyard.webp', mascot:root+'run.webp',
 peek:root+'peek.webp', seated:root+'sit.webp', resting:root+'rest.webp', logo:root+'logo.webp',
 items:[
 {id:'ball',weight:18,radius:29,color:0xd9f45a,sound:'squeak'},
 {id:'bone',weight:14,radius:30,color:0xffdf9c,sound:'pop'},
 {id:'poop',label:'poopies',weight:9,radius:30,color:0xb57139,sound:'fart'},
 {id:'bowl',weight:10,radius:31,color:0x35d8e8,sound:'clink'},
 {id:'treat',weight:13,radius:29,color:0xffb745,sound:'pop'},
 {id:'frisbee',weight:12,radius:31,color:0xff6c7e,sound:'pop'},
 {id:'paw',weight:13,radius:28,color:0xc6a2ff,sound:'pop'},
 {id:'collar',weight:11,radius:30,color:0x64e5b9,sound:'clink'}].map(i=>({...i,sound:i.id==='poop'?'fart':i.id,asset:root+i.id+'.webp'})),
 lines:['Daisy approves. Probably.','Unpaid backyard therapist.','That was deeply unnecessary.','No meetings. Just snacks.','Daisy demands a treat.','Certified chaos.'],
 special:{name:'DAISY ZOOMIES!',sound:'bark',every:50}
};
