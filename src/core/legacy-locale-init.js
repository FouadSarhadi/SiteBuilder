/* @include locales/en.js */
/* @include locales/fa.js */
/* @include locales/initial-patches.js */
function setLanguage(l){lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='fa'?'rtl':'ltr';$('langBtn').textContent=l==='fa'?'EN':'FA';document.querySelectorAll('[data-t]').forEach(el=>el.textContent=(l==='fa'?fa:en)[el.dataset.t]||'');persist();window.refreshProcessStage?.();runAfter('setLanguage',l)}$('langBtn').onclick=()=>setLanguage(lang==='fa'?'en':'fa');readLink();setLanguage(lang);refresh();panelOpen(false);
