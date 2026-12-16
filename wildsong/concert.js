'use strict';
// A Finale spends the shared meter on a priority attack. It uses the
// species' voice, even when its signature is out of uses or unequipped.
const soloTitles={
 1:'First bud',2:'Wildwood rush',3:'Forest cathedral',
 4:'Little sun',5:'Crimson updraft',6:'Caldera sunrise',
 7:'Skipping stones',8:'Pearl carousel',9:'Crown of breakers',
 49:'Moonless sea',50:'The ninth bell',51:'Pearl constellation',52:'Road of glass',
 53:'Northern crown',54:'Eye of the gale',123:'The sky below',132:'Choir of wheels',141:'Walking forest',
 276:'First horizon',277:'The ocean opens',278:'Volcanic dawn',279:'Orchid canopy',
 280:'Tempest antlers',281:'Sixfold halo',282:'Midnight mirror'
};
const codaGifts=[
 null,
 ['Restore 18% HP to your lead.',()=>perkHeal(ally(),maxhp(ally())*.18,'Bloom')],
 ['Your next hit deals 25% more damage.',()=>boostLead(.25)],
 ['Clear burn and slow. Restore 12% HP to your lead.',()=>{B.us.burn=0;B.us.slow=false;perkHeal(ally(),maxhp(ally())*.12,'Tide')}],
 ['Clear slow and gain 20% speed until switching.',()=>{B.us.slow=false;B.us.tailwind=true}],
 ['Recover one Harmony note.',()=>{B.h=Math.min(4,B.h+1)}],
 ['Reduce the next hit you take by 40%.',()=>shieldLead(.4)],
 ['Lower the foe’s attack by one stage.',()=>{B.them.atk=Math.max(-2,B.them.atk-1)}],
 ['Remove the foe’s attack, defence and speed boosts.',()=>{B.them.atk=Math.min(0,B.them.atk);B.them.def=Math.min(0,B.them.def);delete B.them.sail;delete B.them.tailwind}],
 ['Remove your attack and defence penalties. Clear burn and slow.',()=>{B.us.atk=Math.max(0,B.us.atk);B.us.def=Math.max(0,B.us.def);B.us.burn=0;B.us.slow=false}]
];
const specialGifts={
 3:['Heal every standing partner for 12% HP.',()=>healChorus(.12)],
 6:['Raise your attack by one stage and clear slow.',()=>{B.us.atk=Math.min(2,B.us.atk+1);B.us.slow=false}],
 9:['Cleanse burn and slow. Reduce the next hit by 30%.',()=>{B.us.burn=0;B.us.slow=false;shieldLead(.3)}],
 49:['Erase the foe’s boosts and heal 10% HP.',()=>{codaGifts[8][1]();perkHeal(ally(),maxhp(ally())*.1,'Moon')}],
 50:['Recover a note and heal every standing partner for 8% HP.',()=>{codaGifts[5][1]();healChorus(.08)}],
 51:['Heal 20% HP and clear burn.',()=>{B.us.burn=0;perkHeal(ally(),maxhp(ally())*.2,'Pearl')}],
 52:['Ready Guard and charge the next hit by 20%.',()=>{B.restUntil=0;boostLead(.2)}],
 53:['Lower the foe’s attack and clear slow.',()=>{codaGifts[7][1]();B.us.slow=false}],
 54:['Gain speed and ready Guard.',()=>{codaGifts[4][1]();B.restUntil=0}],
 123:['Reduce the next hit by 35% and clear burn.',()=>{shieldLead(.35);B.us.burn=0}],
 132:['Clear slow and recover one Harmony note.',()=>{B.us.slow=false;codaGifts[5][1]()}],
 141:['Heal the whole standing party for 10% HP and clear your burn.',()=>{healChorus(.1);B.us.burn=0}],
 276:['Remove your penalties and ready Guard.',()=>{codaGifts[9][1]();B.restUntil=0}],
 277:['Heal 10% HP and slow the foe.',()=>{B.them.slow=true;perkHeal(ally(),maxhp(ally())*.1,'Deep')}],
 278:['Lower defence by one stage and charge your next hit by 15%.',()=>{B.them.def=Math.max(-2,B.them.def-1);boostLead(.15)}],
 279:['Heal 15% HP and reduce the next hit by 20%.',()=>{perkHeal(ally(),maxhp(ally())*.15,'Orchid');shieldLead(.2)}],
 280:['Remove enemy boosts and recover one note.',()=>{codaGifts[8][1]();codaGifts[5][1]()}],
 281:['Raise defence by one stage and clear slow.',()=>{B.us.def=Math.min(2,B.us.def+1);B.us.slow=false}],
 282:['Remove the foe’s boosts and lower defence by one stage.',()=>{codaGifts[8][1]();B.them.def=Math.max(-2,B.them.def-1)}]
};
function healChorus(amount){
 for(const f of party())if(f.hp)f.hp=Math.min(maxhp(f),f.hp+Math.ceil(maxhp(f)*amount));
 popup('Party healed',true,'#abffcf')
}
const codaTitle=id=>soloTitles[id]||moves['s'+id].name;
const codaGift=id=>specialGifts[id]||codaGifts[affinity[id]];
function canFinishSong(){
 return !!B&&mode==='battle'&&!busy&&B.h>=4&&!B.finaleId&&!!ally().hp&&!B.us.stun&&!!opponent().hp
}
function finaleMove(id){
 const sig=moves['s'+id];
 return {key:sig.key,name:codaTitle(id),p:sig.p,t:affinity[id],finale:id,fx:wild()?'mercy':''}
}
function resolveFinale(actor){
 codaGift(actor.id)[1]();
 return wild()&&opponent().hp===1?' Left 1 HP.':''
}
function codaRange(){
 if(B.switchTo!=null)return null;
 const a=ally(),b=opponent(),m=finaleMove(a.id);
 return [.9,1.06].map(roll=>tacticalDamage(true,damage(a,b,m,B.us,B.them,true,false,roll),true,m,true))
}
function finaleLink(){
 if(B.finaleId)return '<small>'+codaTitle(B.finaleId)+' · Finale used this battle</small>';
 return btn(ico('note')+' Finale · '+codaTitle(ally().id)+' · '+B.h+'/4','finaleMenu()',B.h>=4?'primary':'sea',!ally().hp)
}
function finaleMenu(){
 if(!B||mode!=='battle'||busy||B.finaleId||!ally().hp)return;
 const a=ally(),t=affinity[a.id],e=B.foes[B.switchTo??B.index],range=codaRange();
 const amount=range?(range[0]===range[1]?range[0]:range.join('–'))+' HP':'After switch';
 const bonus=strong(t,affinity[e.id]);
 const warning=wild()&&B.h>=4&&e.hp<=maxhp(e)/2&&(S.items.chime||S.items.prism);
 const safe=wild()?'<small>Leaves at least 1 HP and clears the foe’s burn.</small>':'';
 const action=B.us.stun?'Dazed · Recover first':B.h<4?'Needs '+(4-B.h)+' more notes':'Perform Finale · 4 notes';
 const how=S.hold?'Holding · Ordinary moves keep your notes':'Release · At four notes, your next ordinary hit spends them';
 const play='turn(\'finale\','+a.id+','+B.turn+')';
 modal('Harmony','<div class="soloCard"><div class="soloView" style="--back:url('+guideBackdrop(a.id)+');--aura:'+accents[t]+'">'+img(a.id)+'<div><small>'+names[a.id]+' · '+types[t]+'</small><strong>'+codaTitle(a.id)+'</strong></div></div>'+
 '<div class="soloRead"><span>'+amount+'<small>'+(range?'Before critical hits':'Kit sends in '+name(e))+'</small></span><span>'+(bonus>1?'Strong':bonus<1?'Resisted':'Neutral')+'<small>vs. '+name(e)+'</small></span></div>'+
 '<p>Strike before the foe attacks. '+codaGift(a.id)[0]+'</p>'+safe+
 (warning?btn('Befriend now · 100% with four notes','captureUI()','sea')+'<small>A Finale spends the notes that guarantee this catch.</small>':'')+
 btn(action,play,'primary',!canFinishSong())+
 '<small>Once per team each battle. Uses your turn. Burst stays separate.</small>'+
 '<div class="noteSetting"><span>'+how+'</span>'+btn(S.hold?'Release':'Hold','toggleNotes(false);finaleMenu()','small')+'</div>'+
 btn('Battle plan','tacticsMenu()','small')+'</div>')
}
function legendGauge(){
 const e=opponent(),threshold=Math.floor(maxhp(e)*.5),beat=legendById(e.id).beat;
 const left=(beat-B.turn%beat)%beat;
 const cue=B.them.stun?'Dazed':left?'Heavy in '+left:heavyTurn()?'Heavy now':'';
 const hint=e.hp<=threshold?(B.descent?'Phase II · Befriend':'Befriend'):'Aim for '+threshold+' HP';
 return '<button class="statusPill legendRhythm" onclick="tacticsMenu()">'+hint+' · '+cue+'</button>'
}
function legendBreak(){
 if(motionLow||quick||typeof requestAnimationFrame!=='function')return;
 const id=opponent().id,t=affinity[id];
 tone(147,.45,.043);
 if(!B.descent)song(sealSong[fieldId()].slice().reverse(),.03);
 const flare=document.createElement('div');
 flare.className='tideFlash';flare.style.setProperty('--cast',accents[t]);
 $('field').append(flare);setTimeout(()=>flare.remove(),940)
}
