const handoff = document.querySelector('[data-handoff]');
function prepareHandoff(container, input) {
  container.innerHTML = '<p>Confira o texto e escolha o contato do advogado no seu celular. A equipe confirma o recebimento na conversa.</p><button type="button" class="primary" data-share>Compartilhar resumo</button> <button type="button" class="install" data-copy>Copiar resumo</button><p role="status"></p>';
  const status = container.querySelector('[role=status]');
  const summary = () => input.value.trim();
  const check = () => {
    if (summary()) return true;
    status.textContent = 'Escreva ou cole o resumo antes de continuar.';
    input.focus();
    return false;
  };
  container.querySelector('[data-share]').onclick = async () => {
    if (!check()) return;
    if (navigator.share) {
      try { await navigator.share({text:summary()}); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    location.assign('https://wa.me/?text=' + encodeURIComponent(summary()));
  };
  container.querySelector('[data-copy]').onclick = async () => {
    if (!check()) return;
    try {
      await navigator.clipboard.writeText(summary());
      status.textContent = 'Resumo copiado. Cole na conversa com o advogado.';
    } catch {
      input.focus(); input.select();
      status.textContent = 'Texto selecionado. Use Copiar no menu do aparelho.';
    }
  };
}
if (handoff) prepareHandoff(handoff, document.querySelector('#resumo'));
