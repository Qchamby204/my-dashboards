'use strict';

// Signature poses use their feet as the origin. All progress below is a
// fraction of the same clock as the hand-drawn effects and damage at .59.
// A dropped frame therefore never delays a dive or advances a hit.
const specialMotion=(s,v)=>{
 const {a,b,w,h,id,d,blocked,alt}=s;
 const {abs,min,max,sin,PI}=Math;
 const clamp=t=>min(1,max(0,t));
 const part=(lo,hi)=>clamp((v-lo)/(hi-lo));
 const ease=(lo,hi)=>{const u=part(lo,hi);return u*u*(3-2*u)};
 const hold=(lo,top,end,off)=>ease(lo,top)-ease(end,off);
 const leap=(lo,hi)=>{const u=part(lo,hi);return 4*u*(1-u)};
 const recoil=leap(.602,.755),pull=hold(.016,.193,.202,.355);
 const charge=(lo=.22,release=.635,end=.921)=>hold(lo,.59,release,end);
 const r=a.size,span=abs(b.x-a.x);
 // Paces are measured in actor lengths. Closing distance instead uses both
 // silhouettes, so a claw can reach the smaller rear figure on a phone.
 let pace=0,close=0,high=0,roll=0,zoom=0,low=0;
 let crouch=.073,lift=.219,attack=.421,leave=.706,land=.827,rest=.927;
 switch(id){
  case 2: // Bramblin plants the front paws, then clears the brambles.
   close=charge(.183,.621,.88);
   pace=-.066*pull+.09*leap(.174,.363);
   high=.24*leap(.178,.429)+.075*leap(.442,.59)+.14*leap(.628,.88);
   roll=-.22*leap(.174,.307)+.17*leap(.301,.44)-.108*recoil;
   low=.094;lift=.168;attack=.382;land=.865;break;
  case 5: // Blazorn rises on the far paw and hooks down with the near one.
   close=charge(.253,.62,.916);
   pace=-.11*pull+.04*leap(.44,.58);
   high=.42*leap(.196,.637)+.14*leap(.646,.916);
   roll=-.31*hold(.139,.253,.304,.469)+.255*leap(.405,.621)-.19*recoil;
   zoom=.062*leap(.405,.616);attack=.444;break;
  case 8: // Rillotl skims a swell that folds backwards on the return.
   close=charge(.185,.685,.955);
   pace=-.058*pull;
   high=.171*leap(.13,.374)+.178*leap(.38,.672)+.188*leap(.677,.902);
   roll=-.197*sin(PI*4*part(.155,.882))-.08*recoil;
   low=.062;leave=.741;land=.86;rest=.96;break;
  case 3: // Grovarch lowers the boughs, then sweeps up through a briar blade.
   close=charge(.283,.674,.932);
   pace=-.079*pull;
   high=.099*leap(.285,.509)+.102*leap(.538,.741)+.068*leap(.746,.927);
   roll=.127*hold(.07,.259,.413,.58)-.151*hold(.462,.596,.66,.818);
   low=alt?.154:.091;lift=.264;attack=.458;leave=.735;break;
  case 6: // Pyroclast stays low until its claws rake up on the last stride.
   close=charge(.249,.642,.894)**1.55;
   pace=-.128*hold(.02,.197,.255,.393);
   high=.067*leap(.228,.41)+.184*leap(.456,.696)+.123*leap(.701,.911);
   roll=.109*pull-.271*hold(.413,.604,.626,.772)+.157*leap(.744,.919);
   zoom=.079*leap(.45,.702);low=.074;attack=.451;leave=.687;break;
  case 9: // Tidalis rides the crest. The undertow pulls its tail home first.
   close=charge(.209,.649,.946)*.981;
   pace=-.063*pull;
   high=.321*leap(.136,.578)+.095*leap(.626,.931);
   roll=-.241*hold(.063,.201,.29,.446)+.267*leap(.369,.615)-.204*leap(.637,.923);
   low=alt?.136:.06;lift=.186;attack=.394;leave=.761;land=.877;rest=.96;break;
  case 49: // Umbrelune winds around its planted coils and snaps its hood.
   pace=-.088*hold(.055,.258,.276,.418)+.249*hold(.321,.522,.672,.91)-.081*recoil;
   high=.097*leap(.23,.538)+.041*leap(.692,.881);
   roll=-.223*hold(.131,.275,.287,.444)+.155*leap(.408,.637)-.088*recoil;
   zoom=.092*leap(.259,.652);low=alt?.145:.046;attack=.385;break;
  case 50: // Orison breaches, glides with the spectrum and banks back to sea.
   pace=-.071*pull+.283*hold(.163,.541,.611,.974);
   high=.354*leap(.095,.747)+.083*leap(.757,.982);
   roll=-.29*hold(.067,.207,.257,.541)+.247*leap(.43,.811)-.116*leap(.768,.966);
   zoom=-.077*leap(.081,.679);lift=.178;attack=.365;land=.857;rest=.959;break;
  case 51: // Mariven circles its pearl and gives it a second flick.
   pace=-.073*pull+.23*leap(.167,.544)+.15*leap(.567,.839);
   high=.294*leap(.155,.598)+.173*leap(.606,.894);
   roll=-.294*sin(4*PI*part(.09,.916))*leap(.07,.935);
   zoom=-.071*leap(.216,.565);lift=.162;leave=.696;rest=.901;break;
  case 52: // Basalhorn drives off both hooves, then digs in on contact.
   close=charge(.236,.739,.956);
   pace=-.093*pull-.049*recoil;
   high=.057*leap(.255,.38)+.043*leap(.389,.516)+.064*leap(.735,.898);
   roll=-.118*pull+.201*hold(.223,.461,.588,.694)-.093*recoil;
   low=alt?.134:.051;attack=.409;leave=.783;land=.896;rest=.967;break;
  case 53: // Rimeveil stalks, springs and rebounds off the ice.
   close=charge(.309,.608,.914);
   pace=-.112*hold(.076,.234,.293,.401);
   high=.238*leap(.286,.613)+.292*leap(.614,.891);
   roll=-.147*leap(.262,.438)+.199*leap(.395,.593)-.259*leap(.61,.856);
   low=alt?.145:.092;lift=.264;attack=.449;leave=.672;land=.831;break;
  case 54: // Aeralith climbs around the updraft, tightening each turn.
   pace=.181*hold(.215,.516,.674,.976)-.134*sin(4*PI*part(.095,.949))*leap(.02,.95);
   high=.352*leap(.103,.851)+.057*sin(4*PI*part(.103,.851));
   roll=-.31*sin(PI*3*part(.13,.931))*leap(.07,.953);
   zoom=-.12*leap(.11,.68);lift=.174;leave=.697;land=.867;rest=.951;break;
  case 123: // Astrava hangs high above the meteors before sounding.
   pace=-.038*pull+.21*hold(.263,.666,.674,.952);
   high=.351*hold(.112,.334,.442,.691)+.066*leap(.695,.897);
   roll=-.195*leap(.091,.392)+.311*hold(.331,.509,.6,.799)-.124*leap(.761,.941);
   zoom=-.117*hold(.108,.36,.435,.648);attack=.398;leave=.743;break;
  case 132: // Cantara pumps twice. The second downbeat releases the fan.
   pace=-.059*pull+.248*hold(.278,.54,.613,.952);
   high=.122*leap(.078,.272)+.312*leap(.274,.677)+.147*leap(.691,.935);
   roll=-.106*leap(.117,.337)+.229*hold(.336,.492,.563,.684)-.127*leap(.631,.901);
   lift=.192;attack=.397;leave=.671;land=.88;rest=.96;break;
  case 141: // Floravelle rears, stamps out a seed and steps clear of it.
   pace=-.066*pull+.31*hold(.211,.453,.579,.902);
   high=.198*leap(.117,.464)+.12*leap(.617,.873);
   roll=-.181*leap(.062,.376)+.222*leap(.332,.611)-.171*leap(.598,.842);
   lift=.17;attack=.366;leave=.679;land=.849;break;
  case 276: // Heliovar races just behind the coronal wheel.
   close=.964*charge(.193,.646,.95);
   pace=-.087*pull+.056*leap(.268,.496);
   high=.179*leap(.217,.547)+.092*leap(.656,.895);
   roll=-.111*pull+.122*leap(.313,.562)-.116*recoil;
   low=alt?.157:.082;attack=.388;leave=.727;land=.879;rest=.95;break;
  case 277: // Thalassyr folds the tentacles, drifts up and unfurls.
   pace=-.077*pull+.22*hold(.239,.578,.691,.965);
   high=.223*hold(.159,.356,.598,.875)+.056*leap(.47,.762);
   roll=-.314*leap(.139,.437)+.213*leap(.368,.731)-.12*leap(.686,.939);
   zoom=-.093*pull+.11*leap(.32,.758);attack=.401;leave=.752;land=.86;break;
  case 278: // Pyrovane launches almost vertically, then folds into a dive.
   close=charge(.321,.623,.903);
   pace=-.076*leap(.073,.368);
   high=.481*leap(.093,.603)+.197*leap(.624,.926);
   roll=-.349*leap(.116,.355)+.394*hold(.311,.506,.524,.631)-.235*leap(.609,.841);
   zoom=-.125*leap(.127,.535);low=.065;lift=.167;attack=.434;leave=.678;break;
  case 279: // Verdelune sways outwards with the vines, then winds back in.
   pace=.137*hold(.144,.469,.68,.916)-.132*sin(PI*3*part(.058,.912))*leap(.02,.946);
   high=.119*leap(.118,.475)+.183*leap(.479,.918);
   roll=-.209*sin(PI*3.5*part(.132,.876))*leap(.01,.953);
   zoom=.066*leap(.305,.764);attack=.373;leave=.746;land=.866;break;
  case 280: // Voltaurex paws once before driving its lightning antlers in.
   close=charge(.271,.638,.949)**1.24;
   pace=-.115*pull;
   high=.074*leap(.104,.238)+.155*leap(.266,.578)+.151*leap(.676,.924);
   roll=-.214*leap(.08,.331)+.178*hold(.29,.51,.568,.682)-.19*recoil;
   low=alt?.133:.087;lift=.221;attack=.437;leave=.713;land=.898;rest=.952;break;
  case 281: // Nivarael opens its wings in stages, rising with the six lances.
   pace=.11*hold(.296,.447,.556,.733)-.067*leap(.611,.893);
   high=.313*hold(.121,.283,.56,.856)+.09*leap(.305,.59)+.077*leap(.707,.933);
   roll=-.097*pull+.116*leap(.289,.521)-.118*leap(.547,.807);
   zoom=-.069*hold(.143,.442,.636,.841);lift=.169;attack=.417;leave=.683;land=.862;break;
  case 282: // Nyxara crouches behind the iris before darting out of the veil.
   close=charge(.332,.637,.864)**1.85;
   pace=-.109*hold(.09,.277,.32,.447);
   high=.106*leap(.253,.479)+.16*leap(.477,.682)+.136*leap(.685,.848);
   roll=-.126*hold(.12,.293,.33,.474)+.155*leap(.478,.634)-.137*leap(.659,.843);
   zoom=-.142*hold(.164,.309,.397,.553);low=.079;lift=.262;attack=.476;leave=.692;land=.799;rest=.902;break;
 }
 // Larger alternate poses keep the same skeleton and shorten the return
 // distance slightly when they meet the guard instead of the target.
 const n=v<crouch||v>=rest?0:v<lift||v>=land?1:v<attack||v>=leave?2:3;
 const flank=(r+b.size)*.5;
 const gap=blocked?.869:id===5||id===8?.725:.649;
 const reach=max(0,span-flank*gap);
 const depth=close+(1-close)*min(.29,max(0,pace)*r/max(span,1));
 const ground=a.floor+(b.floor-a.floor)*depth;
 const envelope=hold(0,.148,.879,1);
 const sizeAtDepth=max(.83,min(1.16,1+(b.size/r-1)*depth*.73));
 let scale=sizeAtDepth*(1+zoom+(alt?.036:0)*envelope);
 // Preserve upward movement for the rear fighter by reducing the height
 // of its arc to available sky, never by allowing its face behind the HUD.
 const top=min(a.floor-r,max(h*.148,min(93,h*.205)));
 const space=max(0,ground-top);
 const headroom=max(0,space-r*scale);
 const jump=r*(max(0,high)*(alt?1.1:1)+low*hold(attack-.047,.556,.671,leave+.09));
 const liftY=jump<=headroom?jump:headroom+(jump-headroom)*.19;
 scale=min(scale,max(.71,(space-liftY)/r));
 const y=ground-min(liftY,max(0,space-r*scale));
 // A tilt increases the horizontal footprint of a sprite. Preserve the
 // home mark exactly on frame zero and fit tight mobile formations.
 const margin=min(w*.49,r*scale*(.5+.19*abs(sin(roll*2))));
 const x=min(w-margin,max(margin,a.x+d*(close*reach+r*pace)));
 return {x,y,ground,rot:d*roll,n,scale}
};
