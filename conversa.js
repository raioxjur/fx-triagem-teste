'use strict';
// A sessão do painel ou o segredo privado do pedido identifica o participante.
function montarConversa(root,endpoint,access){
  root.innerHTML='<p class="chat-state" role="status"></p><div class="thread" role="log" aria-label="Mensagens" aria-live="polite"></div><form class="chat-compose"><label>Mensagem<textarea rows="2" maxlength="1200" required placeholder="Escreva aqui"></textarea></label><button type="submit" class="primary">Enviar mensagem</button><p class="chat-feedback" role="status"></p></form>';
  const log=root.querySelector('.thread'),state=root.querySelector('.chat-state');
  const form=root.querySelector('form'),field=form.querySelector('textarea'),send=form.querySelector('button'),feedback=form.querySelector('.chat-feedback');
  let seq=0,stopped=false,timer,pending;
  async function sync(extra={}){
    const r=await fetch(endpoint,{method:'POST',credentials:access.csrf?'same-origin':'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({...access,apos:seq,...extra}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Error(String(r.status));
    const data=await r.json();
    if(stopped)return;
    state.textContent=data.assumido?'Atendimento assumido pela equipe.':'Pedido recebido. Aguardando alguém da equipe.';
    const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<48;
    for(const m of data.mensagens){
      if(Number(m.seq)<=seq)continue;
      const line=document.createElement('div'),author=document.createElement('strong');
      line.className='chat-line '+(m.autor==='cliente'?'client':'team');
      author.textContent=m.autor==='cliente'?'Cliente':'Equipe Ferreira Xavier';
      line.append(author,document.createTextNode(m.texto));log.append(line);seq=Number(m.seq);
    }
    if(atEnd||extra.mensagem)log.scrollTop=log.scrollHeight;
  }
  async function poll(){
    if(stopped)return;
    if(!document.hidden){
      try{await sync()}catch(error){
        if(!stopped)state.textContent=error.message==='403'?'Acesso expirado. Reabra a conversa.':'Conexão interrompida. Tentando atualizar…';
      }
    }
    if(!stopped)timer=setTimeout(poll,3000);
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const text=field.value.trim();
    if(!text||send.disabled)return;
    if(!pending||pending.mensagem!==text)pending={mensagem:text,nonce:crypto.randomUUID()};
    send.disabled=true;field.readOnly=true;feedback.textContent='Enviando…';
    try{await sync(pending);pending=null;field.value='';feedback.textContent='Mensagem enviada.'}
    catch(error){feedback.textContent=error.message==='429'?'Esta conversa chegou ao limite de mensagens.':'Envio não confirmado. Tente novamente.'}
    finally{send.disabled=false;field.readOnly=false}
  };
  poll();
  return ()=>{stopped=true;clearTimeout(timer)};
}
