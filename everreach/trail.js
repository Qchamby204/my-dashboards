// What the gold marker leads to. The hero follows one thing at a time: a side quest, a bounty, a request, a
// companion's lead, a town errand, something to gather, a pool, or a place picked on the map. With none of
// them the marker goes back to the story. Every screen that starts a trail calls `untrack` first, so the
// last thing asked for is always the one on show. Older saves keep each trail in its own field.
export function untrack(p){
 p.trackSide=false;p.trackBounty=null;delete p.trackAt;delete p.pin
 if(p.trades)p.trades.track=''
 if(p.requests)p.requests.active=-1
 if(p.fishing)p.fishing.track=null
 if(p.pacts)p.pacts.active=-1
 if(p.standing)p.standing.task=''
 if(p.hunt)delete p.hunt.track
}
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
// kind: side, bounty, request, bond, trade, fish, town, hunt or pin. at: the land it belongs to.
export function track(p,kind,id,at){
 untrack(p)
 if(kind==='side'){p.trackSide=true;p.trackAt=at}
 else if(kind==='bounty'){p.trackBounty=id;p.trackAt=at}
 else if(kind==='request'){const s=p.requests=dict(p.requests);s.answers=dict(s.answers);s.visits=dict(s.visits);s.active=id}
 else if(kind==='bond'){p.pacts=dict(p.pacts);p.pacts.active=id}
 else if(kind==='trade')(p.trades=dict(p.trades)).track=id
 else if(kind==='fish')(p.fishing=dict(p.fishing)).track=id
 else if(kind==='town'){const s=p.standing=dict(p.standing);s.town=at;s.task=id}
 else if(kind==='hunt')(p.hunt=dict(p.hunt)).track=1
 else if(kind==='pin')p.pin={x:id.x,z:id.z,n:String(id.n).slice(0,40),key:id.key||'',...(id.say&&{say:String(id.say).slice(0,80)})}
}
export const following=p=>!!(p.trackSide||p.trackBounty||p.trades?.track||p.requests?.active>=0||Number.isInteger(p.fishing?.track)||p.pacts?.active>=0||p.standing?.task||p.hunt?.track&&p.hunt.task||p.pin)
// A place picked on the map, or nothing when the save holds nonsense.
export const pinned=p=>p.pin&&Number.isFinite(p.pin.x)&&Number.isFinite(p.pin.z)?p.pin:null
