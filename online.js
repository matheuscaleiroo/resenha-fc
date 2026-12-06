// Modo online (Firebase Realtime Database). v1.3: sincronizado — todo mundo passa pelas mesmas
// fases ao mesmo tempo (lobby → draft rodada a rodada com roleta ao vivo → revelação → tática →
// jogos um de cada vez), o anfitrião controla o ritmo (avança rodada/jogo), e só ele decide às
// cegas e velocidade na criação da sala. Ver DECISOES.md #20 e #23 pra decisões de arquitetura.

// ---------- pedaços que não dependem do Firebase (testáveis no Node) ----------
// Modos de jogo. porClube = quantos jogadores cada um escolhe de cada clube sorteado: o G12 tem 12
// clubes × 1, o Big Six tem 6 clubes × 2 — nos dois, 12 escolhas (11 titulares + reserva).
// vazio = quanto vale uma posição sem ninguém (repetido sem reserva). No G12 é 50, ~25 abaixo da média
// dos jogadores; no Big Six a média é ~9 mais alta, e com 50 fixo o buraco doía bem mais lá (mais gols
// e times mais desiguais nas simulações de tools/balanceamento.js). Então fica à mesma distância da média.
// v1.8: o vazio sai dos clubes que vão pra roleta (padrão ou personalizado), sempre à mesma distância da média do G12.
const mediaOvr = cs => { const o = cs.flatMap(c => c.jogadores.map(j => j.ovr)); return o.reduce((a, b) => a + b, 0) / o.length; };
const CLUBE = Object.fromEntries([...CLUBES, ...CLUBES_BIG6, ...CLUBES_BR, ...CLUBES_EU].map(c => [c.id, c]));
const vazioDe = ids => Math.round(50 + mediaOvr(ids.map(id => CLUBE[id])) - mediaOvr(CLUBES));
const REBAIXADOS_2026 = ['BOT', 'INT', 'REM', 'CHA'];
const SERIE_A_2027 = [...CLUBES, ...CLUBES_BR].filter(c => !REBAIXADOS_2026.includes(c.id));
// personalizavel = dá pra montar a própria lista de clubes (v1.8); faixa = quantos clubes o personalizado aceita
// (sem faixa, o mesmo número do padrão). O padrão usa sempre todos os clubes do modo.
const MODOS = {
  g12: { nome: 'G12', clubes: CLUBES, porClube: 1, bandeira: 'br', personalizavel: true,
    resumo: 'A roleta sorteia um dos 12 grandes do Brasil e cada um escolhe 1 jogador às escondidas. Repetiu? Ninguém leva.' },
  big6: { nome: 'Big Six', clubes: CLUBES_BIG6, porClube: 2, bandeira: 'eng',
    resumo: 'A roleta sorteia um dos 6 grandes da Inglaterra e cada um escolhe 2 jogadores às escondidas. Repetiu? Ninguém leva.' },
  brasileirao: { nome: 'Brasileirão', clubes: SERIE_A_2027, porClube: 1, bandeira: 'br', personalizavel: true, faixa: [12, 20],
    resumo: 'Os 20 clubes da Série A 2027, 1 jogador de cada: 11 titulares e 9 reservas. No personalizado você escolhe de 12 a 20 clubes (o que passa de 11 vira reserva). Cada vaga do banco tem posição, de acordo com a formação.' },
  // v1.10: livre = só tem a lista escolhida (sem padrão); clubes = todos do jogo, de onde sai o sorteio.
  superliga: { nome: 'Superliga', clubes: Object.values(CLUBE), porClube: 1, bandeira: 'eu', personalizavel: true, livre: true, faixa: [12, 20],
    resumo: 'Você monta a liga: de 12 a 20 clubes do Brasil e da Europa, 1 jogador de cada (o que passa de 11 vira reserva).' },
};
Object.values(MODOS).forEach(m => { m.vazio = vazioDe(m.clubes.map(c => c.id)); });
const modoDe = id => MODOS[id] || MODOS.g12;   // sala criada antes da 1.5 não tem modo: era G12
// Seletor do modo personalizado: todos os clubes do jogo, por país (v1.10).
const DICA_EUROPA = 'Overall na régua da Premier, mais alto que o dos brasileiros.';
const GRUPOS_CLUBES = [
  { nome: 'Brasil · Série A 2027', ids: SERIE_A_2027.map(c => c.id) },
  { nome: 'Brasil · rebaixados em 2026', ids: REBAIXADOS_2026 },
  ...[...new Set(CLUBES_EU.map(c => c.pais))].map(pais => ({ nome: pais, dica: DICA_EUROPA,
    ids: [...(pais === 'Inglaterra' ? CLUBES_BIG6 : []), ...CLUBES_EU.filter(c => c.pais === pais)].map(c => c.id) })),
];
// Reservas = escolhas além dos 11 titulares (G12 e Big Six: 1; Brasileirão: 4 ou 9).
const reservasDe = (clubesOrdem, modo) => clubesOrdem.length * modoDe(modo).porClube - RES;

// Escolha número k (0, 1...) do clube da rodada r fica guardada no índice r × porClube + k.
const indicePick = (r, k, porClube) => r * porClube + k;
const picksDaRodada = (p, r, porClube) =>
  Array.from({ length: porClube }, (_, k) => p.picks?.[indicePick(r, k, porClube)]).filter(x => x != null);

// As porClube escolhas de um bot num clube (a segunda nunca repete a primeira), já escaladas em t.
function picksDoBotNoClube(t, clube, futuros, nivel, porClube, jaEscolhidos = [], rng = Math.random) {
  const feitos = [];
  for (let k = 0; k < porClube; k++) {
    const restante = { ...clube, jogadores: clube.jogadores.filter(j => !feitos.some(f => f.j.id === j.id)) };
    const { j, i } = escolhaDoBot(t, restante, futuros, nivel, jaEscolhidos, rng, porClube);
    t.escalacao[i] = j;
    feitos.push({ j, i });
  }
  return feitos;
}
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const lerPref = k => { try { return localStorage.getItem(k); } catch { return null; } };
const salvarPref = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

function meuId() {
  let id = lerPref('participanteId');
  if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); salvarPref('participanteId', id); }
  return id;
}

// Sem 0/O/1/I pra não confundir quando alguém dita o código em voz alta pro grupo.
const ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const gerarCodigo = () => Array.from({ length: 4 }, () => ALFABETO_CODIGO[Math.floor(Math.random() * ALFABETO_CODIGO.length)]).join('');

const jogadorPorId = id => CLUBE[id.split(':')[0]].jogadores.find(j => j.id === id);

// Reconstrói um time a partir do que veio da sala: cada "pick" é {jogador, slot}, uma
// entrada por rodada de draft. data.js é igual no aparelho de todo mundo, então o id basta —
// mandar o objeto do jogador inteiro pela rede seria redundante.
// clubesOrdem (v1.8) dá o tamanho do banco e o vazio; sem ele (testes), 1 reserva e o vazio do modo.
function timeDaSala(p, formacao, modo, clubesOrdem) {
  const t = novoTime(p.nome, formacao, clubesOrdem ? reservasDe(clubesOrdem, modo) : 1);
  t.vazio = clubesOrdem ? vazioDe(clubesOrdem) : modoDe(modo).vazio;
  Object.values(p.picks || {}).forEach(pick => { t.escalacao[pick.slot] = jogadorPorId(pick.jogador); });
  t.tatica = p.tatica || 'neutro';
  t.bot = p.bot || null;
  t.visual = p.visual || null;   // v1.7: cosméticos da loja (ids de ITEM)
  t.reforco = !!p.reforco;       // v1.7: vantagem ativada na sala de espera (+1 em simular)
  return t;
}

// Bot online: draft tudo de uma vez, sem ver ninguém (não tem "ver a rodada dos outros" pra um
// bot — ele não está numa sala de espera). A sabotagem do Impossível não tem o que sabotar aqui;
// o bônus explícito na partida continua valendo do mesmo jeito. Devolve o time (pra uso local) e
// o mapa de picks por rodada, no formato que a sala guarda.
function draftarBotOnline(p, clubesOrdem, formacao, porClube = 1) {
  const t = novoTime(p.nome, formacao, clubesOrdem.length * porClube - RES);
  const picks = {};
  clubesOrdem.forEach((clubeId, r) => {
    const futuros = clubesOrdem.slice(r + 1).map(id => CLUBE[id]);
    picksDoBotNoClube(t, CLUBE[clubeId], futuros, p.bot, porClube)
      .forEach(({ j, i }, k) => { picks[indicePick(r, k, porClube)] = { jogador: j.id, slot: i }; });
  });
  return { t, picks };
}

// Uma rodada só avança quando TODO MUNDO (bots inclusive, mas eles já nascem com os picks prontos)
// fez todas as escolhas daquele clube. Pura — só olha o estado da sala.
const fezRodada = (sala, p, rodada) => picksDaRodada(p, rodada, modoDe(sala.modo).porClube).length === modoDe(sala.modo).porClube;
const rodadaCompleta = (sala, rodada) => Object.values(sala.participantes).every(p => fezRodada(sala, p, rodada));

// Tática: só os humanos precisam confirmar (bot não escolhe sozinho até aqui — ver taticaDoBot,
// calculado na hora de montar os jogos, sem precisar gravar nada na sala).
const taticaCompleta = sala => Object.values(sala.participantes).every(p => p.bot || p.taticaPronto);

// ---------- moedas (v1.6) ----------
// Duas moedas porque no futuro valem coisas diferentes: 🪙 moedas (local, contra bots) e 💎 diamantes
// (online). Campeonato com 3+ participantes; no local só vale 1 pessoa (a da conta) + 2 ou mais bots.
// Prêmio pela colocação; o 6º só ganha se fez pelo menos 1 ponto.
const PREMIO = [10, 5, 4, 3, 2, 1];
const premioDaColocacao = (lugar, pontos) => (lugar === 6 && pontos < 1 ? 0 : PREMIO[lugar - 1] ?? 0);
const valeMoedasLocal = times => times.length >= 3 && times.filter(t => !t.bot).length === 1;
const valeMoedasOnline = sala => Object.keys(sala.participantes || {}).length >= 3;

// ---------- loja (v1.7) ----------
// Duas vitrines que não se misturam: 'local' se paga com 🪙 e 'online' com 💎.
// tipo 'consumivel' = gasta ao usar (guarda a quantidade); os outros são permanentes e se equipam, um por tipo.
// O que vai pra sala e pro ranking é só o id do item: quem lê procura aqui, então não dá pra injetar texto.
const CAMPO_MOEDA = { local: 'moedasLocal', online: 'moedasOnline' };
const ICONE_MOEDA = { local: '🪙', online: '💎' };
const LOJA = [
  { id: 'gramado_praia', loja: 'local', tipo: 'gramado', valor: 'praia', icone: '🏖️', nome: 'Gramado Praia', preco: 40, desc: 'Troca a grama do jogo por areia.' },
  { id: 'gramado_neve', loja: 'local', tipo: 'gramado', valor: 'neve', icone: '❄️', nome: 'Gramado Neve', preco: 60, desc: 'Campo gelado, pra jogo de inverno.' },
  { id: 'gramado_roxo', loja: 'local', tipo: 'gramado', valor: 'roxo', icone: '🌌', nome: 'Gramado Noite Roxa', preco: 80, desc: 'Campo roxo de final de campeonato.' },
  { id: 'olheiro', loja: 'local', tipo: 'consumivel', icone: '🔍', nome: 'Olheiro', preco: 8, desc: 'No modo local às cegas: mostra os overalls do clube da rodada.' },
  { id: 'roleta', loja: 'local', tipo: 'consumivel', icone: '🔄', nome: 'Roleta de novo', preco: 10, desc: 'No modo local: sorteia outro clube no lugar do que saiu (1 por rodada).' },
  { id: 'cor_ouro', loja: 'online', tipo: 'cor', valor: '#f5b301', icone: '🟡', nome: 'Nome dourado', preco: 30, desc: 'Seu nome grifado em dourado na sala, na tabela e no ranking.' },
  { id: 'cor_azul', loja: 'online', tipo: 'cor', valor: '#2f8fff', icone: '🔵', nome: 'Nome azul', preco: 30, desc: 'Seu nome grifado em azul.' },
  { id: 'cor_rosa', loja: 'online', tipo: 'cor', valor: '#ff4fa3', icone: '🩷', nome: 'Nome rosa', preco: 30, desc: 'Seu nome grifado em rosa.' },
  { id: 'cor_verde', loja: 'online', tipo: 'cor', valor: '#22c55e', icone: '🟢', nome: 'Nome verde', preco: 30, desc: 'Seu nome grifado em verde.' },
  { id: 'emb_estrela', loja: 'online', tipo: 'emblema', valor: '⭐', icone: '⭐', nome: 'Emblema Estrela', preco: 40, desc: 'Aparece antes do seu nome.' },
  { id: 'emb_fogo', loja: 'online', tipo: 'emblema', valor: '🔥', icone: '🔥', nome: 'Emblema Fogo', preco: 40, desc: 'Aparece antes do seu nome.' },
  { id: 'emb_coroa', loja: 'online', tipo: 'emblema', valor: '👑', icone: '👑', nome: 'Emblema Coroa', preco: 80, desc: 'Aparece antes do seu nome.' },
  { id: 'emb_bode', loja: 'online', tipo: 'emblema', valor: '🐐', icone: '🐐', nome: 'Emblema GOAT', preco: 120, desc: 'O maior de todos os tempos.' },
  { id: 'tit_professor', loja: 'online', tipo: 'titulo', valor: 'O Professor', icone: '🎓', nome: 'Título: O Professor', preco: 50, desc: 'Aparece ao lado do seu nome na sala e no ranking.' },
  { id: 'tit_zebra', loja: 'online', tipo: 'titulo', valor: 'Rei da Zebra', icone: '🦓', nome: 'Título: Rei da Zebra', preco: 50, desc: 'Aparece ao lado do seu nome na sala e no ranking.' },
  { id: 'tit_quente', loja: 'online', tipo: 'titulo', valor: 'Pé Quente', icone: '🦶', nome: 'Título: Pé Quente', preco: 50, desc: 'Aparece ao lado do seu nome na sala e no ranking.' },
  { id: 'olheiro_on', loja: 'online', tipo: 'consumivel', icone: '🔍', nome: 'Olheiro', preco: 12, desc: 'Numa sala às cegas: você vê os overalls na hora de escolher, o campeonato todo.' },
  { id: 'reforco', loja: 'online', tipo: 'consumivel', icone: '⚡', nome: 'Reforço', preco: 15, desc: '+1 de força pro seu time num campeonato online. Todo mundo vê que você usou.' },
];
const ITEM = Object.fromEntries(LOJA.map(i => [i.id, i]));
// Vantagens do online: ativadas na sala de espera, gravadas no participante (campo) pra valer igual em todo aparelho.
const VANTAGENS = { reforco: 'reforco', olheiro_on: 'olheiro' };

// Conta = só usuário e senha. Por baixo é o login por e-mail do Firebase Auth (a senha nunca passa pelo
// banco) com um e-mail de mentira; .invalid é um domínio reservado que nunca existe de verdade.
const USUARIO_OK = /^[A-Za-z0-9_]{3,16}$/;
const emailDoUsuario = u => `${u.toLowerCase()}@resenhafc.invalid`;
// Chave no Firebase não aceita . # $ [ ] / — id de jogador vira chave trocando esses por _.
const chaveJogador = id => id.replace(/[.#$[\]/]/g, '_');

if (typeof module !== 'undefined') module.exports = {
  MODOS, modoDe, CLUBE, GRUPOS_CLUBES, vazioDe, reservasDe, indicePick, picksDaRodada, picksDoBotNoClube, fezRodada,
  meuId, gerarCodigo, jogadorPorId, timeDaSala, draftarBotOnline, rodadaCompleta, taticaCompleta,
  lerPref, salvarPref, premioDaColocacao, valeMoedasLocal, valeMoedasOnline, USUARIO_OK, emailDoUsuario, chaveJogador,
  LOJA, ITEM, CAMPO_MOEDA, VANTAGENS,
};

// ---------- Firebase (só existe no navegador, com o SDK carregado) ----------
let dbOnline;
function conectarFirebase() {
  if (dbOnline) return dbOnline;
  if (typeof firebase === 'undefined') throw new Error('Não consegui carregar o Firebase (sem internet?).');
  firebase.initializeApp(FIREBASE_CONFIG);
  dbOnline = firebase.database();
  return dbOnline;
}

// visual = { cor, emblema, titulo } com ids de ITEM (ou null em cada um; o Firebase não aceita undefined)
// clubes = ids que vão pra roleta (padrão ou personalizado, já no tamanho certo); a ordem é sorteada aqui.
async function criarSalaOnline(nome, formacao, cego, velocidade, modo = 'g12', visual = null, clubes = modoDe(modo).clubes.map(c => c.id)) {
  const db = conectarFirebase();
  const codigo = gerarCodigo();
  const id = meuId();
  const clubesOrdem = embaralharCom(clubes, Math.random);
  await db.ref(`salas/${codigo}`).set({
    criada: Date.now(), modo, formacao, clubesOrdem, semente: novaSemente(), anfitriao: id,
    cego: !!cego, velocidade: velocidade || 'normal',
    estado: 'lobby', rodadaAtual: 0,
    participantes: { [id]: { nome, bot: null, picks: {}, tatica: null, taticaPronto: false, visual } },
  });
  return codigo;
}

async function entrarSalaOnline(codigo, nome, visual = null) {
  const db = conectarFirebase();
  const ref = db.ref(`salas/${codigo}`);
  const snap = await ref.once('value');
  if (!snap.exists()) throw new Error('Sala não encontrada. Confere o código com quem criou.');
  const sala = snap.val();
  if (sala.estado !== 'lobby') throw new Error('Essa sala já começou — pede pra quem criou abrir outra.');
  const id = meuId();
  if (!sala.participantes[id] && Object.keys(sala.participantes).length >= 6) throw new Error('Essa sala já tem 6 jogadores (o máximo).');
  if (!sala.participantes[id]) {
    await ref.child(`participantes/${id}`).set({ nome, bot: null, picks: {}, tatica: null, taticaPronto: false, visual });
  }
  return sala;
}

async function adicionarBotOnline(codigo, nivel) {
  const db = conectarFirebase();
  const id = 'bot' + Math.random().toString(36).slice(2, 8);
  const sala = (await db.ref(`salas/${codigo}`).once('value')).val();
  const { picks } = draftarBotOnline({ nome: `Bot ${NIVEIS[nivel]}`, bot: nivel }, sala.clubesOrdem, sala.formacao, modoDe(sala.modo).porClube);
  await db.ref(`salas/${codigo}/participantes/${id}`).set({
    nome: `Bot ${NIVEIS[nivel]}`, bot: nivel, picks, tatica: null, taticaPronto: false,
  });
  return id;
}
// Nome do bot (v1.8): só o anfitrião, na sala de espera. Vazio volta pro nome padrão do nível.
const renomearBotOnline = (codigo, id, nivel, nome) =>
  conectarFirebase().ref(`salas/${codigo}/participantes/${id}/nome`).set(nome.trim().slice(0, 16) || `Bot ${NIVEIS[nivel]}`);

function ouvirSala(codigo, cb) {
  const db = conectarFirebase();
  const ref = db.ref(`salas/${codigo}`);
  ref.on('value', snap => cb(snap.val()));
  return () => ref.off('value');
}

const iniciarDraftOnline = codigo => conectarFirebase().ref(`salas/${codigo}/estado`).set('draft');

// indice = indicePick(rodada, k, porClube): no Big Six cada rodada tem duas escolhas
function registrarPickOnline(codigo, indice, slot, jogadorId) {
  return conectarFirebase().ref(`salas/${codigo}/participantes/${meuId()}/picks/${indice}`)
    .set({ jogador: jogadorId, slot });
}

const avancarRodadaOnline = (codigo, rodada) => conectarFirebase().ref(`salas/${codigo}/rodadaAtual`).set(rodada);

const iniciarRevelacaoOnline = (codigo, revelOrdem) =>
  conectarFirebase().ref(`salas/${codigo}`).update({ estado: 'revelacao', revelOrdem, revelAtual: 0 });

const avancarRevelacaoOnline = (codigo, i) => conectarFirebase().ref(`salas/${codigo}/revelAtual`).set(i);

const iniciarTaticaOnline = codigo => conectarFirebase().ref(`salas/${codigo}/estado`).set('tatica');

// posicoes (v1.9): { slot: id do jogador }, a escalação montada na tática. Sem isso gravado (bots), vale a sugestão.
// Na 1.8 era reservas ({ vaga: slot }) e antes reservaEm (um número); montarTimesOnline ainda lê os dois.
const salvarTaticaOnline = (codigo, tatica, posicoes) =>
  conectarFirebase().ref(`salas/${codigo}/participantes/${meuId()}`).update({ tatica, posicoes, taticaPronto: true });

const iniciarJogosOnline = (codigo, jogosOrdem) =>
  conectarFirebase().ref(`salas/${codigo}`).update({ estado: 'jogos', jogosOrdem, jogoAtual: 0 });

const avancarJogoOnline = (codigo, i) => conectarFirebase().ref(`salas/${codigo}/jogoAtual`).set(i);

const finalizarOnline = codigo => conectarFirebase().ref(`salas/${codigo}/estado`).set('fim');

// ---------- conta, moedas e ranking (v1.6) ----------
// usuarios/{uid}: perfil público (nome, moedas, vitórias...). Só o dono escreve, e as regras do banco
// (database.rules.json) só deixam os números subirem um tanto por vez. ponytail: sem servidor, quem
// mexer no código consegue se dar prêmio repetido; à prova de trapaça = Cloud Functions (plano Blaze).
const PERFIL_NOVO = { moedasLocal: 0, moedasOnline: 0, vitorias: 0, titulos: 0, jogos: 0 };
const ERROS_CONTA = {
  'auth/email-already-in-use': 'Esse usuário já existe. Escolha outro ou entre com a senha.',
  'auth/invalid-credential': 'Usuário ou senha errados.', 'auth/wrong-password': 'Usuário ou senha errados.',
  'auth/user-not-found': 'Usuário ou senha errados.', 'auth/invalid-login-credentials': 'Usuário ou senha errados.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Espera um pouco e tenta de novo.',
  'auth/network-request-failed': 'Sem internet agora.',
  'auth/operation-not-allowed': 'O cadastro ainda não foi ativado no Firebase (ver DECISOES.md).',
  'auth/configuration-not-found': 'O cadastro ainda não foi ativado no Firebase (ver DECISOES.md).',
};
const erroConta = e => new Error(ERROS_CONTA[e.code] || e.message);

async function criarConta(usuario, senha) {
  if (!USUARIO_OK.test(usuario)) throw new Error('Usuário: de 3 a 16 letras, números ou _ (sem espaço nem acento).');
  conectarFirebase();
  let cred;
  try { cred = await firebase.auth().createUserWithEmailAndPassword(emailDoUsuario(usuario), senha); } catch (e) { throw erroConta(e); }
  await dbOnline.ref(`usuarios/${cred.user.uid}`).set({ nome: usuario, ...PERFIL_NOVO });
}
async function entrarConta(usuario, senha) {
  conectarFirebase();
  try { await firebase.auth().signInWithEmailAndPassword(emailDoUsuario(usuario), senha); } catch (e) { throw erroConta(e); }
}
const sairConta = () => firebase.auth().signOut();

// cb(usuario do Auth ou null, perfil ou null) toda vez que muda o login ou o perfil
function ouvirConta(cb) {
  conectarFirebase();
  let desligarPerfil = () => {};
  firebase.auth().onAuthStateChanged(u => {
    desligarPerfil();
    if (!u) return cb(null, null);
    const ref = dbOnline.ref(`usuarios/${u.uid}`);
    // conta sem perfil (criada antes das regras do banco, ou a gravação falhou): cria agora, senão a
    // pessoa entrava e ficava presa na tela de login esperando um perfil que nunca chega
    const f = ref.on('value', s => (s.exists() ? cb(u, s.val())
      : ref.set({ nome: u.email.split('@')[0], ...PERFIL_NOVO }).catch(e => cb(u, null, e))));
    desligarPerfil = () => ref.off('value', f);
  });
}

// Soma no perfil num update só. salaId marca o prêmio como recebido (as regras recusam marcar duas vezes),
// então recarregar a tela final não paga de novo.
function premiarConta(uid, ganhos, salaId) {
  const inc = firebase.database.ServerValue.increment;
  const upd = Object.fromEntries(Object.entries(ganhos).filter(([, v]) => v > 0).map(([k, v]) => [k, inc(v)]));
  if (salaId) upd[`premiadas/${salaId}`] = true;
  return dbOnline.ref(`usuarios/${uid}`).update(upd);
}

// v1.7: gastar. Tudo com increment, e as regras do banco recusam saldo ou quantidade abaixo de zero.
// ponytail: sem servidor, as regras não conferem se o item foi pago (mesmo risco aceito da decisão 43).
const incr = n => firebase.database.ServerValue.increment(n);
const moverMoedas = (uid, campo, delta) => dbOnline.ref(`usuarios/${uid}/${campo}`).set(incr(delta));   // aposta: delta < 0 perde
const comprarItem = (uid, item) => dbOnline.ref(`usuarios/${uid}`).update({ [CAMPO_MOEDA[item.loja]]: incr(-item.preco), [`itens/${item.id}`]: incr(1) });
const gastarItem = (uid, id) => dbOnline.ref(`usuarios/${uid}/itens/${id}`).set(incr(-1));
const equiparItem = (uid, tipo, id) => dbOnline.ref(`usuarios/${uid}/equipado/${tipo}`).set(id);   // id null = tirar
const marcarVantagemOnline = (codigo, campo) => conectarFirebase().ref(`salas/${codigo}/participantes/${meuId()}/${campo}`).set(true);

// Estatística dos jogadores de futebol (só online): escolhas (das pessoas, não dos bots) e gols.
// A 1ª pessoa logada a chegar na tela final "pega" a sala numa transação e grava; ninguém conta duas vezes.
async function contabilizarSalaOnline(codigo, escolhas, gols) {
  const { committed } = await dbOnline.ref(`salas/${codigo}/contabilizada`).transaction(v => (v ? undefined : true));
  if (!committed) return;
  const inc = firebase.database.ServerValue.increment, upd = {};
  Object.entries(escolhas).forEach(([id, n]) => { upd[`${chaveJogador(id)}/escolhas`] = inc(n); });
  Object.entries(gols).forEach(([id, n]) => { upd[`${chaveJogador(id)}/gols`] = inc(n); });
  if (Object.keys(upd).length) await dbOnline.ref('estatisticas').update(upd);
}

// Top 20 de um nó ordenado por um campo, do maior pro menor: [{ chave, ...valores }]
async function topRanking(no, campo) {
  conectarFirebase();
  const snap = await dbOnline.ref(no).orderByChild(campo).limitToLast(20).once('value');
  const lista = [];
  snap.forEach(s => { lista.push({ chave: s.key, ...s.val() }); });
  return lista.reverse().filter(x => x[campo] > 0);
}
