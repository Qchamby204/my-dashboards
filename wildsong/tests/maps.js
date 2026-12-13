for(let i=0;i<8;i++)for(let phase of [0,1,2]){
 S={i,flags:{},area:phase===2?'vault':'coast',crests:i,won:0,caught:[1],x:phase===2?17:hubs[i],y:phase===2?24:42};if(phase)flag('span');generate();
 let fails=[];
 for(let p of landmarks){
 let r=route(S.x,S.y,p.x,p.y,true);
 if(phase||p.y>=27){if(!r)fails.push(p.id+' '+p.x+' '+p.y);hits++}
 else if(r)fails.push("EARLY "+p.id)
 }
 assert.deepEqual(fails,[],'Route on island '+i+' phase '+phase)
}
