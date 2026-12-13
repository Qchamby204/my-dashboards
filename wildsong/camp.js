'use strict';
// Wayside conversations. The crew remembers past choices when they reach the lantern.
const camps=[
 [4,'Rabbit ears','Think you could tie this for me? Every time I try, I end up with a knot and one very short shoelace.',['Show her the knot','Trade shoes'],['You make a loop and push the second ear through. Mira does the other shoe. Then she unties it and does it again, smiling.','You set off in one another’s shoes. Before you make it past the fire both of you are laughing too hard to walk.'],'I was starting to think I couldn’t remember anything about Mum except the last day.'],
 [18,'The uniform','My sister sewed this pocket shut so I couldn’t fill it with frogs. That’s her voice in the jar I’m carrying.',['Ask her name','Offer him a needle'],['“Poppy.” Kit turns the jar over in his hands. “She keeps saying the same thing. You’ll be late, Kit.”','The stitches give way. He tucks the jar into the pocket just over his heart.'],'I joined the Collectors to get her back. They made me sign the receipt.'],
 [19,'Supper for two','Dad keeps putting out an extra plate. He says the tune will find its own way home if it can smell the stew.',['Set a place for it','Ask for his recipe'],['You sit very still. The wind rattles the spoon on the empty plate. Lio taps back with hers.','Lio names twelve spices. Bram calls out from the kitchen, “Salt. It’s just salt.”'],'There he goes. He hasn’t made a joke since I was seven.'],
 [4,'A promise','When we get to the tower, if there’s only one voice I can take back with me, what should I do?',['I’ll help you choose','We’ll go back for the rest'],['Mira lets out a long breath. “I didn’t know I was allowed to ask.”','Mira counts the jars in the drawing. You spend the next hour planning a boat big enough for all of them.'],'Save me a seat when we sail home. The one beside you.'],
 [16,'An invention','Here. My first pocket lighthouse. It points you towards the person who’s thinking about you.',['Try it','Inspect the gears'],['The beam lands on your wildling. Nell turns pink. “It’s also possible it just points at whoever’s hungry.”','Inside, a painted arrow spins on a bent pin. Below it Nell engraved a little map of the way home.'],'I made it for Mira. She keeps walking to the end of the pier at night.'],
 [4,'The right sound','Could you do the whistle again? Quietly. I want to make sure I remember which bit is yours.',['Whistle the first two notes','Wait for Mira to start'],['She lets the third note hang in the air. It wobbles, then steadies.','She starts a little too high. You both have to stand on your toes to reach the end of the tune.'],'There. Now we’ve got one that’s ours.'],
 [26,'Off duty','I know what you think of us. On the last rescue boat we used an empty jar to carry a newborn’s first cry to her father.',['What changed?','Who was the baby?'],['“We started keeping the jars.” Sable holds both palms up to the flames. “Every last one.”','Sable laughs. “You met her. You should see what she can do with a length of copper wire.”'],'Look under the lantern when you reach the top. There’s a catch on the left.'],
 [18,'Last watch','I keep counting the locks in that tower. There are nine. I’ve only got eight springs.',['Give Kit your ribbon','Pass him the compass'],['Kit threads the ribbon through his last spring. “Pull this when you hear your name. I’ll be on the other end.”','The needle twitches. Kit lifts it out and tries it in the practice lock. There’s a tiny click.'],'I’ll leave the door open behind us. Poppy hates closed doors.']
];
function campRest(){
 healAll();song([392,494,659]);
 const i=S.i,[actor,title,ask,opts,answers,last]=camps[i];
 modal('Trail camp','<div class="stack center"><div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p><h3>'+title+'</h3><p>'+castNames[actor]+' saved a seat by the fire.</p>'+btn(has('fire')?'Remember the evening':'Sit with '+castNames[actor],'evening()','primary')+(canPractise()?btn('Train a reserve partner','campRoster()','sea'):'')+btn('Back to the trail','closeUI()','small')+'</div>')
}
function evening(){
 const i=S.i,[actor,title,ask,opts,answers,last]=camps[i],c=chapterState();
 let which=c.fire||0;
 const again=has('fire');
 reelStart('Camp   /   '+title,bgLocal(),[
 [actor,ask,again?{}:{choices:opts.map((s,j)=>[s,()=>{which=j;if(i===5)whistle()}])}],
 ['By the fire',()=>answers[which]],
 [actor,last]
 ],()=>{
 if(!again){c.fire=which;flag('fire');S.items.brew++;save();toast('A night by the fire • +1 moon nectar')}
 },{ok:'Goodnight',exit:closeUI});
}
function campCount(){return books.filter((_,i)=>has('fire',i)).length}
function homeward(){
 const a=[];
 if(has('fire',0))a.push([4,S.chapter[0].fire===0?'One last thing. Give me your foot. There. Two rabbit ears, just how you showed me.':'Next year, I’m bringing two pairs of shoes. I refuse to limp all the way to the festival again.',{bg:2}]);
 if(has('fire',1))a.push([18,'The door flew open and I heard “You’ll be late, Kit!” I was. I stood there an hour just listening to her complain.',{bg:2}]);
 if(has('fire',5))a.push(['At the harbour','Mira whistles the tune the two of you made on the glacier. This time the last note comes out clear.',{bg:2,notes:[440,659,784]}]);
 if(campCount()===8)a.push(['A table for nine','A carpenter sets down the last bench. Nell’s little lighthouse turns slow circles over the supper table, unable to choose a favourite.',{bg:2}]);
 return a
}


// Hands-on challenges at the last seal in four of the vaults.
const mechanisms={
 1:['The salvage lift','Balance the cage. Put jars weighing exactly 9 kg on the empty hook. Tap a jar to lift it or set it down.',[0,0,0,0,0],'Leave the 6 kg and 8 kg jars on the floor. Try a pair that differ by one kilogram.','Kit ties the cage off with a scrap of blue ribbon. A tiny jar, small enough to fit a coat pocket, rolls out.'],
 3:['A tree remembers','Touch the rings from the earliest memory to the latest. Tap a ring again to take it out of the sequence.',[],'First came the tower test. Ada turned her ship, the last boat escaped, and the festival took place twelve years later.','A fresh green ring grows around the old burn mark. In the bark someone has carved a ninth name.'],
 5:['The frozen flag','A red flag reflects in the ice. The letters below it read K R A L. Turn the four wheels to spell the ship’s name.',[1,3,0,2],'Read from right to left. Turn each wheel until you see L A R K.','The letters fall away. Beneath the inscription is a child’s drawing of two hands holding a wheel.'],
 7:['The lantern circuit','Light all nine panes. Touching a pane flips its light and the lights directly above, below, left and right.',[0,1,0,1,0,1,0,1,1],'Reset, then press the top left, middle right, bottom centre and finally the very centre.','The glass ceiling fills with stars. For a moment the tower is transparent, and Mira can see all the way to the sea.']
};
let deviceState=null;
function tryDevice(n){
 const i=S.i,p=mechanisms[i];
 if(!p||n!==sealOrder().at(-1)||has('device'))return false;
 deviceState={n,i,values:[...p[2]],help:false};drawDevice();return true
}
const weights=[6,2,5,8,4],memories=['The last rescue boat','Bram tests the tower','A silent festival','Ada turns the Lark'];
function boxLoad(){return deviceState.values.reduce((a,v,j)=>a+weights[j]*v,0)}
function drawDevice(){
 const {n,i,values:v,help}=deviceState,[label,prompt,orig,tip]=mechanisms[i];
 let items=i===3?memories:v,progress=i===1?boxLoad()+' / 9 kg':i===3?v.length+' / 4 memories':i===5?v.map(a=>'LARK'[a]).join('   '):v.filter(Boolean).length+' / 9 lit';
 let grid=items.map((u,j)=>{
 let t=i===1?weights[j]+' kg':i===3?(v.includes(j)?(v.indexOf(j)+1)+'. ':'')+u:i===5?'LARK'[u]:u?ico('sun'):ico('moon');
 return '<button aria-label="'+(i===7?'Pane '+(j+1)+(u?' lit':' dark'):t)+'" class="deviceKey '+((i===3?v.includes(j):u&&i!==5)?'lit':'')+'" onclick="deviceTap('+j+')">'+t+'</button>'
 }).join('');
 modal(label,'<div class="stack center"><p>'+prompt+'</p><div class="machine"><div class="tiny gold">'+progress+'</div><div class="deviceGrid d'+i+'">'+grid+'</div></div><div class="grid">'+btn('Reset','tryDevice('+n+')','small')+btn('Hint','deviceState.help=true;drawDevice()','small')+'</div>'+(help?'<p>'+tip+'</p>':'')+'</div>')
}
function deviceTap(j){
 const {n,i,values:v}=deviceState;let solved=false;
 tone(notes[j%4],.24);
 if(i===1){v[j]^=1;solved=boxLoad()===9}
 if(i===3){if(v.includes(j))v.splice(v.indexOf(j),1);else v.push(j);solved=v.join('')==='1302';if(!solved&&v.length===4)toast('One of the rings is out of place.')}
 if(i===5){v[j]=(v[j]+1)%4;solved=v.join('')==='0123'}
 if(i===7){for(let k=0;k<9;k++)if(Math.abs(k%3-j%3)+Math.abs(Math.floor(k/3)-Math.floor(j/3))<=1)v[k]^=1;solved=v.every(Boolean)}
 if(!solved){drawDevice();return}
 flag('device');song([392,523,659,784]);closeUI();touchSeal(n)
}

