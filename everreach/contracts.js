// The sequence of regions and step indices is part of the hero save format.
// Each objective is [event, detail, optional count]. No first-visit event is required.
const routes = [
  {
    name:'Letters in the grass',
    steps:[
      ['kill','Briarwolves tore open a mailbag. Defeat three to recover the letters.',3],
      ['rescue','One letter has fresh ink. Help the stranded writer south of town.'],
      ['camp','Dry the wet pages at the eastern campfire. A map lies under the ink.'],
      ['scout','Visit the northwest lookout to check the hidden mail route.'],
      ['courier','Give Talan the letters and a safe route past the pack.']
    ],
    ending:'Talan opens the first letter. His daughter made it home.'
  },
  {
    name:'A bell for the miners',
    steps:[
      ['camp','Inspect the cracked shift bell at the eastern fire.'],
      ['courier','Ask Sera who could bend a bell made of solid copper.'],
      ['kill','Thornboars have copper in their bristles. Defeat four to gather wire.',4],
      ['rare','Hunt Redtusk southwest of town to recover the missing clapper.'],
      ['camp','Return to the eastern campfire to mend the bell.']
    ],
    ending:'A single clear note carries down the shafts. Three crews answer.'
  },
  {
    name:'The empty berth',
    steps:[
      ['scout','Count the boats from the northwest lookout. One berth stands empty.'],
      ['rescue','Follow the torn sailcloth south and help the stranded sailor.'],
      ['kill','Defeat five Iceclaws to recover the flares from the wreck.',5],
      ['camp','Light the flares at the eastern campfire to guide the crew home.'],
      ['courier','Give Nym the list of survivors before the tide turns.']
    ],
    ending:'Nym crosses out the last missing name. Every boat is accounted for.'
  },
  {
    name:'The false star',
    steps:[
      ['courier','Ask Corin why navigators keep turning their ships toward the cliffs.'],
      ['scout','Trace the second north star from the northwest lookout.'],
      ['kill','Defeat four Shardlings to collect scraps of mirrored glass.',4],
      ['dungeon','Clear the Observatory of Glass to stop the false star at its source.'],
      ['scout','Return to the northwest lookout to check the shipping lane.']
    ],
    ending:'Only one north star remains. The next ship turns safely into the channel.'
  },
  {
    name:'The gold nobody took',
    steps:[
      ['rescue','Help the stranded paymaster south of town. He lost a sealed ledger.'],
      ['kill','Defeat five Goldmanes to recover the scattered pages.',5],
      ['courier','Ask Fen about the extra names on the last page.'],
      ['elite','The Shard Warden holds the payroll seal. Defeat it near the cave.'],
      ['rescue','Take the seal back to the paymaster south of town.']
    ],
    ending:'The extra names belong to the porters. Each receives a full share.'
  },
  {
    name:'The borrowed heartbeat',
    steps:[
      ['scout','Follow the pulse in the roots to the northwest lookout.'],
      ['rare','Track Bluecrest southwest of town. Defeat it to free a trapped seed.'],
      ['courier','Show Ashra the seed before its light fades.'],
      ['camp','Warm the seed by the eastern campfire until the shell splits.'],
      ['rescue','Carry the sprout south to wake the stranded traveller.']
    ],
    ending:'The traveller wakes. Two steady heartbeats sound beneath the leaves.'
  },
  {
    name:'Cold iron',
    steps:[
      ['kill','Defeat six Coalhides to recover the forge crew’s iron tags.',6],
      ['camp','Heat the tags in the eastern campfire to reveal their marks.'],
      ['rescue','One tag is still warm. Find its owner south of town.'],
      ['elite','Defeat the Shard Warden near the cave to reclaim the forge key.'],
      ['courier','Return the key and the names of the lost smiths to Bryn.']
    ],
    ending:'Bryn stamps each name into the first blade from the restored forge.'
  },
  {
    name:'The ninth shadow',
    steps:[
      ['courier','Ask Miriel why eight towers cast nine shadows.'],
      ['kill','Defeat six Sunscales to make a lens that filters the glare.',6],
      ['scout','Use the lens at the northwest lookout to trace the extra shadow.'],
      ['dungeon','Clear Crown of Morning to recover the keeper’s hidden chart.'],
      ['camp','Hold the chart over the eastern fire to reveal the return path.']
    ],
    ending:'A ninth line burns into the chart. It ends at the courier’s door in Sunvale.'
  }
];

export function contract(p,i){
  const route=routes[i], state=p.contracts?.[i];
  const step=Math.min(4,state?.step||0), done=state?.step===5;
  const {0:event,1:detail,2:goal=1}=route.steps[step];
  return {
    name:route.name,detail:done?route.ending:detail,event:done?null:event,
    count:done?goal:state?.count||0,goal,step,done
  };
}

export function contractEvent(p,i,event){
  if(!routes[i])return null;
  const active=contract(p,i);
  if(active.done||active.event!==event)return null;
  const count=active.count+1, complete=count>=active.goal;
  p.contracts??=[];
  p.contracts[i]=complete?{step:active.step+1,count:0}:{step:active.step,count};
  return complete?{name:active.name,final:active.step===4}:null;
}
