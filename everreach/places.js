// Where each land keeps its usual places, in metres east and south of the middle of town. No two lands
// share a layout, so text never says "the northwest lookout" by heart: ask way() or heading() instead.
// The road north forks to the dungeon on one side and the keeper on the other. Three lands are mirrored.
const at=(camp,scout,rescue,vault,chest,rare)=>({camp,scout,rescue,vault,chest,rare})
export const spots=[
 at([53,11],[-32,-62],[8,58],[-57,-9],[38,35],[-48,42]),
 at([-9,53],[-47,33],[42,50],[10,-61],[-45,-12],[57,10]),
 at([-50,13],[33,52],[4,-56],[-34,49],[44,25],[-10,64]),
 at([-50,-13],[55,10],[-48,28],[16,58],[-27,43],[49,49]),
 at([24,46],[-26,52],[-56,-5],[51,29],[4,-49],[-51,36]),
 at([58,-5],[-55,19],[49,34],[-30,52],[11,46],[-56,-10]),
 at([-4,-52],[-57,-10],[56,-5],[10,59],[-46,16],[-31,54]),
 at([51,9],[15,57],[-56,-6],[-52,30],[35,29],[-5,-62])
]
// 1 when the dungeon is northwest and the keeper northeast, -1 the other way round.
export const side=k=>k===2||k===4||k===7?-1:1
export const cave=k=>k?[-44*side(k),-40.4]:[-46,-40],throne=k=>[46*side(k),-40],warden=k=>k?[-43*side(k),-36]:[-66,-26]
const names=['north','northeast','east','southeast','south','southwest','west','northwest']
// The way from one place to another, in a word.
export const heading=(u,v)=>names[Math.round((Math.atan2(u,-v)/(Math.PI/4)+8))%8]
const spot=(k,what)=>what==='cave'?cave(k):what==='boss'?throne(k):what==='elite'?warden(k):spots[k][what]
export const way=(k,what)=>heading(...spot(k,what))
// Turns "{scout} lookout" into "northwest lookout" for the land it is said in.
export const placed=(k,line)=>line.replace(/\{(\w+)\}/g,(_,w)=>way(k,w))
