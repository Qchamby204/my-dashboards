// Pictures shared by the trade, fishing, request, collection and town screens.
// trades.webp is 6 across and 4 down, fish.webp one column a region and one row
// a rarity. Both come from tools/blender/sheets.py.
const at=(sheet,x,y,cols,rows,extra='')=>'<i class="pic '+sheet+extra+'" aria-hidden="true" style="background-position:'+x*100/(cols-1)+'% '+y*100/(rows-1)+'%"></i>'
export const art={herbs:0,ore:1,hides:2,alchemy:3,smithing:4,cooking:5,rod:17,letter:18,hands:19,key:20,book:21,lantern:22,purse:23}
export const pic=(n,extra='')=>{const k=typeof n==='number'?n:art[n];return at('goods',k%6,Math.floor(k/6),6,4,extra&&' '+extra)}
export const recipePic=(id,extra)=>pic(6+id,extra)
export const fishPic=(i,rank,known=true)=>at('fishes',i,rank,8,4,known?'':' unknown')
export const facePic=cls=>at('faces',cls%3,Math.floor(cls/3),3,3)
export const beastPic=(n,known=true)=>at('beasts',n%3,Math.floor(n/3),3,2,known?'':' unknown')
// A painted strip of the region with the screen's name on it.
export const banner=(i,eyebrow,title,side='')=>'<header class="scene" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100/3+'%"><div><span class="eyebrow">'+eyebrow+'</span><h2>'+title+'</h2></div>'+(side&&'<div class="sceneSide">'+side+'</div>')+'</header>'
export const meter=(n,of,label)=>'<span class="meter" role="img" aria-label="'+label+'"><i style="width:'+Math.min(100,n/of*100)+'%"></i></span>'
export const activities=[
 ['Journey','Challenges','Dungeons, Tower and Raids','lantern'], ['Market','Market','Buy, sell and stock up','purse'], ['Notes','Field notes','Task books and collections','book'],
 ['Requests','Local requests','Small favours in each town','letter'],['Fishing','Fishing','Four fish in every pool','rod'],
 ['Bonds','Companions','Follow their stories','hands'],['Standing','Reputation','Your name in each town','key'],['Stable','Stable','Who you ride, who follows','hides'],['Settings','Settings','Danger, sound, controls and backups','smithing']]
export const activityGrid=()=>'<div class="activities">'+activities.map(([a,n,s,k])=>'<button class="tile" data-act="'+a+'">'+pic(k)+'<span><b>'+n+'</b><small>'+s+'</small></span></button>').join('')+'</div>'
