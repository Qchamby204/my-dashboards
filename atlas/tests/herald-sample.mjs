// Invented content for Herald checks and its Atlas preview. Never put real scripts here: this repository is public.
const entry=(id,group,title,meta,rel,parts)=>({id,group,title,meta,rel,parts});
const talk='A garden bed looks finished the day you plant it. It is not.\n\nThe roots decide what happens in August. Water deeply once, then leave it alone for a while.\n\nTry one bed this way and compare it with the bed you water every day.';
export const library=[
  entry('S01','Scripts','Water Less, Grow More','Garden basics',['R01'],[['Recording script',talk],['LinkedIn copy','I stopped watering every day. The tomatoes got better.\n\nWhat would you test first?'],['Hook options','1. Your garden may be thirsty because you water it.\n2. One deep soak beats seven sprinkles.'],['Short 1','The one-bed test\n\nWater one bed deeply. Water the other a little each day. Check both in August.'],['Short 2','Look at the roots\n\nPull one weed and look at the root. That tells you how you have been watering.']]),
  entry('S02','Scripts','The Compost You Already Have','Garden basics',[],[['Recording script','Most kitchens make enough compost for one bed.\n\nStart with peels and dry leaves.'],['LinkedIn copy','Your compost pile is already in the kitchen.'],['Short 1','Peels first\n\nKeep a bowl by the sink for one week.']]),
  entry('S03','Scripts','Plant for the Second Harvest','Seasons',[],[['Recording script','The second harvest starts while the first one is still on the plant.'],['LinkedIn copy','Plan the second harvest first.'],['Short 1','Two dates\n\nWrite down the date you plant and the date you replant.']]),
  entry('V01','Video ideas','The Tomato That Waited','Entertainment Short',['R01'],[['Story and payoff','A gardener forgets one tomato plant for a week. It is the only one that survives the heat.']])
];
export const brain={sections:[{id:'who',title:'Who it is for',lines:['New gardeners with one small bed']},{id:'never',title:'Never say',lines:['miracle']}],changes:[]};
