/* Reminders entry. Sits in the app's Settings page where there is one, otherwise at the foot of the page. */
(()=>{
 const names={'life-map.html':'life-map','the-library.html':'library','life-ledger.html':'ledger','workout-forge.html':'forge','communication-trainer.html':'communicator','the-chef.html':'chef'};
 const file=location.pathname.split('/').pop(),app=names[file];if(!app)return;
 const settings=window.SuiteSettings;
 const link=document.createElement('a');link.href='reminders.html?app='+app;link.textContent='Manage reminders';link.setAttribute('aria-label','Manage reminders');
 const box=document.createElement('div');box.append(link);
 if(settings){link.className='suite-settings-button';box.className='suite-reminders';box.id='suite-reminders';}
 else{
  box.style.cssText='text-align:center;padding:24px 16px calc(130px + env(safe-area-inset-bottom));font:inherit;';link.textContent='Reminders';
  link.style.cssText='display:inline-flex;align-items:center;min-height:44px;padding:10px 20px;border:1px solid currentColor;border-radius:999px;color:inherit;text-decoration:none;';
 }
 if(['library','ledger'].includes(app)){
  const details=document.createElement('details');details.dataset.reminderCompletion='';
  if(!settings)details.style.cssText='text-align:left;max-width:600px;margin:18px auto 0;padding:16px;border:1px solid currentColor;border-radius:20px;overflow-wrap:anywhere;';
  box.append(details);
  const script=document.createElement('script');script.src='shared/reminder-completion.js?v=45c16e32e795';document.head.append(script);
 }
 if(settings)settings.place('reminders',box);else document.body.append(box);
})();
