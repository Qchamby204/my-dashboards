// The DM and the printable sheet share one set of prompts. No client data is collected.
(()=>{
  'use strict';
  const title='Retirement Income Map';
  const start='When do you expect your first Canada Pension Plan (CPP) payment?';
  const intro='Compare a typical month before and after that payment. Use after-tax amounts for income and withdrawals.';
  const columns=['Monthly budget','Before CPP','After CPP'];
  const rows=[
    'Bills and everyday spending',
    'Income excluding CPP and withdrawals',
    'Planned savings withdrawals',
    'Expected CPP payment',
    'Total income and withdrawals',
    'Surplus or gap (total minus spending)'
  ];
  const questions=[
    'Which bill comes due first after your last paycheque? Which account will cover it?',
    'If there’s a gap, what could cover it?',
    'What would change with a different CPP start date?'
  ];
  const text=[
    title, start+' ______', intro,
    [columns.join('  |  '),...rows.map(row=>row+'   ____  |  ____')].join('\n'),
    ...questions.map(q=>q+' ______')
  ].join('\n\n');

  const sheet=`<article class="hm-sheet">
    <div class="hm-heading">
      <svg aria-hidden="true" focusable="false" width="52" height="38" viewBox="0 0 52 38" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <path d="M12 24a14 14 0 1 1 28 0M3 24h46M10 30h32m-25 6h18"/>
      </svg>
      <h2>${title}</h2>
    </div>
    <p class="hm-prompt">${start}</p>
    <p>${intro}</p>
    <table>
      <thead><tr>${columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row=>`<tr><th scope="row">${row}</th><td></td><td></td></tr>`).join('')}</tbody>
    </table>
    ${questions.map(q=>`<p class="hm-prompt">${q}</p>`).join('')}
  </article>`;
  const css=`
    html:has(#hm-map[open]),body:has(#hm-map[open]){overflow:hidden!important}
    #hm-map,#hm-paper{
      --hm-bronze:var(--neo-accent,#82471d);--hm-rule:var(--neo-line,#aba29a);
      background:var(--neo-content-surface,#fffdf9);color:var(--neo-ink,#242539);
      font:400 1rem/1.45 var(--neo-font,Figtree,system-ui,sans-serif);
      text-align:left;overflow-wrap:anywhere;
    }
    #hm-map{
      position:fixed;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);
      margin:auto;padding:0;border:0;border-radius:24px;width:44rem;
      max-width:calc(100% - 20px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));
      max-height:calc(100% - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
      overflow:auto;overscroll-behavior:contain;
    }
    #hm-map::backdrop{background:rgba(20,19,36,.68)}
    #hm-map .hm-tools{display:flex;align-items:center;justify-content:space-between;gap:6px;
      position:sticky;top:0;background:var(--neo-inset,#f1ebe3);padding:10px 14px;border-bottom:1px solid #d4ccc4}
    #hm-map button[data-hm]{appearance:none;cursor:pointer;font:650 .92rem/1.25 var(--neo-font,Figtree,system-ui,sans-serif);
      background:transparent;color:var(--neo-ink,#332c3d);min-height:44px;min-width:44px;white-space:normal;overflow-wrap:anywhere;
      padding:8px 12px;border:0;border-radius:32px;box-shadow:none}
    #hm-map button[data-hm=print]{color:var(--neo-canvas,white);background:var(--hm-bronze)}
    #hm-map button[data-hm]:focus-visible{outline:3px solid #393365;outline-offset:2px}
    #hm-map button[data-hm]:active{filter:brightness(.78);text-decoration:underline}
    :is(#hm-map,#hm-paper) .hm-sheet{display:block;margin:0;padding:clamp(16px,5vw,40px)}
    :is(#hm-map,#hm-paper) .hm-heading{display:flex;align-items:center;gap:14px;margin-bottom:1.5em}
    :is(#hm-map,#hm-paper) svg{color:var(--hm-bronze);flex:none}
    :is(#hm-map,#hm-paper) h2{margin:0;color:inherit;font:750 2em/1.08 var(--neo-font,Figtree,system-ui,sans-serif);letter-spacing:-.035em}
    :is(#hm-map,#hm-paper) p{margin:0;color:inherit;font:inherit}
    :is(#hm-map,#hm-paper) .hm-prompt{font-weight:600;padding-bottom:2em;border-bottom:1px solid var(--hm-rule);margin-bottom:1.2em}
    :is(#hm-map,#hm-paper) .hm-prompt:last-child{margin:0}
    :is(#hm-map,#hm-paper) table{border-collapse:collapse;table-layout:fixed;width:100%;margin:1em 0 1.65em;color:inherit;font:inherit}
    :is(#hm-map,#hm-paper) :is(th,td){text-align:center;font-size:.94em;font-weight:500;line-height:1.3;padding:.76em .36em;border-bottom:1px solid var(--hm-rule)}
    :is(#hm-map,#hm-paper) th:first-child{text-align:left;width:48%;padding-left:0}
    :is(#hm-map,#hm-paper) tr>*+*{border-left:1px solid var(--hm-rule)}
    :is(#hm-map,#hm-paper) :is(thead tr,tbody tr:last-child)>th{font-weight:750;color:var(--hm-bronze)}
    :is(#hm-map,#hm-paper) thead th{border-bottom:2px solid var(--hm-bronze)}
    #hm-paper{display:none!important}
    @media screen and (max-width:28rem){#hm-map h2{font-size:1.5em}#hm-map svg{width:36px}}
    @media screen and (max-height:26rem){#hm-map .hm-tools{position:static}}
    @media(prefers-contrast:more),(prefers-reduced-transparency:reduce){
      #hm-map::backdrop{background:#1b1928}
      #hm-map{--hm-rule:#413d46}
    }
    @page{margin:0}
    @media print{
      html:has(#hm-paper),html body:has(#hm-paper){
        display:block!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;
        overflow:visible!important;background:white!important;
      }
      html body:has(#hm-paper)>:not(#hm-paper),body:has(#hm-paper)::before,body:has(#hm-paper)::after,#hm-map::backdrop{display:none!important}
      html body #hm-paper{display:block!important;box-sizing:border-box;width:100%;margin:0;padding:14mm;background:white;font-size:12pt}
      html body #hm-paper,html body #hm-paper .hm-sheet{
        --hm-bronze:#713c15;--hm-rule:#aba29a;color-scheme:light;background:white!important;color:#212232!important;
      }
      html body #hm-paper :is(h2,p,th,td){color:#212232!important;background:white!important;border-color:#aba29a!important}
      html body #hm-paper :is(thead tr,tbody tr:last-child)>th{color:var(--hm-bronze)!important}
      #hm-paper .hm-sheet{padding:0}
      #hm-paper :is(tr,p){break-inside:avoid}
      #hm-paper .hm-prompt{padding-bottom:12mm}
      #hm-paper :is(th,td){padding-block:3.6mm}
    }`;

  function preview(){
    const current=document.getElementById('hm-map');
    if(current) return current;
    const style=document.createElement('style');
    style.textContent=css;
    const modal=document.createElement('dialog');
    modal.id='hm-map';
    modal.setAttribute('aria-label',title);
    modal.innerHTML=`<div class="hm-tools">
      <button type="button" data-hm="print">Print or save as PDF</button>
      <button type="button" data-hm="close" autofocus>Close</button>
    </div>${sheet}`;
    // A normal-flow copy prints in full even when the dialog is scrolled.
    const paper=document.createElement('div');
    paper.id='hm-paper';
    paper.innerHTML=sheet;
    modal.querySelector('[data-hm=print]').onclick=()=>window.print();
    modal.querySelector('[data-hm=close]').onclick=()=>modal.close();
    modal.addEventListener('close',()=>{modal.remove();paper.remove();style.remove();},{once:true});
    document.head.append(style);
    document.body.append(modal,paper);
    modal.showModal();
    return modal;
  }
  globalThis.HeraldMap=Object.freeze({text,preview});
})();
