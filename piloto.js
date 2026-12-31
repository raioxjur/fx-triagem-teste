'use strict';
const scenarios = [
  {title:'Abordagem sem documento', opening:'Já estacionei. Passei por uma abordagem e fiquei sem cópia do auto.', followup:'Em qual cidade ocorreu a abordagem?', reply:'Em Campinas, SP. Estou em viagem.', summary:'Abordagem em Campinas/SP. Cliente em viagem e sem cópia do auto. Orientar sobre obtenção do documento.'},
  {title:'Notificação com prazo para hoje', opening:'Recebi uma notificação. O campo de defesa indica hoje como último dia.', urgent:true, summary:'Notificação com prazo informado para hoje. Conferir o documento e a data antes de orientar o cliente.'},
  {title:'Pedido direto de advogado', opening:'Prefiro conversar diretamente com um advogado.', summary:'Cliente solicitou atendimento humano. Motivo e prazo ainda não informados.'}
];
const el = id => document.getElementById(id);
let stage;
function selected(){return scenarios[Number(el('scenario').value)]}
function message(sender,text){
  const box=document.createElement('div');
  box.className='bubble'+(sender==='Cliente fictício'?' client':'');
  const label=document.createElement('strong'); label.textContent=sender;
  box.append(label,document.createTextNode(text));el('chat').append(box);
}
function restart(){
  stage='ready';el('chat').textContent='Toque abaixo para iniciar esta conversa.';
  el('queue').textContent='Aguardando uma conversa.';
  el('take').hidden=true;el('advance').hidden=false;el('advance').textContent='Simular mensagem do cliente';
}
function enqueue(){
  const scene=selected();
  stage='waiting';el('queue').replaceChildren();
  if(scene.urgent){
    const alert=document.createElement('div');alert.className='notice';alert.setAttribute('role','alert');
    alert.textContent='Prioridade · Prazo informado para hoje. Conferência humana pendente.';el('queue').append(alert);
  }
  const summary=document.createElement('p');summary.textContent=scene.summary;el('queue').append(summary);
  const status=document.createElement('strong');status.id='ownership';status.textContent='Na fila · aguardando advogado';el('queue').append(status);
  message('Recepção simulada',scene.urgent?'Seu relato foi marcado para conferência prioritária. O advogado precisa verificar o documento e confirmar se poderá assumir a providência.':'Recebi sua mensagem. O advogado terá acesso ao resumo desta conversa.');
  el('advance').hidden=true;el('take').hidden=false;el('take').focus();
}
el('advance').onclick=()=>{
  const scene=selected();
  if(stage==='ready'){
    el('chat').replaceChildren();message('Cliente fictício',scene.opening);
    if(scene.followup){
      message('Recepção simulada',scene.followup);
      stage='question';el('advance').textContent='Simular resposta do cliente';return;
    }
    enqueue();
  }else if(stage==='question'){message('Cliente fictício',scene.reply);enqueue()}
  else if(stage==='assigned'){
    message('Advogado simulado',scene.urgent?'Assumi a conversa. Vou conferir a data no documento e explicar as providências possíveis.':'Assumi sua conversa e já li o resumo. Podemos continuar por aqui.');
    el('advance').hidden=true;stage='complete';el('ownership').textContent='Atendimento humano · resposta registrada';
  }
};
el('take').onclick=()=>{
  if(stage!=='waiting')return;
  stage='assigned';el('ownership').textContent='Advogado responsável · automação pausada';el('take').hidden=true;
  el('advance').hidden=false;el('advance').textContent='Simular resposta do advogado';el('advance').focus();
};
el('reset').onclick=restart;el('scenario').onchange=restart;restart();
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});

