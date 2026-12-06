// Telas e fluxo (DOM). Regras ficam em logic.js. Modo online fica em online.js (Firebase) —
// CLUBE, esc, lerPref e salvarPref são definidos lá (carrega antes deste arquivo).
const $app = document.getElementById('app');
const $ = id => document.getElementById(id);
const sortear = a => a[Math.floor(Math.random() * a.length)];
const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
let S = {}, SO = {}, relogio, oDesinscrever;

// ---------- preferências (tema, turbo, às cegas) ----------
// O tema salvo é aplicado já no index.html (antes de tudo carregar), pra não piscar o tema errado.
const raiz = document.documentElement;
const opcoes = { turbo: lerPref('turbo') === '1', cego: lerPref('cego') === '1', velocidade: lerPref('velocidade') || 'normal' };
function alternarOpcao(k) { opcoes[k] = !opcoes[k]; salvarPref(k, opcoes[k] ? '1' : '0'); }
// Velocidade da partida: ms de intervalo real por minuto simulado (90 minutos no total).
const VELOCIDADES = { lenta: 180, normal: 90, rapida: 40 };
const NOME_VELOCIDADE = { lenta: '🐢 Lenta', normal: '⚽ Normal', rapida: '⚡ Rápida' };
function escolherVelocidade(v) { S.participantes = lerParticipantes(); opcoes.velocidade = v; salvarPref('velocidade', v); telaSetup(); }
// 'sistema' segue o aparelho (sem data-theme); 'light'/'dark' forçam. Dia = claro, noite = escuro.
const TEMAS = { sistema: '📱 Do aparelho', light: '☀️ Dia', dark: '🌙 Noite' };
function definirTema(t) {
  if (t === 'sistema') delete raiz.dataset.theme; else raiz.dataset.theme = t;
  salvarPref('tema', t === 'sistema' ? '' : t);
  abrirConfig();
}

// ---------- janelas (configurações, novidades) e cantos fixos ----------
$('versao').textContent = `v${VERSAO}`;
function abrirJanela(html) {
  fecharJanela();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="janela-fundo" id="janela" onclick="if (event.target === this) fecharJanela()">
      <div class="janela" role="dialog" aria-modal="true">
        <button class="fechar" onclick="fecharJanela()" aria-label="Fechar">✕</button>${html}
      </div>
    </div>`);
  $('janela').querySelector('.janela button:not(.fechar)')?.focus({ preventScroll: true });   // sem rolar: janela abre no topo
}
function fecharJanela() { $('janela')?.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharJanela(); });

function abrirConfig() {
  const atual = raiz.dataset.theme || 'sistema', noMenu = !!$app.querySelector('.tv');
  abrirJanela(`
    <h2>⚙ Configurações</h2>
    <h3>Tema</h3>
    <div class="acoes">${Object.entries(TEMAS).map(([k, v]) =>
      `<button class="btn${k === atual ? '' : ' sec'}" aria-pressed="${k === atual}" onclick="definirTema('${k}')">${v}</button>`).join('')}</div>
    <h3>Jogo</h3>
    <div class="acoes">
      <button class="btn sec" onclick="abrirNovidades()">★ Novidades da ${serie(VERSAO)}</button>
      ${noMenu ? '' : '<button class="btn sec" id="irMenu" onclick="irProMenu()">Voltar ao menu</button>'}
    </div>
    <p class="dica">Resenha FC · versão ${VERSAO}</p>`);
}
// Fora do menu, sair perde a partida em andamento: pede um segundo toque pra confirmar.
function irProMenu() {
  const b = $('irMenu');
  if (!b.dataset.confirmar) { b.dataset.confirmar = '1'; b.textContent = 'Toque de novo: o jogo atual se perde'; return; }
  fecharJanela();
  telaMenu();
}

// Novidades = todas as seções do CHANGELOG.md da série atual (1.4, 1.4.1, 1.4.2... quando a versão é
// 1.4.x), da mais nova pra mais antiga, lidas do próprio arquivo pra não manter o texto em dois
// lugares. Offline vem do cache do sw.js; abrindo o index.html direto do disco o navegador não deixa
// ler, e aí só avisa.
// todas = true mostra o histórico inteiro (botão "Versões antigas").
const serie = v => v.split('.').slice(0, 2).join('.');
async function abrirNovidades(todas = false) {
  abrirJanela(`<h2>★ Novidades</h2><p class="dica">Carregando…</p>`);
  let secoes = [];
  try {
    const md = await (await fetch(`CHANGELOG.md?v=${VERSAO}`)).text();
    secoes = md.split(/^## /m).slice(1).map(s => s.trim().split('\n'))
      .filter(([titulo]) => todas || serie(titulo.split(/\s/)[0]) === serie(VERSAO));
  } catch {}
  if (!$('janela')) return;
  if (!secoes.length) return abrirJanela('<h2>★ Novidades</h2><p>Não consegui ler as novidades agora. Abra o jogo pelo link (com internet) e tente de novo.</p>');
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
  const versao = ([titulo, ...linhas], k) => {
    const [num, data] = titulo.split(/\s+—\s+/);
    const itens = linhas.filter(l => l.trim().startsWith('- ')).map(l => `<li>${inline(l.trim().slice(2))}</li>`);
    return `<section class="nova-versao">
      <h3>v${esc(num)}${k === 0 ? ' <span class="marca">atual</span>' : ''} <small>${esc(data || '')}</small></h3>
      <ul class="novidades">${itens.join('')}</ul></section>`;
  };
  abrirJanela(`
    <h2>★ ${todas ? 'Todas as versões' : `Novidades da ${serie(VERSAO)}`}</h2>
    <p class="dica">${todas ? 'Tudo que já mudou no jogo' : `Todas as atualizações da versão ${serie(VERSAO)}`}, da mais nova pra mais antiga.</p>
    ${secoes.map(versao).join('')}
    <div class="acoes">
      <button class="btn sec" onclick="abrirNovidades(${!todas})">${todas ? `Só a ${serie(VERSAO)}` : '📜 Versões antigas'}</button>
      <button class="btn" onclick="fecharJanela()">Bora jogar</button>
    </div>`);
}

// ---------- pedaços ----------
const modoAtual = () => modoDe(S.modo);
// S.clubes = clubes desta partida local (padrão ou personalizado, já no tamanho certo; ver clubesDoJogo)
const rodadaAtual = () => S.clubes.length - S.restantes.length + 1;
const cabecalhoRodada = () =>
  `<div class="rodada"><span>${modoAtual().nome} · Rodada ${rodadaAtual()}/${S.clubes.length}</span><span>${S.clube ? CLUBE[S.clube].nome : ''}</span></div>`;
// Bandeiras desenhadas em SVG: emoji de bandeira não aparece no Windows (vira "BR") e a da
// Inglaterra é emoji de subdivisão, que quase nenhum sistema mostra.
const BANDEIRAS = {
  br: '<rect width="28" height="20" fill="#009c3b"/><path d="M14 2.5 25.5 10 14 17.5 2.5 10z" fill="#ffdf00"/><circle cx="14" cy="10" r="4.3" fill="#002776"/>',
  eng: '<rect width="28" height="20" fill="#fff"/><rect x="11.5" width="5" height="20" fill="#ce1124"/><rect y="7.5" width="28" height="5" fill="#ce1124"/>',
  eu: '<rect width="28" height="20" fill="#003399"/>' + Array.from({ length: 12 }, (_, k) =>
    `<circle cx="${(14 + 6 * Math.sin(k * Math.PI / 6)).toFixed(1)}" cy="${(10 - 6 * Math.cos(k * Math.PI / 6)).toFixed(1)}" r="1" fill="#ffcc00"/>`).join(''),
};
const bandeira = cod => `<svg class="bandeira" viewBox="0 0 28 20" aria-hidden="true">${BANDEIRAS[cod]}</svg>`;
const mini = id => `<img class="mini" src="${CLUBE[id].escudo}" alt="${CLUBE[id].nome}" title="${CLUBE[id].nome}">`;
const cartaoClube = id =>
  `<div class="clube"><div class="escudo" style="border-bottom-color:${CLUBE[id].bg}"><img src="${CLUBE[id].escudo}" alt=""></div>${CLUBE[id].nome}</div>`;
// Cosméticos da loja online (v1.7): v = { cor, emblema, titulo } com ids de ITEM. Id desconhecido ou de
// outro tipo é ignorado, então o que vem da sala (que qualquer um escreve) nunca vira HTML.
const doTipo = (id, tipo) => (ITEM[id]?.tipo === tipo ? ITEM[id].valor : '');
const nomeEnfeitado = (nome, v) => {
  const cor = doTipo(v?.cor, 'cor'), emb = doTipo(v?.emblema, 'emblema');
  return `${emb ? emb + ' ' : ''}${cor ? `<span class="nome-cor" style="--cor:${cor}">${esc(nome)}</span>` : esc(nome)}`;
};
const tituloDe = v => (doTipo(v?.titulo, 'titulo') ? ` <small class="dica">${doTipo(v.titulo, 'titulo')}</small>` : '');
const nomeTime = t => `${t.bot ? '🤖 ' : ''}${nomeEnfeitado(t.nome, t.visual)}`;
const bonusTxt = t => (t.bot && BONUS_BOT[t.bot] ? ` · <span class="bonus">${BONUS_BOT[t.bot] > 0 ? '+' : ''}${BONUS_BOT[t.bot]} de bônus de bot</span>` : '')
  + (t.reforco ? ' · <span class="bonus">⚡ +1 de reforço</span>' : '');
// às cegas (v1.6): overall escondido até o fim, também na revelação, na tática e nos jogos
const ovrPlacar = (t, oculto) => `OVR ${oculto ? '??' : forca(t).geral}`;
const taticaTxt = t => ` · ${TATICAS[t.tatica].icone} ${TATICAS[t.tatica].nome}`;

// Artilheiros do campeonato: soma os gols de cada jogador (gol contra tem autor nulo — não conta
// pra ninguém, igual o placar já trata). mapa = { jogadorId: { jogador, time, gols } }.
function registrarArtilheiro(mapa, time, autor) {
  if (!autor) return;
  mapa[autor.id] ??= { jogador: autor, time, gols: 0 };
  mapa[autor.id].gols++;
}
const artilheirosHtml = mapa => {
  const lista = Object.values(mapa).sort((a, b) => b.gols - a.gols || a.jogador.nome.localeCompare(b.jogador.nome));
  if (!lista.length) return '';
  return `<h3>Artilheiros ⚽</h3><div class="tabela"><table>
    <tr><th>Jogador</th><th>Time</th><th>Gols</th></tr>
    ${lista.map(x => `<tr><td>${mini(x.jogador.clube)} ${esc(x.jogador.nome)}</td><td>${nomeTime(x.time)}</td><td><b>${x.gols}</b></td></tr>`).join('')}
  </table></div>`;
};
const humanos = () => S.times.filter(t => !t.bot).length;

function placa(t, oculto) {
  const f = forca(t);
  const numeros = oculto ? 'OVR ??' : `OVR <b>${f.geral}</b> · ATQ ${Math.round(f.ataque)} · DEF ${Math.round(f.defesa)}`;
  return `<div class="placa"><h3>${nomeTime(t)}</h3><span>${t.formacao} · ${numeros}</span></div>`;
}

// Tela de tática: botões de postura, iguais no local e no online (fn = função chamada no clique).
const opcoesTatica = (t, fn) => `<div class="taticas">${Object.entries(TATICAS).map(([k, v]) => `
  <button class="tatica-op${t.tatica === k ? ' sel' : ''}" aria-pressed="${t.tatica === k}" onclick="${fn}('${k}')">
    <span class="tatica-icone">${v.icone}</span><b>${v.nome}${t.tatica === k ? ' <span class="marca">✓ escolhida</span>' : ''}</b><small>${v.dica}</small>
  </button>`).join('')}</div>`;

// Campo + banco. edit = { sel, fn } liga a edição da tática (v1.9): cada carta vira botão que chama fn(slot);
// com um jogador selecionado (sel), a carta dele pulsa e todas as outras mostram como ele ficaria ali
// (overall naquela posição, ou só a perda no às cegas) e o OVR do time depois da troca.
function campo(t, oculto, edit = null) {
  const j0 = edit?.sel != null ? t.escalacao[edit.sel] : null;
  const previa = i => {
    if (!j0 || i === edit.sel || (i >= RES && edit.sel >= RES)) return '';   // banco ↔ banco não muda nada
    const p = i < RES ? penalidade(j0.pos, t.slots[i]) : 0;
    const copia = { ...t, escalacao: t.escalacao.slice() };
    trocar(copia, edit.sel, i);
    const g = forca(copia).geral - forca(t).geral;
    const nota = i >= RES ? 'banco' : oculto ? (p ? `−${p}` : 'sem perda') : `${j0.ovr - p}`;
    const time = oculto ? '' : ` <small>time ${g > 0 ? '+' : ''}${g}</small>`;
    return `<span class="previa ${i >= RES ? '' : p === 0 ? 'boa' : p <= 5 ? 'media' : 'ruim'}">→ ${nota}${time}</span>`;
  };
  const chip = i => {
    const j = t.escalacao[i];
    const tag = edit ? 'button' : 'div';
    const clique = edit ? ` onclick="${edit.fn}(${i})"${!j0 && !j ? ' disabled' : ''}` : '';
    const sel = edit?.sel === i ? ' escolhido' : '';
    if (!j) return `<${tag} class="chip vazio${j0 ? ' alvo' : ''}"${clique}><span class="pos">${t.slots[i]}</span><b>—</b>${previa(i)}</${tag}>`;
    const fora = i < RES && j.pos !== t.slots[i];
    const ovr = oculto ? (fora ? `?? −${penalidade(j.pos, t.slots[i])}` : '??') : fora ? `${ovrEfetivo(t, i)} <s>${j.ovr}</s>` : j.ovr;
    return `<${tag} class="chip${fora ? ' fora' : ''}${sel}${j0 && !sel ? ' alvo' : ''}"${clique} ${fora ? `title="${j.pos} jogando de ${t.slots[i]}: −${penalidade(j.pos, t.slots[i])}"` : ''}>
      <span class="pos">${t.slots[i]}${fora ? ` ⚠ ${j.pos}` : ''}</span><b>${esc(j.nome)}</b><span class="meta">${mini(j.clube)} ${ovr}</span>${previa(i)}</${tag}>`;
  };
  let i = 0;
  const linhas = FORMACOES[t.formacao].map(l => `<div class="linha">${l.map(() => chip(i++)).join('')}</div>`);
  return `<div class="campo">${linhas.join('')}</div><p class="banco-titulo">Banco</p><div class="banco">${vagasBanco(t).map(chip).join('')}</div>`;
}

// Editor da escalação na tática (local e online). fn(slot) recebe o toque; sel = slot escolhido (ou null).
// Com alguém escolhido, a faixa de cima mostra quanto ele vale em cada posição.
function editorEscalacao(t, sel, fn, oculto) {
  const j = sel != null ? t.escalacao[sel] : null;
  const faixa = j ? `<div class="faixa-posicoes" aria-live="polite"><b>${esc(j.nome)}</b> <small>${j.pos}${oculto ? '' : ` · ${j.ovr}`}</small>
      <div>${POSICOES.map(p => { const pen = penalidade(j.pos, p);
        return `<span class="${pen === 0 ? 'boa' : pen <= 5 ? 'media' : 'ruim'}">${p} ${oculto ? (pen ? `−${pen}` : '✓') : j.ovr - pen}</span>`; }).join('')}</div>
      <small>Toque onde ele vai jogar (ou no banco). Tocar nele de novo cancela.</small></div>`
    : '<p class="dica faixa-posicoes">Toque num jogador (do campo ou do banco) e depois onde ele vai jogar: os dois trocam de lugar. Fora da posição, perde overall.</p>';
  return `${faixa}${placa(t, oculto)}${campo(t, oculto, { sel, fn })}`;
}

// ---------- menu e setup ----------
function telaMenu() {
  clearInterval(relogio);
  if (oDesinscrever) { oDesinscrever(); oDesinscrever = null; }
  // tela de título 16-bit: placar de mentira com dois clubes sorteados, igual ao HUD do ISS
  const [ca, cb] = embaralhar(Object.keys(CLUBE));   // pode sair Flamengo × Arsenal
  $app.innerHTML = `
  <section class="tela tv">
    <div class="hud" aria-hidden="true">
      <span class="hud-placar"><img src="${CLUBE[ca].escudo}" alt=""> 0-0 <img src="${CLUBE[cb].escudo}" alt=""></span>
      <span class="hud-tempo">1º 0:00</span>
    </div>
    <h1 class="logo-retro"><span class="l1">RESENHA</span><span class="l2">FC</span></h1>
    <p class="pisca">ESCOLHA O MODO</p>
    <nav class="menu-opcoes" aria-label="Modos de jogo">
      <button class="op ativo" onclick="telaModo('g12')"><b>${bandeira('br')}<span>G12</span></b><small>12 grandes do Brasil · 1 por clube</small></button>
      <button class="op" onclick="telaModo('brasileirao')"><b>${bandeira('br')}<span>SÉRIE A</span></b><small>Brasileirão 2027 · 20 clubes ou de 12 a 20</small></button>
      <button class="op" onclick="telaModo('big6')"><b>${bandeira('eng')}<span>BIG SIX</span></b><small>6 grandes da Inglaterra · 2 por clube</small></button>
      <button class="op" onclick="telaModo('superliga')"><b>${bandeira('eu')}<span>SUPERLIGA</span></b><small>Brasil e Europa · de 12 a 20 clubes</small></button>
    </nav>
    <div class="menu-extra">
      <button class="link-novidades" onclick="telaConta()">${CONTA.perfil ? `👤 ${esc(CONTA.perfil.nome)} · 🪙 ${CONTA.perfil.moedasLocal} · 💎 ${CONTA.perfil.moedasOnline}` : '👤 ENTRAR / CRIAR CONTA'}</button>
      <button class="link-novidades" onclick="telaLoja()">🛒 LOJA</button>
      <button class="link-novidades" onclick="telaCassino()">🎰 CASSINO</button>
      <button class="link-novidades" onclick="telaRanking()">🏆 RANKING</button>
      <button class="link-novidades" onclick="abrirNovidades()">★ NOVIDADES DA ${serie(VERSAO)}</button>
    </div>
    <p class="copy">© ${new Date().getFullYear()} RESENHA FC<br>LICENCIADO PELA RESENHA</p>
  </section>`;
}

// ---------- conta, moedas e ranking (v1.6; Firebase em online.js) ----------
// Conta é opcional: sem ela tudo funciona igual, só não ganha moeda nem entra no ranking.
let CONTA = { user: null, perfil: null };
function iniciarConta() {
  try {
    ouvirConta((user, perfil, erro) => {
      const entrou = !CONTA.perfil && perfil;
      CONTA = { user, perfil };
      aplicarGramado();
      if ($app.querySelector('.tv')) telaMenu();
      else if ($app.querySelector('.tela-loja')) telaLoja();   // comprou/equipou: saldo e botões se atualizam
      // o cassino não redesenha sozinho: o saldo novo só aparece no fim da animação (senão entregava o resultado)
      else if ($app.querySelector('.tela-conta')) {
        if (erro) telaConta(SO.modoConta, 'Entrou, mas não consegui salvar o perfil: confira as regras do banco (database.rules.json).');
        else telaConta(SO.modoConta, '', entrou);
      }
    });
  } catch {}   // sem internet / abrindo do disco sem o SDK: segue sem conta
}

// modo: 'entrar' ou 'criar' (telas diferentes, pra não confundir); bemVindo = acabou de entrar
function telaConta(modo = 'entrar', erro = '', bemVindo = false) {
  SO.modoConta = modo;
  const p = CONTA.perfil, criar = modo === 'criar';
  $app.innerHTML = p ? `
  <section class="tela tela-conta">
    <button class="voltar" onclick="telaMenu()">← Menu</button>
    ${bemVindo ? `<p class="aviso-ok">✅ ${criar ? 'Conta criada' : 'Você entrou'}! Bem-vindo, ${esc(p.nome)}.</p>` : ''}
    <h2>👤 ${esc(p.nome)}</h2>
    <div class="saldo"><div><b>🪙 ${p.moedasLocal}</b><small>moedas (contra bots)</small></div><div><b>💎 ${p.moedasOnline}</b><small>diamantes (online)</small></div></div>
    <p>Online: <b>${p.titulos}</b> títulos · <b>${p.vitorias}</b> vitórias · <b>${p.jogos}</b> campeonatos</p>
    ${comoGanhar}
    <div class="acoes"><button class="btn sec" onclick="telaRanking()">🏆 Ranking</button><button class="btn sec" onclick="sairConta()">Sair da conta</button></div>
  </section>` : `
  <section class="tela tela-conta">
    <button class="voltar" onclick="telaMenu()">← Menu</button>
    <div class="abas-conta" role="tablist">
      <button class="${criar ? '' : 'ativa'}" role="tab" aria-selected="${!criar}" onclick="telaConta('entrar')">🔑 Já tenho conta</button>
      <button class="${criar ? 'ativa' : ''}" role="tab" aria-selected="${criar}" onclick="telaConta('criar')">✨ Criar conta</button>
    </div>
    <h2>${criar ? '✨ Criar conta nova' : '🔑 Entrar na sua conta'}</h2>
    <p class="dica">${criar ? 'Escolha um usuário e uma senha. Com conta você junta moedas e entra no ranking.' : 'Use o usuário e a senha que você criou.'} Sem conta dá pra jogar normal.</p>
    <form class="form-conta" onsubmit="event.preventDefault(); contaClique()">
      <label>Usuário<input id="cUsuario" maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(SO.usuarioDigitado ?? '')}"></label>
      ${criar ? '<small class="dica">3 a 16 letras, números ou _ · sem espaço e sem acento</small>' : ''}
      <label>Senha<input id="cSenha" type="password" autocomplete="${criar ? 'new-password' : 'current-password'}"></label>
      ${criar ? `<small class="dica">pelo menos 6 caracteres</small>
      <label>Repita a senha<input id="cSenha2" type="password" autocomplete="new-password"></label>` : ''}
      ${erro ? `<p class="aviso-erro" role="alert">⚠ ${esc(erro)}</p>` : ''}
      <button class="btn" id="cBtn">${criar ? 'Criar minha conta' : 'Entrar'}</button>
    </form>
    <p class="dica">${criar ? 'Já tem conta? <button class="link" onclick="telaConta(\'entrar\')">Entrar</button>' : 'Primeira vez? <button class="link" onclick="telaConta(\'criar\')">Criar conta</button>'}</p>
    ${comoGanhar}
  </section>`;
}
const comoGanhar = `<details class="dica"><summary>Como ganhar</summary>
  Campeonato com 3 ou mais times. Por colocação: 1º 10 · 2º 5 · 3º 4 · 4º 3 · 5º 2 · 6º 1 (se fez ponto).
  <b>🪙 Moedas</b>: no local, só você contra 2 ou mais bots (com mais gente no aparelho não vale).
  <b>💎 Diamantes</b>: no online. Vitórias e títulos do online contam pro ranking.</details>`;
async function contaClique() {
  const criar = SO.modoConta === 'criar', u = $('cUsuario').value.trim(), s = $('cSenha').value;
  SO.usuarioDigitado = u;
  if (!u || !s) return telaConta(SO.modoConta, 'Preencha usuário e senha.');
  if (criar && s !== $('cSenha2').value) return telaConta('criar', 'As duas senhas não são iguais.');
  $('cBtn').disabled = true;
  $('cBtn').textContent = criar ? 'Criando…' : 'Entrando…';
  try {
    await (criar ? criarConta : entrarConta)(u, s);
    salvarPref('nomeOnline', u);
    if ($('cBtn')) $('cBtn').textContent = 'Carregando seu perfil…';   // ouvirConta redesenha quando o perfil chegar
  } catch (e) { telaConta(SO.modoConta, e.message); }
}

// Só online. Jogadores de futebol: chave do Firebase → jogador do data.js (quem saiu do elenco some).
async function telaRanking(aba = 'vitorias') {
  const ABAS = { vitorias: '👤 Vitórias', escolhas: '🎯 Mais escolhidos', gols: '⚽ Artilheiros' };
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="telaMenu()">← Menu</button>
    <h2>🏆 Ranking do online</h2>
    <div class="formacoes">${Object.entries(ABAS).map(([k, v]) =>
      `<button class="btn${k === aba ? '' : ' sec'}" aria-pressed="${k === aba}" onclick="telaRanking('${k}')">${v}</button>`).join('')}</div>
    <div id="rLista"><p class="dica">Carregando…</p></div>
  </section>`;
  let html;
  try {
    if (aba === 'vitorias') {
      const l = await topRanking('usuarios', 'vitorias');
      html = l.length ? `<div class="tabela"><table><tr><th>#</th><th>Jogador</th><th>Vitórias</th><th>Títulos</th></tr>
        ${l.map((x, k) => `<tr><td>${k + 1}</td><td>${nomeEnfeitado(x.nome, x.equipado)}${tituloDe(x.equipado)}</td><td><b>${x.vitorias}</b></td><td>${x.titulos}</td></tr>`).join('')}</table></div>` : '';
    } else {
      const porChave = Object.fromEntries(Object.values(CLUBE).flatMap(c => c.jogadores).map(j => [chaveJogador(j.id), j]));
      const l = (await topRanking('estatisticas', aba)).filter(x => porChave[x.chave]);
      html = l.length ? `<div class="tabela"><table><tr><th>#</th><th>Jogador</th><th>${aba === 'gols' ? 'Gols' : 'Escolhas'}</th></tr>
        ${l.map((x, k) => { const j = porChave[x.chave]; return `<tr><td>${k + 1}</td><td>${mini(j.clube)} ${esc(j.nome)}</td><td><b>${x[aba]}</b></td></tr>`; }).join('')}</table></div>` : '';
    }
    html ||= '<p class="dica">Ninguém aqui ainda. Bora jogar online!</p>';
  } catch { html = '<p class="dica">⚠ Não consegui carregar o ranking (precisa de internet).</p>'; }
  if ($('rLista')) $('rLista').innerHTML = html;
}

// Paga a colocação do campeonato no perfil e mostra no elemento #premio da tela final.
// salaId marca como pago (regra do banco recusa a 2ª vez); erro = sem internet, regra antiga etc.
async function pagarPremio(ganhos, salaId, texto) {
  try {
    await premiarConta(CONTA.user.uid, ganhos, salaId);
    if ($('premio') && texto) $('premio').textContent = texto;
  } catch { if ($('premio')) $('premio').textContent = '⚠ Não consegui salvar o prêmio na sua conta.'; }
}

// ---------- loja (v1.7; catálogo LOJA em online.js) ----------
// Duas vitrines: 🪙 Offline (gramados e ajudas do modo local) e 💎 Online (visual que os outros veem e
// vantagens de sala). Consumível guarda quantidade; o resto é permanente e se equipa, um por tipo.
const tenho = id => CONTA.perfil?.itens?.[id] || 0;
function aplicarGramado() {
  const g = doTipo(CONTA.perfil?.equipado?.gramado, 'gramado');
  if (g) raiz.dataset.gramado = g; else delete raiz.dataset.gramado;
  salvarPref('gramado', g);   // o index.html aplica antes de tudo carregar, pra não piscar a grama padrão
}
function telaLoja(aba = SO.abaLoja || 'local', erro = '') {
  SO.abaLoja = aba;
  const p = CONTA.perfil, ic = ICONE_MOEDA[aba], saldo = p?.[CAMPO_MOEDA[aba]] ?? 0;
  const item = it => {
    const n = tenho(it.id), consumivel = it.tipo === 'consumivel', emUso = p?.equipado?.[it.tipo] === it.id;
    const comprar = `<button class="btn" onclick="comprarClique('${it.id}')" ${p && saldo >= it.preco ? '' : 'disabled'}>${ic} ${it.preco}</button>`;
    return `<div class="item-loja${emUso ? ' sel' : ''}">
      <span class="item-icone" aria-hidden="true">${it.icone}</span>
      <div><b>${it.nome}</b><small>${it.desc}</small>${consumivel && n ? `<small class="tem">Você tem ${n}</small>` : ''}</div>
      ${consumivel || !n ? comprar : `<button class="btn${emUso ? '' : ' sec'}" aria-pressed="${emUso}" onclick="equiparClique('${it.id}')">${emUso ? 'Em uso' : 'Usar'}</button>`}
    </div>`;
  };
  const grupo = (titulo, itens) => `<h3>${titulo}</h3><div class="itens-loja">${itens.map(item).join('')}</div>`;
  const daAba = LOJA.filter(it => it.loja === aba);
  $app.innerHTML = `
  <section class="tela tela-loja">
    <button class="voltar" onclick="telaMenu()">← Menu</button>
    <h2>🛒 Loja</h2>
    <div class="abas-conta" role="tablist">
      <button class="${aba === 'local' ? 'ativa' : ''}" role="tab" aria-selected="${aba === 'local'}" onclick="telaLoja('local')">🪙 Offline</button>
      <button class="${aba === 'online' ? 'ativa' : ''}" role="tab" aria-selected="${aba === 'online'}" onclick="telaLoja('online')">💎 Online</button>
    </div>
    ${p ? `<p>Seu saldo: <b>${ic} ${saldo}</b> <small class="dica">${aba === 'local' ? 'moedas, ganhas contra bots' : 'diamantes, ganhos no online'}</small></p>`
      : '<p class="aviso-erro">Pra comprar, <button class="link" onclick="telaConta()">entre na sua conta</button>.</p>'}
    ${erro ? `<p class="aviso-erro" role="alert">⚠ ${esc(erro)}</p>` : ''}
    ${grupo(aba === 'local' ? 'Gramados' : 'Visual (os outros veem)', daAba.filter(it => it.tipo !== 'consumivel'))}
    ${grupo(aba === 'local' ? 'Ajudas contra bots (gasta ao usar)' : 'Vantagens de sala (gasta ao usar)', daAba.filter(it => it.tipo === 'consumivel'))}
    <p class="dica">${aba === 'local' ? 'As ajudas aparecem na hora, durante o draft local.' : 'As vantagens são ativadas na sala de espera, e todo mundo da sala vê quem ativou.'}
      Moeda não vira diamante nem o contrário. Dá pra tentar a sorte no <button class="link" onclick="telaCassino()">🎰 cassino</button>.</p>
  </section>`;
}
// A tela se redesenha sozinha quando o perfil muda (iniciarConta); aqui só trata o que deu errado.
async function comprarClique(id) {
  const it = ITEM[id], p = CONTA.perfil;
  if (!p || p[CAMPO_MOEDA[it.loja]] < it.preco || (it.tipo !== 'consumivel' && tenho(id))) return;
  try { await comprarItem(CONTA.user.uid, it); }
  catch { telaLoja(it.loja, 'Não consegui comprar (sem internet, ou as regras novas do banco ainda não foram publicadas).'); }
}
function equiparClique(id) {
  const it = ITEM[id];
  equiparItem(CONTA.user.uid, it.tipo, CONTA.perfil.equipado?.[it.tipo] === id ? null : id)
    .catch(() => telaLoja(it.loja, 'Não consegui salvar a troca.'));
}
// Gasta 1 consumível da conta. true = gastou (aí o efeito vale).
async function usarItem(id) {
  if (!tenho(id)) return false;
  try { await gastarItem(CONTA.user.uid, id); return true; } catch { return false; }
}
const meuVisual = () => { const e = CONTA.perfil?.equipado || {}; return { cor: e.cor || null, emblema: e.emblema || null, titulo: e.titulo || null }; };

// Menu navegável no teclado como nos consoles: ← → movem o cursor ▶, Enter/Espaço escolhem.
// Mouse/toque também move o cursor (hover/foco), pra ▶ sempre marcar o que vai ser escolhido.
function marcarOpcao(op) { $app.querySelectorAll('.menu-opcoes .op').forEach(o => o.classList.toggle('ativo', o === op)); }
$app.addEventListener('pointerover', e => { const op = e.target.closest?.('.menu-opcoes .op:not(:disabled)'); if (op) marcarOpcao(op); });
$app.addEventListener('focusin', e => { if (e.target.matches?.('.menu-opcoes .op')) marcarOpcao(e.target); });
document.addEventListener('keydown', e => {
  const ops = [...$app.querySelectorAll('.menu-opcoes .op:not(:disabled)')];
  if (!ops.length || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(e.key)) return;
  const atual = Math.max(0, ops.findIndex(o => o.classList.contains('ativo')));
  if (e.key === 'Enter' || e.key === ' ') {
    if (document.activeElement?.matches('.menu-opcoes .op')) return;   // botão focado já trata sozinho
    e.preventDefault(); return ops[atual].click();
  }
  e.preventDefault();
  const passo = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
  ops[(atual + passo + ops.length) % ops.length].focus();
});

// Escolhido o modo (G12 ou Big Six), pergunta onde vai ser: no mesmo aparelho ou online.
// O modo fica em S.modo (local) e SO.modo (criação de sala online).
function telaModo(modo = S.modo) {
  if (oDesinscrever) { oDesinscrever(); oDesinscrever = null; }
  S.modo = SO.modo = modo;
  const m = modoDe(modo);
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="telaMenu()">← Menu</button>
    <h2>${bandeira(m.bandeira)} ${m.nome} · Onde vai ser a resenha?</h2>
    <p class="dica">${m.resumo}</p>
    <div class="modos">
      <button class="modo" onclick="telaClubes('local')"><h2>📱 Local</h2><p>Todo mundo no mesmo aparelho, passando de mão em mão. Dá pra jogar contra bots.</p></button>
      <button class="modo" onclick="telaOnlineMenu()"><h2>🌐 Online</h2><p>Cada um no seu aparelho, sincronizado: mesma roleta, mesma revelação e mesmos jogos pra todo mundo.</p></button>
    </div>
  </section>`;
}

// ---------- clubes do jogo: padrão ou personalizado (v1.8) ----------
// ESCOLHA[modo] = { rodadas, lista }: lista null = padrão (todos os clubes do modo); senão os ids que a pessoa
// marcou, e rodadas = quantos ela quer (Brasileirão: 12 a 20). Vale pro local e pra sala que a pessoa criar, e fica
// guardada enquanto a página estiver aberta.
const ESCOLHA = {};
const faixaDe = m => m.faixa ?? [m.clubes.length, m.clubes.length];
const escolhaDe = modo => (ESCOLHA[modo] ??= modoDe(modo).livre ? { rodadas: faixaDe(modoDe(modo))[1], lista: [] }
  : { rodadas: modoDe(modo).clubes.length, lista: null });
const clubesDoJogo = modo => (escolhaDe(modo).lista ?? modoDe(modo).clubes.map(c => c.id)).slice();
const reservasTxt = n => { const r = n * modoDe(SO.modo).porClube - RES; return `11 titulares + ${r} ${r > 1 ? 'reservas' : 'reserva'}`; };

// destino: 'local' (→ setup) ou 'online' (→ criar sala). Modo sem personalizado (Big Six) passa direto.
function telaClubes(destino) {
  const modo = SO.modo, m = modoDe(modo), e = escolhaDe(modo);
  const seguir = destino === 'local' ? 'telaSetup()' : 'telaCriarSala()';
  if (!m.personalizavel) return destino === 'local' ? telaSetup() : telaCriarSala();
  const lista = e.lista, cheio = lista && lista.length >= e.rodadas;
  const clube = id => {
    const sel = lista?.includes(id);
    return `<button class="clube-op${sel ? ' sel' : ''}" aria-pressed="${!!sel}" ${!sel && cheio ? 'disabled' : ''} onclick="marcarClube('${id}', '${destino}')">
      <img src="${CLUBE[id].escudo}" alt=""><span>${CLUBE[id].nome}</span></button>`;
  };
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="${destino === 'local' ? 'telaModo()' : 'telaOnlineMenu()'}">← ${destino === 'local' ? m.nome : 'Online'}</button>
    <h2>${bandeira(m.bandeira)} ${m.nome} · Quais clubes?</h2>
    ${m.livre ? '' : `<div class="modos">
      <button class="modo${lista ? '' : ' sel'}" aria-pressed="${!lista}" onclick="escolhaDe(SO.modo).lista = null; telaClubes('${destino}')">
        <h2>${lista ? '' : '✓ '}Padrão</h2><p>${m.clubes.length} clubes (${reservasTxt(m.clubes.length)}): ${m.clubes.map(c => c.nome).join(', ')}.</p></button>
      <button class="modo${lista ? ' sel' : ''}" aria-pressed="${!!lista}" onclick="personalizarClubes('${destino}')">
        <h2>${lista ? '✓ ' : ''}Personalizado</h2><p>Você escolhe ${faixaDe(m)[0] < faixaDe(m)[1] ? `quantos clubes quer (de ${faixaDe(m)[0]} a ${faixaDe(m)[1]}) e quais` : `os ${e.rodadas} clubes`}, entre todos os do jogo: clubes do Brasil e da Europa.</p></button>
    </div>`}
    ${lista ? `
      ${faixaDe(m)[0] < faixaDe(m)[1] ? `<h3>Quantos clubes <small class="dica">(${reservasTxt(e.rodadas)})</small></h3>
      <div class="formacoes">${Array.from({ length: faixaDe(m)[1] - faixaDe(m)[0] + 1 }, (_, k) => faixaDe(m)[0] + k).map(n =>
        `<button class="btn${n === e.rodadas ? '' : ' sec'}" aria-pressed="${n === e.rodadas}" onclick="escolherRodadas(${n}, '${destino}')">${n}</button>`).join('')}</div>` : ''}
      <p class="contador"><b>${lista.length}/${e.rodadas}</b> clubes marcados</p>
      <div class="acoes">
        ${m.livre ? `<button class="btn sec" onclick="sortearClubes('${destino}')">🎲 Sortear ${e.rodadas}</button>` : ''}
        <button class="btn sec" onclick="completarClubes('${destino}')" ${cheio ? 'disabled' : ''}>🎲 Completar sorteando</button>
        <button class="btn sec" onclick="escolhaDe(SO.modo).lista = []; telaClubes('${destino}')" ${lista.length ? '' : 'disabled'}>Limpar</button>
      </div>
      ${GRUPOS_CLUBES.map(g => `<h3>${g.nome}</h3>${g.dica ? `<p class="dica">${g.dica}</p>` : ''}<div class="grade-clubes">${g.ids.map(clube).join('')}</div>`).join('')}` : ''}
    <div class="acoes acao-fixa"><button class="btn" onclick="${seguir}" ${lista && !cheio ? 'disabled' : ''}>${lista && !cheio ? `Marque mais ${e.rodadas - lista.length}` : 'Continuar'}</button></div>
  </section>`;
}
function escolherRodadas(n, destino) {
  const e = escolhaDe(SO.modo);
  e.rodadas = n;
  if (e.lista) e.lista = e.lista.slice(0, n);
  telaClubes(destino);
}
// Personalizado começa com os clubes do padrão (dá pra só trocar um ou outro).
function personalizarClubes(destino) {
  const e = escolhaDe(SO.modo);
  e.lista ??= modoDe(SO.modo).clubes.map(c => c.id).slice(0, e.rodadas);
  telaClubes(destino);
}
function marcarClube(id, destino) {
  const e = escolhaDe(SO.modo);
  e.lista = e.lista.includes(id) ? e.lista.filter(x => x !== id) : e.lista.length < e.rodadas ? [...e.lista, id] : e.lista;
  telaClubes(destino);
}
function sortearClubes(destino) {
  const e = escolhaDe(SO.modo);
  e.lista = embaralhar(Object.keys(CLUBE)).slice(0, e.rodadas);
  telaClubes(destino);
}
function completarClubes(destino) {
  const e = escolhaDe(SO.modo);
  const resto = embaralhar(Object.keys(CLUBE).filter(id => !e.lista.includes(id)));
  e.lista = [...e.lista, ...resto.slice(0, e.rodadas - e.lista.length)];
  telaClubes(destino);
}

function lerParticipantes() {
  return [...document.querySelectorAll('.participante')].map((el, i) => {
    const nivel = el.querySelector('select')?.value || null;
    return { nome: el.querySelector('input').value.trim() || (nivel ? `Bot ${NIVEIS[nivel]}` : `Jogador ${i + 1}`), bot: nivel };
  });
}

function telaSetup() {
  S.participantes ??= [{ nome: '', bot: null }, { nome: '', bot: null }];
  S.formacao ??= '4-3-3';
  const ps = S.participantes, cheio = ps.length >= 6;
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="${modoAtual().personalizavel ? "telaClubes('local')" : 'telaModo()'}">← ${modoAtual().personalizavel ? 'Clubes' : modoAtual().nome}</button>
    <h2>${bandeira(modoAtual().bandeira)} ${modoAtual().nome} · Quem vai jogar?</h2>
    <p class="dica">Todo mundo no mesmo aparelho: na sua vez, os outros não olham. Bots escolhem sozinhos.</p>
    <details class="dica"><summary>Como os bots jogam</summary>
      <b>Fácil</b>: escolhe no chute (−1 na partida). <b>Médio</b>: escolhe bem, com erros (+1).
      <b>Difícil</b>: escolhe bem e evita o craque óbvio pra não bater com você (+3).
      <b>Impossível</b>: vê o que você escolheu, nunca repete sem querer e copia de propósito pra te sabotar (+6).
    </details>
    <div class="participantes">${ps.map((p, i) => `
      <div class="participante">
        <span aria-hidden="true">${p.bot ? '🤖' : '👤'}</span>
        <input maxlength="16" aria-label="Nome ${i + 1}" placeholder="${p.bot ? `Bot ${NIVEIS[p.bot]}` : `Jogador ${i + 1}`}" value="${esc(p.nome)}">
        ${p.bot ? `<select aria-label="Dificuldade do bot">${Object.entries(NIVEIS).map(([k, v]) =>
          `<option value="${k}"${k === p.bot ? ' selected' : ''}>${v}</option>`).join('')}</select>` : ''}
        <button class="icone-x" onclick="removerParticipante(${i})" ${ps.length <= 2 ? 'disabled' : ''} aria-label="Remover">✕</button>
      </div>`).join('')}</div>
    <div class="acoes">
      <button class="btn sec" onclick="adicionarParticipante(null)" ${cheio ? 'disabled' : ''}>+ Pessoa</button>
      <button class="btn sec" onclick="adicionarParticipante('medio')" ${cheio ? 'disabled' : ''}>+ Bot 🤖</button>
    </div>
    <h3>Formação (igual pra todos)</h3>
    <div class="formacoes">${Object.keys(FORMACOES).map(f =>
      `<button class="btn${f === S.formacao ? '' : ' sec'}" aria-pressed="${f === S.formacao}" onclick="escolherFormacao('${f}')">${f}</button>`).join('')}
      <button class="btn sec" onclick="escolherFormacao(sortear(Object.keys(FORMACOES)))" aria-label="Sortear formação">🎲 Sortear</button></div>
    <h3>Velocidade da partida</h3>
    <div class="formacoes">${Object.keys(VELOCIDADES).map(v =>
      `<button class="btn${v === opcoes.velocidade ? '' : ' sec'}" aria-pressed="${v === opcoes.velocidade}" onclick="escolherVelocidade('${v}')">${NOME_VELOCIDADE[v]}</button>`).join('')}</div>
    <h3>Opções</h3>
    <div class="opcoes">
      <label><input type="checkbox" ${opcoes.turbo ? 'checked' : ''} onchange="alternarOpcao('turbo')"> ⚡ Roleta turbo</label>
      <label><input type="checkbox" ${opcoes.cego ? 'checked' : ''} onchange="alternarOpcao('cego')"> 🙈 Overalls às cegas <small>(só aparecem na revelação)</small></label>
    </div>
    <button class="btn" onclick="iniciar()">Começar draft</button>
  </section>`;
}

function adicionarParticipante(bot) { S.participantes = lerParticipantes(); S.participantes.push({ nome: '', bot }); telaSetup(); }
function removerParticipante(i) { S.participantes = lerParticipantes(); S.participantes.splice(i, 1); telaSetup(); }
function escolherFormacao(f) { S.participantes = lerParticipantes(); S.formacao = f; telaSetup(); }

function iniciar(participantes = lerParticipantes(), formacao = S.formacao) {
  const nomes = participantes.map(p => p.nome);
  const clubes = clubesDoJogo(S.modo), reservas = clubes.length * modoAtual().porClube - RES, vazio = vazioDe(clubes);
  const times = participantes.map((p, i) => ({
    ...novoTime(nomes.indexOf(p.nome) < i ? `${p.nome} ${i + 1}` : p.nome, formacao, reservas), bot: p.bot, vazio,
  }));
  // humanos primeiro: o bot impossível precisa ver o que eles escolheram
  const ordem = [...times.keys()].sort((a, b) => !!times[a].bot - !!times[b].bot);
  S = { modo: S.modo, participantes, formacao, times, ordem, clubes, restantes: clubes.slice(), picks: [] };
  telaRoleta();
}

// ---------- roleta ----------
function telaRoleta() {
  $app.innerHTML = `
  <section class="tela">
    ${cabecalhoRodada()}
    <div class="roleta"><div class="marcador"></div><div class="faixa" id="faixa">${Array.from({ length: 24 }, (_, i) => cartaoClube(S.restantes[i % S.restantes.length])).join('')}</div></div>
    <div class="resultado" id="resultado">
      <button class="btn" id="girar" onclick="girar()">Girar roleta</button>
      <label class="turbo"><input type="checkbox" ${opcoes.turbo ? 'checked' : ''} onchange="alternarOpcao('turbo')"> ⚡ Turbo</label>
    </div>
    <p class="dica">Ainda na roleta: ${S.restantes.map(id => CLUBE[id].nome).join(' · ')}</p>
  </section>`;
}

// fora = clube que acabou de sair e foi recusado com o item "Roleta de novo" (v1.7)
function girar(fora) {
  $('girar').disabled = true;
  const sorteado = sortear(S.restantes.filter(id => id !== fora)), ALVO = opcoes.turbo ? 14 : 44;
  const ids = Array.from({ length: ALVO + 6 }, () => sortear(S.restantes));
  ids[ALVO] = sorteado;
  const faixa = $('faixa');
  faixa.innerHTML = ids.map(cartaoClube).join('');
  const carta = faixa.children[ALVO];
  const alvo = carta.offsetLeft + carta.offsetWidth / 2 - faixa.parentElement.clientWidth / 2 + (Math.random() - 0.5) * carta.offsetWidth * 0.7;
  const duracao = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.4 : opcoes.turbo ? 1.2 : 5;
  faixa.style.transition = `transform ${duracao}s cubic-bezier(.08,.7,.12,1)`;
  faixa.style.transform = `translateX(${-alvo}px)`;
  faixa.addEventListener('transitionend', () => {
    carta.classList.add('vencedor');
    S.clube = sorteado;
    const deNovo = S.restantes.length > 1 && !S.girouDeNovo && tenho('roleta');
    $('resultado').innerHTML = `<p>Saiu ${mini(sorteado)} <strong>${CLUBE[sorteado].nome}</strong>!</p><div class="acoes centralizado"><button class="btn" onclick="S.vez = 0; proximaVez()">Começar escolhas</button>${
      deNovo ? `<button class="btn sec" onclick="this.disabled = true; girarDeNovo()">🔄 Girar de novo (tem ${tenho('roleta')})</button>` : ''}</div>`;
  }, { once: true });
}
async function girarDeNovo() {
  const saiu = S.clube;
  if (!await usarItem('roleta')) return;
  S.girouDeNovo = true;   // 1 por rodada; zera em proximaVez quando o clube termina
  telaRoleta();
  girar(saiu);
}
async function usarOlheiro() {
  if (!await usarItem('olheiro')) return;
  S.olheiro = `${S.clube}|${S.vez}`;   // vale pra esta pessoa, neste clube
  telaEscolha();
}

// ---------- escolha às cegas ----------
const timeDaVez = () => S.times[S.ordem[S.vez]];

function registrarEscolha(t, j, slot) {
  t.escalacao[slot] = j;
  S.picks.push({ clube: S.clube, time: t, j, slot });
}

// Quem a pessoa da vez já pegou deste clube nesta rodada (no Big Six são 2 escolhas seguidas).
const minhasDaRodada = t => S.picks.filter(p => p.clube === S.clube && p.time === t);

function proximaVez() {
  for (; S.vez < S.ordem.length && timeDaVez().bot; S.vez++) {
    const t = timeDaVez();
    const jaEscolhidos = S.picks.filter(p => p.clube === S.clube).map(p => p.j.id);
    const futuros = S.restantes.filter(id => id !== S.clube).map(id => CLUBE[id]);
    // picksDoBotNoClube já escala no time; registrarEscolha grava de novo no mesmo slot (inofensivo) e anota o pick
    picksDoBotNoClube(t, CLUBE[S.clube], futuros, t.bot, modoAtual().porClube, jaEscolhidos)
      .forEach(({ j, i }) => registrarEscolha(t, j, i));
  }
  if (S.vez < S.ordem.length) return humanos() > 1 ? telaVez() : telaEscolha();
  S.restantes = S.restantes.filter(id => id !== S.clube);
  S.clube = null;
  S.girouDeNovo = false;
  S.restantes.length ? telaRoleta() : telaSuspense();
}

function telaVez() {
  $app.innerHTML = `
  <section class="tela centro">
    ${cabecalhoRodada()}
    <p class="dica">Passe o aparelho para</p>
    <h2 class="grande">${esc(timeDaVez().nome)}</h2>
    <p>O resto: não olha! 👀</p>
    <button class="btn" onclick="telaEscolha()">Sou eu, mostrar ${CLUBE[S.clube].nome}</button>
  </section>`;
}

function telaEscolha(sel) {
  const t = timeDaVez(), c = CLUBE[S.clube], j = c.jogadores[sel], cego = opcoes.cego;
  const pc = modoAtual().porClube, ja = minhasDaRodada(t).map(p => p.j.id);
  const olho = S.olheiro === `${S.clube}|${S.vez}`;   // item Olheiro (v1.7): mostra os overalls da lista deste clube
  const btnOlho = cego && !olho && tenho('olheiro')
    ? `<p><button class="btn sec" onclick="this.disabled = true; usarOlheiro()">🔍 Usar Olheiro (tem ${tenho('olheiro')})</button></p>` : '';
  const qual = pc > 1 ? ` <small class="dica">(escolha ${ja.length + 1} de ${pc})</small>` : '';
  let acao = `<p class="dica">Toque num jogador pra escalar. Jogador de posição já preenchida só entra como reserva.${
    ja.length ? ` Você já pegou ${ja.map(id => esc(c.jogadores.find(x => x.id === id).nome)).join(', ')} deste clube.` : ''}</p>`;
  if (j) {
    const livres = slotsLivres(t, j.pos);
    const tit = livres.find(i => i < RES), res = livres.find(i => i >= RES);
    acao = `<div class="acoes acao-fixa">
      ${tit !== undefined ? `<button class="btn" onclick="confirmar(${sel}, ${tit})">Escalar ${esc(j.nome)} (${j.pos})</button>` : ''}
      ${res !== undefined ? `<button class="btn${tit !== undefined ? ' sec' : ''}" onclick="confirmar(${sel}, ${res})">${esc(j.nome)} pro banco</button>` : ''}
    ${res !== undefined ? '<p class="dica">Onde a reserva vai jogar você decide depois da revelação, na tela da tática.</p>' : ''}</div>`;
  }
  $app.innerHTML = `
  <section class="tela">
    ${cabecalhoRodada()}
    <h2>${mini(c.id)} ${esc(t.nome)}: escolha do ${c.nome}${qual}</h2>
    ${btnOlho}
    ${j ? '' : acao}
    <div class="escolha">
      <div class="lista">${c.jogadores.map((p, i) => `
        <button class="jogador${i === sel ? ' sel' : ''}${ja.includes(p.id) ? ' meu' : ''}" onclick="telaEscolha(${i})" ${slotsLivres(t, p.pos).length && !ja.includes(p.id) ? '' : 'disabled'}>
          <span class="pos">${p.pos}</span><span class="nome">${esc(p.nome)}</span><span class="ovr">${cego && !olho ? '??' : p.ovr}</span>
        </button>`).join('')}</div>
      <div>${placa(t, cego)}${campo(t, cego)}</div>
    </div>
    ${j ? acao : ''}
  </section>`;
}

function confirmar(i, slot) {
  const t = timeDaVez();
  registrarEscolha(t, CLUBE[S.clube].jogadores[i], slot);
  if (minhasDaRodada(t).length < modoAtual().porClube) return telaEscolha();   // Big Six: falta a 2ª
  S.vez++;
  proximaVez();
}

// ---------- online (salas pelo Firebase, ver online.js) ----------
// v1.3: sincronizado. Todo mundo passa pelas mesmas fases junto (lobby → draft rodada a rodada
// com roleta ao vivo → revelação → tática → jogos um de cada vez) e o ANFITRIÃO controla o ritmo
// (manda a rodada, revela o próximo clube, libera o próximo jogo). Só o anfitrião decide às cegas
// e velocidade, na criação — não dá mais pra cada um escolher por conta, numa sala compartilhada.
function telaOnlineMenu() {
  if (oDesinscrever) { oDesinscrever(); oDesinscrever = null; }
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="telaModo(SO.modo)">← ${modoDe(SO.modo).nome}</button>
    <h2>${bandeira(modoDe(SO.modo).bandeira)} ${modoDe(SO.modo).nome} · Jogar online</h2>
    <p class="dica">Cada um no seu aparelho, mas sincronizado: todo mundo vê a mesma roleta, a mesma revelação e os mesmos jogos, no mesmo momento.</p>
    <div class="modos">
      <button class="modo" onclick="telaClubes('online')"><h2>Criar sala</h2><p>Você escolhe a formação e as opções, e manda o código pros seus amigos.</p></button>
      <button class="modo" onclick="telaEntrarSala()"><h2>Entrar em sala</h2><p>Alguém já criou? Entra com o código.</p></button>
    </div>
  </section>`;
}

function telaCriarSala(nomeAtual) {
  SO.formacao ??= '4-3-3';
  SO.cego ??= opcoes.cego;
  SO.velocidade ??= opcoes.velocidade;
  const nome = nomeAtual ?? CONTA.perfil?.nome ?? lerPref('nomeOnline') ?? '';
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="${modoDe(SO.modo).personalizavel ? "telaClubes('online')" : 'telaOnlineMenu()'}">← ${modoDe(SO.modo).personalizavel ? 'Clubes' : 'Online'}</button>
    <h2>Criar sala · ${modoDe(SO.modo).nome}</h2>
    <div class="nomes"><input id="oNome" maxlength="16" placeholder="Seu nome" value="${esc(nome)}"></div>
    <h3>Formação (igual pra todos)</h3>
    <div class="formacoes">${Object.keys(FORMACOES).map(f =>
      `<button class="btn${f === SO.formacao ? '' : ' sec'}" aria-pressed="${f === SO.formacao}" onclick="SO.formacao='${f}'; telaCriarSala($('oNome').value)">${f}</button>`).join('')}
      <button class="btn sec" onclick="SO.formacao = sortear(Object.keys(FORMACOES)); telaCriarSala($('oNome').value)">🎲 Sortear</button></div>
    <h3>Opções da sala <small>(só você decide — os outros seguem)</small></h3>
    <div class="opcoes">
      <label><input type="checkbox" ${SO.cego ? 'checked' : ''} onchange="SO.cego = this.checked"> 🙈 Overalls às cegas <small>(só aparecem na revelação)</small></label>
    </div>
    <div class="formacoes">${Object.keys(VELOCIDADES).map(v =>
      `<button class="btn${v === SO.velocidade ? '' : ' sec'}" aria-pressed="${v === SO.velocidade}" onclick="SO.velocidade='${v}'; telaCriarSala($('oNome').value)">${NOME_VELOCIDADE[v]}</button>`).join('')}</div>
    <p class="dica" id="oErro"></p>
    <button class="btn" id="oBtn" onclick="criarSalaClique()">Criar sala</button>
  </section>`;
}

async function criarSalaClique() {
  const nome = $('oNome').value.trim() || 'Jogador';
  salvarPref('nomeOnline', nome);
  $('oBtn').disabled = true;
  try {
    const codigo = await criarSalaOnline(nome, SO.formacao, SO.cego, SO.velocidade, SO.modo || 'g12', meuVisual(), clubesDoJogo(SO.modo || 'g12'));
    telaSalaCriada(codigo);
  } catch (e) { $('oErro').textContent = '⚠ ' + e.message; $('oBtn').disabled = false; }
}

// Mostra o código antes de entrar na sala de espera — sem essa tela, quem cria a sala nunca via
// o código pra mandar pros amigos.
function telaSalaCriada(codigo) {
  $app.innerHTML = `
  <section class="tela centro">
    <p class="dica">Sala criada! Manda esse código pro grupo:</p>
    <h1 class="grande" id="oCodigoGrande">${esc(codigo)}</h1>
    <div class="acoes centralizado">
      <button class="btn sec" id="oCopiar" onclick="copiarCodigoClique('${codigo}')">📋 Copiar código</button>
    </div>
    <p class="dica">Cada um entra em <b>Online → Entrar em sala</b> com esse código. Quando todo mundo estiver na sala, você começa o draft pra todo mundo.</p>
    <button class="btn" onclick="entrarNaSalaLocal('${codigo}')">Ir pra sala de espera</button>
  </section>`;
}

function copiarCodigoClique(codigo) {
  navigator.clipboard?.writeText(codigo).then(
    () => { $('oCopiar').textContent = '✅ Copiado!'; setTimeout(() => { if ($('oCopiar')) $('oCopiar').textContent = '📋 Copiar código'; }, 1500); },
    () => {},
  );
}

function telaEntrarSala(codigoAtual, nomeAtual) {
  const codigo = codigoAtual ?? '', nome = nomeAtual ?? CONTA.perfil?.nome ?? lerPref('nomeOnline') ?? '';
  $app.innerHTML = `
  <section class="tela">
    <button class="voltar" onclick="telaOnlineMenu()">← Online</button>
    <h2>Entrar em sala</h2>
    <div class="nomes">
      <input id="oCodigo" maxlength="4" placeholder="Código (ex: ABCD)" style="text-transform:uppercase" value="${esc(codigo)}">
      <input id="oNome" maxlength="16" placeholder="Seu nome" value="${esc(nome)}">
    </div>
    <p class="dica">Modo, clubes, às cegas e velocidade já vêm decididos por quem criou a sala.</p>
    <p class="dica" id="oErro"></p>
    <button class="btn" id="oBtn" onclick="entrarSalaClique()">Entrar</button>
  </section>`;
}

async function entrarSalaClique() {
  const codigo = $('oCodigo').value.trim().toUpperCase(), nome = $('oNome').value.trim() || 'Jogador';
  salvarPref('nomeOnline', nome);
  $('oBtn').disabled = true;
  try {
    await entrarSalaOnline(codigo, nome, meuVisual());
    entrarNaSalaLocal(codigo);
  } catch (e) { $('oErro').textContent = '⚠ ' + e.message; $('oBtn').disabled = false; }
}

// Ponteiro do que este aparelho já renderizou por último — só re-renderiza sozinho quando a fase
// (ou a rodada/revelação/jogo dentro da fase) realmente muda, ou quando a pessoa já está numa tela
// de espera (aí o contador "X/Y" precisa atualizar ao vivo). Nunca interrompe quem está no meio de
// uma escolha (draft, tática) só porque outra pessoa fez algo em paralelo.
function entrarNaSalaLocal(codigo) {
  SO.codigo = codigo;
  if (oDesinscrever) oDesinscrever();
  let primeira = true;
  oDesinscrever = ouvirSala(codigo, sala => {
    SO.sala = sala;
    if (primeira) { primeira = false; return roteirarOnline(); }
    const eu = sala.participantes?.[meuId()];
    if (!eu) return;
    const u = SO._ultimo || {};
    const mudouFase = sala.estado !== u.estado;
    const mudouRodada = sala.estado === 'draft' && sala.rodadaAtual !== u.rodadaAtual;
    const mudouRevel = sala.estado === 'revelacao' && sala.revelAtual !== u.revelAtual;
    const mudouJogo = sala.estado === 'jogos' && sala.jogoAtual !== u.jogoAtual;
    const jaFiz = sala.estado === 'draft' ? fezRodada(sala, eu, sala.rodadaAtual)
      : sala.estado === 'tatica' ? (!!eu.bot || !!eu.taticaPronto) : false;
    const naTelaEspera = !!($app.querySelector('.espera-lista') || $app.querySelector('.espera-rodada'));
    // lobby sempre redesenha: é ali que aparece quem acabou de entrar (antes o anfitrião não via)
    if (sala.estado === 'lobby' || mudouFase || mudouRodada || mudouRevel || mudouJogo || (jaFiz && naTelaEspera)) roteirarOnline();
  });
}

function roteirarOnline() {
  const sala = SO.sala, eu = sala?.participantes?.[meuId()];
  if (!sala || !eu) return;
  SO.modo = sala.modo || 'g12';   // quem entrou por código também fica sabendo o modo (pra "Nova sala")
  SO._ultimo = { estado: sala.estado, rodadaAtual: sala.rodadaAtual, revelAtual: sala.revelAtual, jogoAtual: sala.jogoAtual };
  if (sala.estado === 'lobby') return telaLobbyOnline();
  if (sala.estado === 'draft') {
    if (fezRodada(sala, eu, sala.rodadaAtual)) return telaEsperaRodadaOnline();
    // Big Six: quem já fez a 1ª escolha do clube (e recarregou, por exemplo) volta direto pra 2ª, sem roleta
    return picksDaRodada(eu, sala.rodadaAtual, modoDe(sala.modo).porClube).length ? telaEscolherRodadaOnline() : telaRoletaVivaOnline();
  }
  if (sala.estado === 'revelacao') return telaRevelacaoOnline();
  if (sala.estado === 'tatica') return (!eu.bot && !eu.taticaPronto) ? telaEscolhaTaticaOnline() : telaEsperaTaticaOnline();
  if (sala.estado === 'jogos') return telaJogoOnline();
  if (sala.estado === 'fim') return telaFinalOnline();
}

// ---------- lobby ----------
function telaLobbyOnline() {
  const sala = SO.sala, participantes = Object.values(sala.participantes), souAnfitriao = sala.anfitriao === meuId();
  // vantagens da loja (v1.7): só aparecem pra quem tem o item; o Olheiro só serve em sala às cegas
  const eu = sala.participantes[meuId()];
  const vantagens = Object.entries(VANTAGENS)
    .filter(([id, campo]) => !eu[campo] && tenho(id) && (campo !== 'olheiro' || sala.cego))
    .map(([id, campo]) => `<button class="btn sec" onclick="this.disabled = true; ativarVantagemClique('${id}', '${campo}')">${ITEM[id].icone} Usar ${ITEM[id].nome} (tem ${tenho(id)})</button>`);
  $app.innerHTML = `
  <section class="tela centro">
    <p class="dica">Sala <b>${esc(SO.codigo)}</b> · manda esse código pros seus amigos</p>
    <h2 class="grande">Sala de espera</h2>
    <ul class="espera-lista">${participantes.map((p, k) => `<li>${p.bot ? '🤖' : '👤'} ${souAnfitriao && NIVEIS[p.bot]
      ? `<input class="nome-bot" maxlength="16" aria-label="Nome do bot" value="${esc(p.nome)}" onchange="renomearBotClique(${k}, this.value)">`
      : nomeEnfeitado(p.nome, p.visual)}${tituloDe(p.visual)}${
      p.reforco ? ' <span class="bonus">⚡ Reforço +1</span>' : ''}${p.olheiro ? ' <span class="bonus">🔍 Olheiro</span>' : ''}</li>`).join('')}</ul>
    ${souAnfitriao && participantes.some(p => p.bot) ? '<p class="dica">Toque no nome de um bot pra trocar.</p>' : ''}
    <p class="dica">${sala.clubesOrdem.slice().sort((a, b) => CLUBE[a].nome.localeCompare(CLUBE[b].nome)).map(mini).join(' ')}</p>
    <p class="dica">${bandeira(modoDe(sala.modo).bandeira)} ${modoDe(sala.modo).nome} · ${sala.clubesOrdem.length} clubes · ${sala.formacao} · ${sala.cego ? '🙈 às cegas' : '👀 overalls visíveis'} · ${NOME_VELOCIDADE[sala.velocidade]}</p>
    ${vantagens.length ? `<div class="acoes centralizado">${vantagens.join('')}</div>` : ''}
    ${souAnfitriao ? `
      <div class="acoes centralizado">${Object.keys(NIVEIS).map(n => `<button class="btn sec" onclick="adicionarBotClique('${n}')">+ ${NIVEIS[n]} 🤖</button>`).join('')}</div>
      <button class="btn" ${participantes.length < 2 ? 'disabled' : ''} onclick="comecarDraftClique()">Começar o draft pra todo mundo 🎲</button>
    ` : '<p class="dica">Esperando o anfitrião começar o draft...</p>'}
  </section>`;
}
async function adicionarBotClique(nivel) { await adicionarBotOnline(SO.codigo, nivel); }
// k = posição na lista da sala (o id vem da sala, que qualquer um escreve: não vai pro HTML)
async function renomearBotClique(k, nome) {
  const [id, p] = Object.entries(SO.sala.participantes)[k] || [];
  if (p && NIVEIS[p.bot]) await renomearBotOnline(SO.codigo, id, p.bot, nome);
}
// gasta o item da conta e marca no participante; a sala redesenha sozinha pra todo mundo
async function ativarVantagemClique(id, campo) {
  if (SO.sala.estado === 'lobby' && await usarItem(id)) await marcarVantagemOnline(SO.codigo, campo);
}
async function comecarDraftClique() { await iniciarDraftOnline(SO.codigo); }

// ---------- draft (rodada a rodada, roleta ao vivo) ----------
const meuTimeParcial = sala => timeDaSala(sala.participantes[meuId()], sala.formacao, sala.modo, sala.clubesOrdem);

function telaRoletaVivaOnline() {
  const sala = SO.sala, alvo = sala.clubesOrdem[sala.rodadaAtual];
  $app.innerHTML = `
  <section class="tela">
    <div class="rodada"><span>Sala ${esc(SO.codigo)} · Rodada ${sala.rodadaAtual + 1}/${sala.clubesOrdem.length}</span><span></span></div>
    <div class="roleta"><div class="marcador"></div><div class="faixa" id="faixaO"></div></div>
    <div class="resultado" id="resultadoO"></div>
  </section>`;
  const ALVO = 24;
  const ids = Array.from({ length: ALVO + 6 }, () => sortear(sala.clubesOrdem));
  ids[ALVO] = alvo;
  const faixa = $('faixaO');
  faixa.innerHTML = ids.map(cartaoClube).join('');
  const carta = faixa.children[ALVO];
  requestAnimationFrame(() => {
    const alvoPx = carta.offsetLeft + carta.offsetWidth / 2 - faixa.parentElement.clientWidth / 2;
    const duracao = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.4 : 2.2;
    faixa.style.transition = `transform ${duracao}s cubic-bezier(.08,.7,.12,1)`;
    faixa.style.transform = `translateX(${-alvoPx}px)`;
    faixa.addEventListener('transitionend', () => {
      carta.classList.add('vencedor');
      $('resultadoO').innerHTML = `<p>Saiu ${mini(alvo)} <strong>${CLUBE[alvo].nome}</strong>!</p><button class="btn" onclick="telaEscolherRodadaOnline()">${modoDe(sala.modo).porClube > 1 ? `Escolher meus ${modoDe(sala.modo).porClube} jogadores` : 'Escolher meu jogador'}</button>`;
    }, { once: true });
  });
}

function telaEscolherRodadaOnline(sel) {
  const sala = SO.sala, rodada = sala.rodadaAtual, c = CLUBE[sala.clubesOrdem[rodada]], cego = sala.cego;
  const meuTime = meuTimeParcial(sala), pc = modoDe(sala.modo).porClube;
  const olho = !!sala.participantes[meuId()].olheiro;   // vantagem da loja (v1.7): vê os overalls da lista
  const ja = picksDaRodada(sala.participantes[meuId()], rodada, pc).map(p => p.jogador);
  const qual = pc > 1 ? ` <small class="dica">(escolha ${ja.length + 1} de ${pc})</small>` : '';
  let acao = `<p class="dica">Toque num jogador pra escalar. Jogador de posição já preenchida só entra como reserva.${
    ja.length ? ` Você já pegou ${ja.map(id => esc(jogadorPorId(id).nome)).join(', ')} deste clube.` : ''}</p>`;
  if (sel != null) {
    const j = c.jogadores[sel], livres = slotsLivres(meuTime, j.pos);
    const tit = livres.find(i => i < RES), res = livres.find(i => i >= RES);
    acao = `<div class="acoes acao-fixa">
      ${tit !== undefined ? `<button class="btn" onclick="confirmarPickOnline(${sel}, ${tit})">Escalar ${esc(j.nome)} (${j.pos})</button>` : ''}
      ${res !== undefined ? `<button class="btn${tit !== undefined ? ' sec' : ''}" onclick="confirmarPickOnline(${sel}, ${res})">${esc(j.nome)} pro banco</button>` : ''}
    ${res !== undefined ? '<p class="dica">Onde a reserva vai jogar você decide depois da revelação, na tela da tática.</p>' : ''}</div>`;
  }
  $app.innerHTML = `
  <section class="tela">
    <div class="rodada"><span>Sala ${esc(SO.codigo)} · Rodada ${rodada + 1}/${sala.clubesOrdem.length}</span><span>${c.nome}</span></div>
    <h2>${mini(c.id)} Sua escolha do ${c.nome}${qual}</h2>
    ${sel != null ? '' : acao}
    <div class="escolha">
      <div class="lista">${c.jogadores.map((p, i) => `
        <button class="jogador${i === sel ? ' sel' : ''}${ja.includes(p.id) ? ' meu' : ''}" onclick="telaEscolherRodadaOnline(${i})" ${slotsLivres(meuTime, p.pos).length && !ja.includes(p.id) ? '' : 'disabled'}>
          <span class="pos">${p.pos}</span><span class="nome">${esc(p.nome)}</span><span class="ovr">${cego && !olho ? '??' : p.ovr}</span></button>`).join('')}</div>
      <div>${placa(meuTime, cego)}${campo(meuTime, cego)}</div>
    </div>
    ${sel != null ? acao : ''}
  </section>`;
}

async function confirmarPickOnline(i, slot) {
  const sala = SO.sala, rodada = sala.rodadaAtual, j = CLUBE[sala.clubesOrdem[rodada]].jogadores[i];
  const eu = sala.participantes[meuId()], pc = modoDe(sala.modo).porClube;
  const indice = indicePick(rodada, picksDaRodada(eu, rodada, pc).length, pc);
  await registrarPickOnline(SO.codigo, indice, slot, j.id);
  eu.picks ??= {};
  eu.picks[indice] = { jogador: j.id, slot };   // atualização local otimista
  roteirarOnline();   // Big Six: volta pra escolha (falta a 2ª) ou vai pra espera
}

function telaEsperaRodadaOnline() {
  const sala = SO.sala, participantes = Object.values(sala.participantes);
  const prontos = participantes.filter(p => fezRodada(sala, p, sala.rodadaAtual)).length;
  const todosProntos = prontos === participantes.length, souAnfitriao = sala.anfitriao === meuId();
  const ultimaRodada = sala.rodadaAtual === sala.clubesOrdem.length - 1;
  $app.innerHTML = `
  <section class="tela centro espera-rodada">
    <p class="dica">Rodada ${sala.rodadaAtual + 1}/${sala.clubesOrdem.length}</p>
    <h2 class="grande">${prontos}/${participantes.length} escolheram</h2>
    <ul class="espera-lista">${participantes.map(p => `<li>${fezRodada(sala, p, sala.rodadaAtual) ? '✅' : '⏳'} ${nomeEnfeitado(p.nome, p.visual)}${p.bot ? ' 🤖' : ''}</li>`).join('')}</ul>
    ${souAnfitriao
      ? `<button class="btn" ${todosProntos ? '' : 'disabled'} onclick="${ultimaRodada ? 'irPraRevelacaoClique()' : 'proximaRodadaClique()'}">${ultimaRodada ? 'Todo mundo pronto! Ver a revelação 🎭' : 'Todo mundo pronto! Próxima rodada 🎲'}</button>`
      : '<p class="dica">Só quem criou a sala avança a rodada.</p>'}
  </section>`;
}
async function proximaRodadaClique() { await avancarRodadaOnline(SO.codigo, SO.sala.rodadaAtual + 1); }
async function irPraRevelacaoClique() {
  const revelOrdem = embaralharCom(SO.sala.clubesOrdem.slice(), Math.random);
  await iniciarRevelacaoOnline(SO.codigo, revelOrdem);
}

// ---------- revelação (clube a clube, ao vivo) ----------
function telaRevelacaoOnline() {
  const sala = SO.sala, id = sala.revelOrdem[sala.revelAtual], ultimo = sala.revelAtual === sala.revelOrdem.length - 1;
  const souAnfitriao = sala.anfitriao === meuId(), slotsFormacao = novoTime('', sala.formacao).slots;
  const rodadaDesseClube = sala.clubesOrdem.indexOf(id);
  const picks = embaralhar(Object.values(sala.participantes)
    .flatMap(p => picksDaRodada(p, rodadaDesseClube, modoDe(sala.modo).porClube).map(pick => ({ p, pick }))));
  const conta = {};
  picks.forEach(x => (conta[x.pick.jogador] = (conta[x.pick.jogador] || 0) + 1));
  const bateu = picks.some(x => conta[x.pick.jogador] > 1);
  const passo = 0.7;
  $app.innerHTML = `
  <section class="tela centro">
    <p class="dica">Clube ${sala.revelAtual + 1} de ${sala.revelOrdem.length}</p>
    <img class="escudo-grande" src="${CLUBE[id].escudo}" alt="">
    <h2>${CLUBE[id].nome}</h2>
    <div class="cartas">${picks.map((x, k) => { const j = jogadorPorId(x.pick.jogador); return `
      <div class="carta${conta[x.pick.jogador] > 1 ? ' repetido' : ''}" style="animation-delay:${k * passo}s">
        <small>${x.p.bot ? '🤖 ' : ''}${nomeEnfeitado(x.p.nome, x.p.visual)}</small>
        <b>${esc(j.nome)}</b>
        <span>${x.pick.slot >= RES ? 'Banco' : slotsFormacao[x.pick.slot]}${sala.cego ? '' : ` · ${j.ovr}`}</span>
        ${conta[x.pick.jogador] > 1 ? `<em style="animation-delay:${picks.length * passo}s">REPETIDO</em>` : ''}
      </div>`; }).join('')}</div>
    <p class="veredito" style="animation-delay:${picks.length * passo}s">${bateu ? '💥 Bateram! Ninguém leva.' : 'Cada um na sua.'}</p>
    ${souAnfitriao ? `
      <div class="acoes centralizado">
        <button class="btn" onclick="${ultimo ? 'irPraTaticaClique()' : 'proximoRevelClique()'}">${ultimo ? 'Ver os times e a tática' : 'Próximo clube'}</button>
        ${ultimo ? '' : `<button class="btn sec" onclick="irPraTaticaClique()">Pular o resto</button>`}
      </div>` : '<p class="dica">Esperando o anfitrião avançar...</p>'}
  </section>`;
}
async function proximoRevelClique() { await avancarRevelacaoOnline(SO.codigo, SO.sala.revelAtual + 1); }
async function irPraTaticaClique() { await iniciarTaticaOnline(SO.codigo); }

// ---------- tática (só depois da revelação, time já definitivo) ----------
// O time é remontado da sala a cada render, então a escolha (tática + onde a reserva joga) mora em
// SO.escolhaTatica e é reaplicada por cima. Antes ela era gravada no time remontado e se perdia no
// próprio re-render do clique — por isso a tática nunca saía do Neutro no online.
const posicoesDe = t => Object.fromEntries(t.escalacao.map((j, i) => [i, j?.id]).filter(([, id]) => id));
function meuTimeNaTatica() {
  const meu = montarTimesOnline(SO.sala)[meuId()];   // já vem com a sugestão das reservas
  if (SO.escolhaTatica?.codigo !== SO.codigo) SO.escolhaTatica = { codigo: SO.codigo, tatica: 'neutro', posicoes: posicoesDe(meu), sel: null };
  meu.tatica = SO.escolhaTatica.tatica;
  aplicarPosicoes(meu, SO.escolhaTatica.posicoes);
  return meu;
}
function telaEscolhaTaticaOnline() {
  const meu = meuTimeNaTatica();
  $app.innerHTML = `
  <section class="tela">
    <h2>${esc(meu.nome)}: monte o time</h2>
    ${editorEscalacao(meu, SO.escolhaTatica.sel, 'tocarSlotOnline', SO.sala.cego)}
    <h3>Postura</h3>
    ${opcoesTatica(meu, 'escolherTaticaOnline')}
    <div class="acoes acao-fixa"><button class="btn" onclick="confirmarTaticaOnline()">Confirmar e esperar os outros</button></div>
  </section>`;
}
function escolherTaticaOnline(k) { SO.escolhaTatica.tatica = k; telaEscolhaTaticaOnline(); }
function tocarSlotOnline(i) {
  const meu = meuTimeNaTatica(), e = SO.escolhaTatica;
  if (e.sel == null) e.sel = meu.escalacao[i] ? i : null;
  else { if (e.sel !== i) { trocar(meu, e.sel, i); e.posicoes = posicoesDe(meu); } e.sel = null; }
  telaEscolhaTaticaOnline();
}
async function confirmarTaticaOnline() {
  await salvarTaticaOnline(SO.codigo, SO.escolhaTatica.tatica, SO.escolhaTatica.posicoes);
  SO.sala.participantes[meuId()].taticaPronto = true;   // atualização local otimista
  roteirarOnline();
}
function telaEsperaTaticaOnline() {
  const sala = SO.sala, participantes = Object.values(sala.participantes);
  const humanos = participantes.filter(p => !p.bot);
  const prontos = humanos.filter(p => p.taticaPronto).length, todosProntos = prontos === humanos.length;
  const souAnfitriao = sala.anfitriao === meuId();
  $app.innerHTML = `
  <section class="tela centro espera-rodada">
    <p class="dica">Sala ${esc(SO.codigo)}</p>
    <h2 class="grande">${prontos}/${humanos.length} escolheram a tática</h2>
    <ul class="espera-lista">${participantes.map(p => `<li>${(p.bot || p.taticaPronto) ? '✅' : '⏳'} ${nomeEnfeitado(p.nome, p.visual)}${p.bot ? ' 🤖' : ''}</li>`).join('')}</ul>
    ${souAnfitriao
      ? `<button class="btn" ${todosProntos ? '' : 'disabled'} onclick="comecarJogosClique()">Todo mundo pronto! Bola rolando ⚽</button>`
      : '<p class="dica">Só quem criou a sala inicia as partidas.</p>'}
  </section>`;
}
async function comecarJogosClique() {
  const sala = SO.sala, ids = Object.keys(sala.participantes), pares = [];
  ids.forEach((a, i) => ids.forEach((b, j) => i < j && pares.push([a, b])));
  const jogosOrdem = embaralharCom(pares, rngDe(sala.semente));
  await iniciarJogosOnline(SO.codigo, jogosOrdem);
}

// ---------- jogos (um de cada vez, anfitrião libera o próximo) ----------
// Tudo recalculado do zero a cada render (times + tabela até aqui), nunca guardado só na memória
// local — assim funciona igual pra quem acompanhou desde o início e pra quem recarregou a página.
// Como registrar() (local), mas recebe as próprias linhas da tabela, não índices em S.tabela
// (não existe S.tabela no online — os times vêm de montarTimesOnline, recalculados do zero).
function registrarTabelaOnline(A, B, [ga, gb]) {
  A.j++; B.j++; A.gp += ga; A.gc += gb; B.gp += gb; B.gc += ga;
  if (ga > gb) { A.v++; A.p += 3; B.d++; } else if (gb > ga) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
}

function montarTimesOnline(sala) {
  const times = Object.fromEntries(Object.entries(sala.participantes).map(([id, p]) => [id, Object.assign(timeDaSala(p, sala.formacao, sala.modo, sala.clubesOrdem), { _id: id })]));
  const todos = Object.values(times);
  resolverDuplicados(todos);
  // reserva: onde a pessoa mandou na tela de tática; sem escolha gravada (bots), o buraco que dói menos
  // (escolha fora das regras da 1.6 — sala antiga — cai na sugestão)
  // escalação: a que a pessoa montou na tática (v1.9, posicoes); sem ela (bots) ou se não bater com o time, a sugestão
  todos.forEach(t => {
    const p = sala.participantes[t._id];
    aplicarReservas(t, p.reservas ?? (p.reservaEm != null ? { [RES]: p.reservaEm } : {}));   // reservas/reservaEm: salas da 1.8 e de antes
    if (p.posicoes) aplicarPosicoes(t, p.posicoes);
  });
  todos.forEach(t => { if (t.bot) t.tatica = taticaDoBot(t, todos); });
  return times;
}

function telaJogoOnline() {
  clearInterval(relogio);
  const sala = SO.sala, times = montarTimesOnline(sala);
  const [idA, idB] = sala.jogosOrdem[sala.jogoAtual], a = times[idA], b = times[idB];
  const mataMata = sala.jogosOrdem.length === 1;
  const r = simular(a, b, mataMata, rngDe(sala.semente + sala.jogoAtual + 1));
  const souAnfitriao = sala.anfitriao === meuId(), ultimo = sala.jogoAtual === sala.jogosOrdem.length - 1;
  $app.innerHTML = `
  <section class="tela">
    <p class="dica">Sala ${esc(SO.codigo)} · ${sala.jogosOrdem.length > 1 ? `Jogo ${sala.jogoAtual + 1} de ${sala.jogosOrdem.length}` : 'Grande final'}</p>
    <div class="placar">
      <div class="lado">${nomeTime(a)}<small>${ovrPlacar(a, sala.cego)}${bonusTxt(a)}${taticaTxt(a)}</small></div>
      <div class="gols"><span id="g0">0</span> × <span id="g1">0</span><small id="min">0'</small></div>
      <div class="lado">${nomeTime(b)}<small>${ovrPlacar(b, sala.cego)}${bonusTxt(b)}${taticaTxt(b)}</small></div>
    </div>
    <div class="acoes" id="fim"><button class="btn sec" id="pular">Pular</button></div>
    <ol class="lances" id="lances"></ol>
  </section>`;
  let m = 0;
  const gols = [0, 0];
  const fimAnim = () => {
    clearInterval(relogio);
    $('min').textContent = 'Fim de jogo';
    if (r.penaltis) $('lances').insertAdjacentHTML('afterbegin', `<li class="pen">Pênaltis: ${r.penaltis[0]} × ${r.penaltis[1]}</li>`);
    if (!r.eventos.length && !r.penaltis) $('lances').innerHTML = '<li>Zero a zero. Jogo de compadres.</li>';
    $('fim').innerHTML = souAnfitriao
      ? `<button class="btn" onclick="${ultimo ? 'finalizarClique()' : 'proximoJogoClique()'}">${ultimo ? 'Ver campeão 🏆' : 'Próximo jogo'}</button>`
      : '<p class="dica">Esperando o anfitrião avançar...</p>';
  };
  const tick = () => {
    m++;
    r.eventos.filter(e => e.min === m).forEach(e => {
      $('g' + e.lado).textContent = ++gols[e.lado];
      $('lances').insertAdjacentHTML('afterbegin',
        `<li><b>${e.min}'</b> ⚽ ${e.autor ? `${esc(e.autor.nome)} ${mini(e.autor.clube)}` : 'Gol contra'} · <small>${nomeTime(e.lado === 0 ? a : b)}</small></li>`);
    });
    $('min').textContent = `${m}'`;
    if (m >= 90) fimAnim();
  };
  relogio = setInterval(tick, VELOCIDADES[sala.velocidade] ?? VELOCIDADES.normal);
  $('pular').onclick = () => { while (m < 90) tick(); };
}
async function proximoJogoClique() { await avancarJogoOnline(SO.codigo, SO.sala.jogoAtual + 1); }
async function finalizarClique() { await finalizarOnline(SO.codigo); }

// Fim do online com conta: 💎 pela colocação (3+ participantes) + vitórias, título e campeonato pro
// ranking; e a 1ª pessoa logada grava escolhas e gols dos jogadores de futebol. Uma vez por sala.
function premioOnline(sala, tab, porId, campeaoId, artilheiros) {
  const salaId = `${SO.codigo}-${sala.criada}`;   // código de 4 letras se repete com o tempo; com a data, não
  if (SO.premiada === salaId) return;
  SO.textoPremio = '';
  if (!CONTA.user) return;
  SO.premiada = salaId;
  const eu = porId[meuId()], lugar = tab.indexOf(eu) + 1;
  const n = valeMoedasOnline(sala) ? premioDaColocacao(lugar, eu.p) : 0;
  SO.textoPremio = n ? `+ 💎 ${n} pelo ${lugar}º lugar!` : '';
  pagarPremio({ moedasOnline: n, vitorias: eu.v, titulos: campeaoId === meuId() ? 1 : 0, jogos: 1 }, salaId, SO.textoPremio);
  const escolhas = {}, gols = {};
  Object.values(sala.participantes).filter(p => !p.bot)
    .forEach(p => Object.values(p.picks || {}).forEach(k => { escolhas[k.jogador] = (escolhas[k.jogador] || 0) + 1; }));
  Object.values(artilheiros).forEach(x => { gols[x.jogador.id] = x.gols; });
  contabilizarSalaOnline(SO.codigo, escolhas, gols).catch(() => {});
}

function telaFinalOnline() {
  clearInterval(relogio);
  const sala = SO.sala, times = montarTimesOnline(sala);
  const tabela = Object.values(times).map(t => ({ id: t._id, nome: nomeTime(t), p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
  const porId = Object.fromEntries(tabela.map(x => [x.id, x]));
  const artilheiros = {};
  let ultimoResultado;
  sala.jogosOrdem.forEach(([ia, ib], k) => {
    const rk = simular(times[ia], times[ib], sala.jogosOrdem.length === 1, rngDe(sala.semente + k + 1));
    registrarTabelaOnline(porId[ia], porId[ib], rk.gols);
    rk.eventos.forEach(e => registrarArtilheiro(artilheiros, e.lado === 0 ? times[ia] : times[ib], e.autor));
    ultimoResultado = { ia, ib, r: rk };
  });
  const tab = [...tabela].sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp);
  const campeaoId = sala.jogosOrdem.length === 1 ? [ultimoResultado.ia, ultimoResultado.ib][ultimoResultado.r.vencedor] : tab[0].id;
  const campeao = nomeTime(times[campeaoId]);
  premioOnline(sala, tab, porId, campeaoId, artilheiros);
  $app.innerHTML = `
  <section class="tela">
    <div class="campeao"><div class="trofeu" aria-hidden="true">🏆</div><p class="dica">Campeão da resenha</p><h2 class="grande">${campeao}</h2></div>
    ${sala.jogosOrdem.length > 1 ? `<div class="tabela"><table>
      <tr><th>Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr>
      ${tab.map(t => `<tr><td>${t.nome}</td><td><b>${t.p}</b></td><td>${t.j}</td><td>${t.v}</td><td>${t.e}</td><td>${t.d}</td><td>${t.gp - t.gc}</td></tr>`).join('')}
    </table></div>` : ''}
    ${artilheirosHtml(artilheiros)}
    <p class="premio" id="premio">${SO.textoPremio || ''}</p>
    <div class="acoes">
      <button class="btn" onclick="telaOnlineMenu()">Nova sala</button>
      <button class="btn sec" onclick="telaMenu()">Menu</button>
    </div>
  </section>`;
}

// ---------- revelação ----------
function telaSuspense() {
  S.fila = embaralhar(S.clubes);
  S.revelados = 0;
  $app.innerHTML = `
  <section class="tela centro">
    <div class="misterio" aria-hidden="true">?</div>
    <h2 class="grande">Hora da verdade</h2>
    <p>${S.clubes.length} rodadas, ${S.times.length} times montados no escuro.<br>Quem bateu de frente com quem?</p>
    <div class="acoes centralizado">
      <button class="btn" onclick="telaRevelaClube()">Revelar um por um</button>
      <button class="btn sec" onclick="telaTimes()">Revelar tudo de uma vez</button>
    </div>
  </section>`;
}

function telaRevelaClube() {
  const id = S.fila[S.revelados], ultimo = S.revelados === S.fila.length - 1;
  const picks = embaralhar(S.picks.filter(p => p.clube === id));
  const conta = {};
  picks.forEach(p => (conta[p.j.id] = (conta[p.j.id] || 0) + 1));
  const bateu = picks.some(p => conta[p.j.id] > 1);
  const passo = 0.7;
  $app.innerHTML = `
  <section class="tela centro">
    <p class="dica">Clube ${S.revelados + 1} de ${S.fila.length}</p>
    <img class="escudo-grande" src="${CLUBE[id].escudo}" alt="">
    <h2>${CLUBE[id].nome}</h2>
    <div class="cartas">${picks.map((p, k) => `
      <div class="carta${conta[p.j.id] > 1 ? ' repetido' : ''}" style="animation-delay:${k * passo}s">
        <small>${nomeTime(p.time)}</small>
        <b>${esc(p.j.nome)}</b>
        <span>${p.slot >= RES ? 'Banco' : p.time.slots[p.slot]}${opcoes.cego ? '' : ` · ${p.j.ovr}`}</span>
        ${conta[p.j.id] > 1 ? `<em style="animation-delay:${picks.length * passo}s">REPETIDO</em>` : ''}
      </div>`).join('')}</div>
    <p class="veredito" style="animation-delay:${picks.length * passo}s">${bateu ? '💥 Bateram! Ninguém leva.' : 'Cada um na sua.'}</p>
    <div class="acoes centralizado">
      <button class="btn" onclick="${ultimo ? 'telaTimes()' : 'S.revelados++; telaRevelaClube()'}">${ultimo ? 'Ver os times' : 'Próximo clube'}</button>
      ${ultimo ? '' : '<button class="btn sec" onclick="telaTimes()">Pular o resto</button>'}
    </div>
  </section>`;
}

function telaTimes() {
  const repetidos = resolverDuplicados(S.times);
  S.times.forEach(t => aplicarReservas(t));   // sugestão; cada humano muda na tática
  const temFora = S.times.some(t => t.escalacao.some((j, i) => j && i < RES && j.pos !== t.slots[i]));
  $app.innerHTML = `
  <section class="tela">
    <h2>Os times</h2>
    ${repetidos.length
      ? `<div class="alerta"><h3>Repetidos: ninguém fica com eles</h3><ul>${repetidos.map(r =>
          `<li><b>${esc(r.jogador.nome)}</b> ${mini(r.jogador.clube)}: ${r.times.map(esc).join(' e ')}</li>`).join('')}</ul>
          <p class="dica">Quem tinha reserva no banco já aparece com ela no buraco que dói menos; na tática dá pra mexer em tudo.${temFora ? ` <span class="tag-fora">⚠ fora de posição</span> perde overall — quanto mais estranha a posição, mais perde.` : ''}</p></div>`
      : '<p>Ninguém repetiu jogador. Sintonia zero… ou sorte.</p>'}
    <div class="times">${S.times.map(t => `<div>${placa(t, opcoes.cego)}${campo(t, opcoes.cego)}</div>`).join('')}</div>
    <button class="btn" onclick="telaTatica()">Escolher tática ⚔️</button>
  </section>`;
}

// ---------- tática ----------
function telaTatica() {
  S.times.forEach(t => { if (t.bot) t.tatica = taticaDoBot(t, S.times); });
  S.humanosTatica = S.times.map((_, i) => i).filter(i => !S.times[i].bot);
  S.vezTaticaIdx = 0;
  proximaTatica();
}

function proximaTatica() {
  if (S.vezTaticaIdx >= S.humanosTatica.length) return telaJogos();
  humanos() > 1 ? telaPassaTatica() : telaEscolhaTatica();
}

function telaPassaTatica() {
  const t = S.times[S.humanosTatica[S.vezTaticaIdx]];
  $app.innerHTML = `
  <section class="tela centro">
    <p class="dica">Passe o aparelho para</p>
    <h2 class="grande">${esc(t.nome)}</h2>
    <p>Hora de escolher a tática. O resto: não olha! 👀</p>
    <button class="btn" onclick="telaEscolhaTatica()">Sou eu, escolher tática</button>
  </section>`;
}

function telaEscolhaTatica() {
  const t = S.times[S.humanosTatica[S.vezTaticaIdx]];
  $app.innerHTML = `
  <section class="tela">
    <h2>${esc(t.nome)}: monte o time</h2>
    ${editorEscalacao(t, S.selTatica, 'tocarSlot', opcoes.cego)}
    <h3>Postura</h3>
    ${opcoesTatica(t, 'escolherTatica')}
    <div class="acoes acao-fixa"><button class="btn" onclick="confirmarTatica()">Confirmar e seguir</button></div>
  </section>`;
}
// 1º toque escolhe (só carta com jogador), 2º troca com o destino; tocar no mesmo cancela
function tocarSlot(i) {
  const t = S.times[S.humanosTatica[S.vezTaticaIdx]], sel = S.selTatica;
  if (sel == null) S.selTatica = t.escalacao[i] ? i : null;
  else { if (sel !== i) trocar(t, sel, i); S.selTatica = null; }
  telaEscolhaTatica();
}

function escolherTatica(k) { S.times[S.humanosTatica[S.vezTaticaIdx]].tatica = k; telaEscolhaTatica(); }
function confirmarTatica() { S.selTatica = null; S.vezTaticaIdx++; proximaTatica(); }

// ---------- jogos ----------
function telaJogos() {
  S.jogos = [];
  S.times.forEach((_, a) => S.times.forEach((_, b) => a < b && S.jogos.push([a, b])));
  S.jogos = embaralhar(S.jogos);   // confrontos saem em ordem aleatória, não sempre 0x1, 0x2...
  S.tabela = S.times.map(t => ({ nome: nomeTime(t), p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
  S.artilheiros = {};
  S.jogoAtual = 0;
  telaPartida();
}

function registrar(a, b, [ga, gb]) {
  const A = S.tabela[a], B = S.tabela[b];
  A.j++; B.j++; A.gp += ga; A.gc += gb; B.gp += gb; B.gc += ga;
  if (ga > gb) { A.v++; A.p += 3; B.d++; } else if (gb > ga) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
}

function telaPartida() {
  const [a, b] = S.jogos[S.jogoAtual], times = [S.times[a], S.times[b]];
  const r = simular(times[0], times[1], S.jogos.length === 1);
  registrar(a, b, r.gols);
  r.eventos.forEach(e => registrarArtilheiro(S.artilheiros, times[e.lado], e.autor));
  S.ultimo = { a, b, r };
  const ultimo = S.jogoAtual === S.jogos.length - 1;
  $app.innerHTML = `
  <section class="tela">
    <p class="dica">${S.jogos.length > 1 ? `Jogo ${S.jogoAtual + 1} de ${S.jogos.length}` : 'Grande final'}</p>
    <div class="placar">
      <div class="lado">${nomeTime(times[0])}<small>${ovrPlacar(times[0], opcoes.cego)}${bonusTxt(times[0])}${taticaTxt(times[0])}</small></div>
      <div class="gols"><span id="g0">0</span> × <span id="g1">0</span><small id="min">0'</small></div>
      <div class="lado">${nomeTime(times[1])}<small>${ovrPlacar(times[1], opcoes.cego)}${bonusTxt(times[1])}${taticaTxt(times[1])}</small></div>
    </div>
    <div class="acoes" id="fim"><button class="btn sec" id="pular">Pular</button></div>
    <ol class="lances" id="lances"></ol>
  </section>`;
  let m = 0;
  const gols = [0, 0];
  const fim = () => {
    clearInterval(relogio);
    $('min').textContent = 'Fim de jogo';
    if (r.penaltis) $('lances').insertAdjacentHTML('afterbegin', `<li class="pen">Pênaltis: ${r.penaltis[0]} × ${r.penaltis[1]}</li>`);
    if (!r.eventos.length && !r.penaltis) $('lances').innerHTML = '<li>Zero a zero. Jogo de compadres.</li>';
    $('fim').innerHTML = `<button class="btn" onclick="${ultimo ? 'telaFinal()' : 'S.jogoAtual++; telaPartida()'}">${ultimo ? 'Ver campeão 🏆' : 'Próximo jogo'}</button>`;
  };
  const tick = () => {
    m++;
    r.eventos.filter(e => e.min === m).forEach(e => {
      $('g' + e.lado).textContent = ++gols[e.lado];
      $('lances').insertAdjacentHTML('afterbegin',
        `<li><b>${e.min}'</b> ⚽ ${e.autor ? `${esc(e.autor.nome)} ${mini(e.autor.clube)}` : 'Gol contra'} · <small>${nomeTime(times[e.lado])}</small></li>`);
    });
    $('min').textContent = `${m}'`;
    if (m >= 90) fim();
  };
  relogio = setInterval(tick, VELOCIDADES[opcoes.velocidade] ?? VELOCIDADES.normal);
  $('pular').onclick = () => { while (m < 90) tick(); };
}

// 🪙 só com 1 pessoa + 2 ou mais bots. Devolve o texto da tela; o pagamento vai em segundo plano.
function premioLocal(tab) {
  if (!valeMoedasLocal(S.times)) return '';
  const h = S.times.findIndex(t => !t.bot), lugar = tab.indexOf(S.tabela[h]) + 1;
  const n = premioDaColocacao(lugar, S.tabela[h].p);
  if (!CONTA.user) return n ? `Com conta, esse ${lugar}º lugar valia 🪙 ${n}. Entre pelo menu.` : '';
  if (!n || S.premiado) return '';
  S.premiado = true;   // a tela final pode redesenhar: paga uma vez só
  pagarPremio({ moedasLocal: n }, 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), `+ 🪙 ${n} pelo ${lugar}º lugar!`);
  return `+ 🪙 ${n} pelo ${lugar}º lugar…`;
}

function telaFinal() {
  const tab = [...S.tabela].sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp);
  const { a, b, r } = S.ultimo;
  const campeao = S.jogos.length === 1 ? nomeTime(S.times[[a, b][r.vencedor]]) : tab[0].nome; // ponytail: empate total na liga fica com o primeiro da ordenação
  $app.innerHTML = `
  <section class="tela">
    <div class="campeao"><div class="trofeu" aria-hidden="true">🏆</div><p class="dica">Campeão da resenha</p><h2 class="grande">${campeao}</h2></div>
    ${S.jogos.length > 1 ? `<div class="tabela"><table>
      <tr><th>Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th></tr>
      ${tab.map(t => `<tr><td>${t.nome}</td><td><b>${t.p}</b></td><td>${t.j}</td><td>${t.v}</td><td>${t.e}</td><td>${t.d}</td><td>${t.gp - t.gc}</td></tr>`).join('')}
    </table></div>` : ''}
    ${artilheirosHtml(S.artilheiros)}
    <p class="premio" id="premio">${premioLocal(tab)}</p>
    <div class="acoes">
      <button class="btn" onclick="iniciar(S.participantes)">Revanche</button>
      <button class="btn sec" onclick="telaMenu()">Menu</button>
    </div>
  </section>`;
}

telaMenu();
iniciarConta();

// offline (PWA): só funciona servido por http(s), não abrindo o arquivo direto
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
