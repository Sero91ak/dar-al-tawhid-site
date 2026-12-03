(() => {
  'use strict';
  if (!window.isSecureContext || !window.PushManager || !window.Notification ||
      !navigator.serviceWorker || !/\bAndroid\b/i.test(navigator.userAgent) ||
      /DarAlTawhidAndroid|; wv\)/i.test(navigator.userAgent) ||
      window.DAR_KIDS_IOS_APP || window.DAR_KIDS_TEST_CONTAINER ||
      location.origin !== 'https://dar-al-tawhid.de') return;
  const launch = 'https://kids.dar-al-tawhid.de/kids/push';
  const actions = document.querySelectorAll('[data-kids-browser-push-link]');
  if (!actions.length || !window.DARKidsParentGate?.require) return;
  // No third-party SDK here, no automatic permission request and no profiling.
  fetch('https://kids.dar-al-tawhid.de/kids-push/ready', {credentials:'omit',
    cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'})
    .then(r=>r.ok ? r.text():null).then(version=>{
      if (version!=='kids-browser-push-v1') return;
      actions.forEach(button=>{
        button.hidden=false;
        button.addEventListener('click',()=>{
          window.DARKidsParentGate.require('parents',()=>location.assign(launch));
        });
      });
    }).catch(()=>{});
})();
