'use strict';
const situations = ['Fui abordado','Recebi uma carta ou aviso','Recebi aviso sobre minha carteira','Quero falar com uma pessoa'];
const deadlines = ['Hoje ou amanhã','Outra data','Não sei'];
const service = (window.escritorio.atendimentoAPI || '').replace(/\/$/,'');
function choices(title, options, next) {
  show(title,'<div class="choices"></div>');
  const group = panel.querySelector('.choices');
  options.forEach((label,index)=>{
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = ()=>next(index);
    group.append(button);
  });
  group.firstElementChild.focus();
}
let activeChat;
try{activeChat=JSON.parse(sessionStorage.getItem('fx-chat-piloto-v1'))}catch{}
let stopChat;
dialog.addEventListener('close',()=>{if(stopChat)stopChat()});
function openClientChat(){
  if(stopChat)stopChat();
  show('Conversa com a equipe','<p class="chat-code"></p><div id="chatSlot"></div>');
  panel.querySelector('.chat-code').textContent='Pedido '+activeChat.id.slice(0,8)+' · Use dados fictícios neste teste.';
  stopChat=montarConversa(panel.querySelector('#chatSlot'),service+'/conversa.php',activeChat);
}
function beginContact(){if(activeChat){openClientChat();return}choices('O que aconteceu?',situations,askDeadline)}
function askDeadline(situation){
  if(activeChat){openClientChat();return}
  if(situation===3){requestCallback(situation,2);return}
  choices('O prazo está perto?',deadlines,deadline=>requestCallback(situation,deadline));
}
function requestCallback(situation,deadline){
  const preview=!service;
  const ficticio=preview || window.escritorio.pilotoFicticio === true;
  show('Qual é o seu telefone?', '<form id="callback"><p>'+(ficticio?'Teste com número fictício. '+(preview?'Nenhum pedido será enviado.':'O pedido chegará ao painel da equipe.'):'A equipe da Ferreira Xavier usará este número para falar com você.')+'</p><label>Telefone com DDD<input type="tel" inputmode="tel" autocomplete="'+(ficticio?'off':'tel-national')+'" required maxlength="22" '+(ficticio?'value="(11) 90000-0000" readonly':'placeholder="(11) 99999-9999"')+'></label><button class="primary">'+(ficticio?'Testar pedido de contato':'Pedir contato')+'</button><p role="status"></p></form>');
  const form=panel.querySelector('form');
  const input=form.querySelector('input'), send=form.querySelector('button'), status=form.querySelector('[role=status]');
  const id=crypto.randomUUID();
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
  form.onsubmit=async event=>{
    event.preventDefault();
    let phone=input.value.replace(/\D/g,'');
    if(phone.length>=12 && phone.startsWith('55'))phone=phone.slice(2);
    if(!/^[1-9]\d{9,10}$/.test(phone)){status.textContent='Confira o DDD e o número.';input.focus();return}
    if(preview){show('Teste concluído','<p>Na versão ativa, o advogado receberá seu telefone e o motivo do contato.'+(deadline===0?' Este pedido teria prioridade pelo prazo informado.':'')+'</p><p>Nenhum contato foi enviado.</p>');return}
    send.disabled=true;status.textContent='Enviando…';
    try{
      const response=await fetch(service+(window.escritorio.rotaContato || '/contatos'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,phone,situation,deadline,token}),signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error();
      const receipt=await response.json();if(receipt.id!==id)throw Error();
      activeChat={id,token};
      try{sessionStorage.setItem('fx-chat-piloto-v1',JSON.stringify(activeChat))}catch{}
      if(form.isConnected)openClientChat();
    }catch{if(form.isConnected){status.textContent='Não foi possível confirmar. Toque novamente para tentar.';send.disabled=false}}
  };
}
document.querySelector('.wa').onclick=beginContact;
document.querySelectorAll('[data-case]').forEach(button=>button.onclick=()=>askDeadline(Number(button.dataset.case)));
if(activeChat || location.hash==='#contato')beginContact();
