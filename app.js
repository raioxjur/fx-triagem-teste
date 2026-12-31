'use strict';
const cfg = window.escritorio;
const $ = selector => document.querySelector(selector);
const dialog = $('dialog'), panel = $('#panel');
const paths = {
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  chat:'M20 11.5a8.5 8.5 0 0 1-12 7.8L3 21l1.5-5A8.5 8.5 0 1 1 20 11.5ZM8 8q1 6 7 7l1-2-2-1-1 1q-2-1-3-3l1-1-1-2z',
  car:'m4 10 2-5h12l2 5M3 10h18v8H3zM5 18v2m14-2v2M6 14h2m8 0h2',
  doc:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6',
  id:'M2 5h20v14H2zM6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-1 6q3-5 6 0m3-6h5m-5 4h4'
};
document.querySelectorAll('[data-i]').forEach(el=>{el.innerHTML='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[el.dataset.i]+'"/></svg>'});
$('#office').textContent=[cfg.responsavel,cfg.registroOAB,cfg.horarioComFuso].filter(Boolean).join(' · ');
if(/^https:\/\//.test(cfg.urlPublica)){const link=document.createElement('link');link.rel='canonical';link.href=cfg.urlPublica;document.head.append(link)}
function show(title,content){
  panel.innerHTML='<h2 id="dialog-title">'+title+'</h2>'+content;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if(!dialog.open)dialog.showModal();
  $('#close').focus();
}
$('#close').onclick=()=>dialog.close();
let promptEvent;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
function installed(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone}
document.querySelectorAll('header button.install,footer button.install').forEach(el=>{
  if(installed())el.hidden=true;
  el.onclick=async()=>{
    if(promptEvent){const event=promptEvent;promptEvent=null;await event.prompt();await event.userChoice;return}
    show('Instalar no celular','<p><strong>iPhone</strong><br>Abra esta página no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.</p><p><strong>Android</strong><br>Abra o menu do Chrome e escolha Instalar aplicativo ou Adicionar à tela inicial, se disponível.</p>'+(location.protocol==='file:'?'<p>A instalação requer a versão publicada em HTTPS.</p>':''));
  }
});
window.addEventListener('appinstalled',()=>{document.querySelectorAll('header .install,footer .install').forEach(el=>el.hidden=true);if(dialog.open)dialog.close()});
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});

