// node test.js
const assert = require('assert');
const fs = require('fs');
const L = require('./logic.js');

const j = (id, pos, ovr) => ({ id, nome: id, pos, ovr, clube: 'X' });
const time = (nome, prefixo, ovr, formacao = '4-3-3') => {
  const t = L.novoTime(nome, formacao);
  t.escalacao = t.slots.map((s, i) => j(prefixo + i, s === 'RES' ? 'ATA' : s, ovr));
  return t;
};

// toda formação tem 11 titulares (1 goleiro) + reserva no índice 11
for (const [nome, linhas] of Object.entries(L.FORMACOES)) {
  assert.equal(linhas.flat().length, 11, nome);
  assert.equal(linhas.flat().filter(p => p === 'GOL').length, 1, nome);
  assert.equal(L.novoTime('x', nome).slots[L.RES], 'RES', nome);
}

// repetido sai dos dois times; a reserva NÃO entra sozinha (fica no banco até moverReserva)
const A = time('A', 'a', 75), B = time('B', 'b', 75);
const meiA = A.slots.indexOf('MEI'), meiB = B.slots.lastIndexOf('MEI');
const craque = j('craque', 'MEI', 90);
A.escalacao[meiA] = craque; B.escalacao[meiB] = craque;
const rep = L.resolverDuplicados([A, B]);
assert.deepStrictEqual(rep.map(r => r.times), [['A', 'B']]);
assert.equal(A.escalacao[meiA], null);
assert.equal(A.escalacao[L.RES].id, 'a11');
// sugestão: o único buraco; entrando lá, a reserva (ATA) joga de MEI com a penalidade da matriz
assert.equal(L.reservaPadrao(A), meiA);
L.moverReserva(A, L.reservaPadrao(A));
assert.equal(A.escalacao[meiA].id, 'a11');
assert.equal(A.escalacao[L.RES], null);
assert.equal(L.ovrEfetivo(A, meiA), 75 - L.penalidade('ATA', 'MEI'));
assert.equal(L.jogadorReserva(A).id, 'a11');

// moverReserva: pode trocar de ideia (desfaz a troca anterior) e pode entrar no lugar de um titular,
// que vai pro banco. Banco (RES) devolve tudo como estava.
const C = time('C', 'c', 75);
C.escalacao[L.RES] = j('cres', 'LAT', 80);
const original = C.escalacao.map(x => x.id);
assert.equal(L.reservaPadrao(C), L.RES, 'sem buraco, sugestão é ficar no banco');
const zagC = C.slots.indexOf('ZAG'), golC = C.slots.indexOf('GOL');
L.moverReserva(C, zagC);
assert.equal(C.escalacao[zagC].id, 'cres');
assert.equal(C.escalacao[L.RES].id, original[zagC], 'titular trocado devia ir pro banco');
assert.equal(L.ovrEfetivo(C, zagC), 80 - L.penalidade('LAT', 'ZAG'));
L.moverReserva(C, golC);
assert.equal(C.escalacao[zagC].id, original[zagC], 'trocar de ideia devia devolver o zagueiro');
assert.equal(C.escalacao[golC].id, 'cres');
assert(L.ovrEfetivo(C, golC) < L.ovrEfetivo(C, zagC) - 15, 'lateral no gol devia doer muito mais que na zaga');
L.moverReserva(C, L.RES);
assert.deepStrictEqual(C.escalacao.map(x => x.id), original, 'voltar pro banco devia desfazer tudo');

// sugestão com dois buracos: vai pro que dói menos pra posição dela (MEI: LAT dói menos que ZAG)
const E = time('E', 'e', 75);
E.escalacao[L.RES] = j('eres', 'MEI', 75);
const zagE = E.slots.indexOf('ZAG'), latE = E.slots.indexOf('LAT');
E.escalacao[zagE] = null; E.escalacao[latE] = null;
assert(L.penalidade('MEI', 'LAT') < L.penalidade('MEI', 'ZAG'));
assert.equal(L.reservaPadrao(E), latE);

// reserva repetida (null no banco): moverReserva não mexe em nada
const F = time('F', 'f', 75);
F.escalacao[L.RES] = null;
L.moverReserva(F, 0);
assert.equal(F.reservas[L.RES], L.RES);
assert.equal(F.escalacao[0].id, 'f0');

// tática: ofensivo tira de defesa e põe em ataque (saldo zero), defensivo o contrário, neutro não altera
for (const [nome, sinal] of [['ofensivo', 1], ['defensivo', -1], ['neutro', 0]]) {
  const t = L.TATICAS[nome];
  assert.equal(t.ataque, -t.defesa, `${nome}: tática devia ter saldo zero`);
  assert.equal(Math.sign(t.ataque), sinal, nome);
}

// slots livres: reserva aceita qualquer posição
assert.deepStrictEqual(L.slotsLivres(L.novoTime('x', '4-3-3'), 'GOL'), [10, 11]);
assert.equal(L.slotsLivres(L.novoTime('x', '3-5-2'), 'ZAG').length, 4);

// time forte ganha a maioria; mata-mata sempre tem vencedor
const forte = time('F', 'f', 88, '3-4-3'), fraco = time('W', 'w', 65, '5-3-2');
let vitorias = 0;
for (let k = 0; k < 2000; k++) {
  const r = L.simular(forte, fraco, true);
  assert.notEqual(r.vencedor, null);
  assert.equal(r.eventos.length, r.gols[0] + r.gols[1]);
  if (r.vencedor === 0) vitorias++;
}
assert(vitorias > 1500, `forte venceu só ${vitorias}/2000`);
// bots com os elencos reais: preenchem os 12 slots; impossível só repete de propósito (titular, sabotagem); nível alto monta time melhor
eval(require('fs').readFileSync(__dirname + '/data.js', 'utf8').replace('const CLUBES', 'globalThis.CLUBES'));
eval(fs.readFileSync(__dirname + '/data-big6.js', 'utf8').replace('const CLUBES_BIG6', 'globalThis.CLUBES_BIG6'));
eval(fs.readFileSync(__dirname + '/data-brasil.js', 'utf8').replace('const CLUBES_BR', 'globalThis.CLUBES_BR'));
eval(fs.readFileSync(__dirname + '/data-europa.js', 'utf8').replace('const CLUBES_EU', 'globalThis.CLUBES_EU'));

// online.js é script clássico (sem require/import): expõe as funções puras como globais, que é o
// que ele espera encontrar (CLUBES, novoTime, RES etc. já são globais pelas linhas acima/por L).
global.RES = L.RES; global.NIVEIS = L.NIVEIS; global.novoTime = L.novoTime;
global.embaralharCom = L.embaralharCom; global.escolhaDoBot = L.escolhaDoBot;
global.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
const O = require('./online.js');

// gerarCodigo: 4 caracteres, sempre do alfabeto sem 0/O/1/I (pra não confundir ditando em voz alta)
for (let k = 0; k < 50; k++) assert.match(O.gerarCodigo(), /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/);

// meuId: gera uma vez e lembra (mesmo "aparelho" continua sendo reconhecido depois de recarregar)
const id1 = O.meuId(), id2 = O.meuId();
assert.equal(id1, id2, 'meuId devia ser estável entre chamadas (mesmo "aparelho")');

// draftarBotOnline/jogadorPorId/timeDaSala: ida e volta sem perder informação (picks reconstroem
// o mesmo time a partir só dos ids — precisa de ids reais "CLUBE:Nome" do data.js, por isso usa
// um time draftado de verdade, não o `time()` sintético)
const clubesOnline = [...CLUBES].map(c => c.id);
const { t: timeOriginal, picks } = O.draftarBotOnline({ nome: 'Sala', bot: 'dificil' }, clubesOnline, '4-3-3');
assert.equal(Object.keys(picks).length, clubesOnline.length, 'uma pick por rodada/clube');
const reconstruido = O.timeDaSala({ nome: 'Sala', picks, tatica: 'ofensivo' }, '4-3-3');
assert.deepStrictEqual(reconstruido.escalacao.map(j => j?.id), timeOriginal.escalacao.map(j => j?.id));
assert.equal(reconstruido.tatica, 'ofensivo');

// draftarBotOnline: preenche os 12 slots sem ver ninguém (sem sabotagem possível, já que jaEscolhidos é sempre [])
const ordemOnline = [...CLUBES].sort(() => Math.random() - 0.5).map(c => c.id);
const { t: botOnline, picks: picksBotOnline } = O.draftarBotOnline({ nome: 'Bot', bot: 'impossivel' }, ordemOnline, '3-5-2');
assert(botOnline.escalacao.every(Boolean), 'bot online devia preencher os 12 slots');

// rodadaCompleta: só fecha quando TODOS os participantes (bots inclusive) picaram aquela rodada
const salaFake = { participantes: { h: { picks: { 0: { jogador: 'x', slot: 0 } } }, b: { bot: 'facil', picks: picksBotOnline } } };
assert.equal(O.rodadaCompleta(salaFake, 0), true, 'rodada 0: os dois picaram');
assert.equal(O.rodadaCompleta(salaFake, 1), false, 'rodada 1: só o bot picou, humano ainda não');

// taticaCompleta: bot não precisa confirmar nada, só os humanos
const salaTatica = { participantes: { h: { bot: null, taticaPronto: false }, b: { bot: 'facil' } } };
assert.equal(O.taticaCompleta(salaTatica), false, 'humano ainda não confirmou');
salaTatica.participantes.h.taticaPronto = true;
assert.equal(O.taticaCompleta(salaTatica), true, 'bot não bloqueia, só faltava o humano');
const mediaOvr = {};
let sabotagens = 0;
for (const nivel of Object.keys(L.NIVEIS)) {
  let soma = 0;
  for (let k = 0; k < 200; k++) {
    const humano = L.novoTime('H', '3-5-2'), bot = L.novoTime('B', '3-5-2');
    const ordem = [...CLUBES].sort(() => Math.random() - 0.5);
    ordem.forEach((c, r) => {
      const h = L.escolhaDoBot(humano, c, ordem.slice(r + 1), 'dificil');   // "humano" esperto escolhe antes
      humano.escalacao[h.i] = h.j;
      const b = L.escolhaDoBot(bot, c, ordem.slice(r + 1), nivel, [h.j.id]);
      bot.escalacao[b.i] = b.j;
      if (nivel === 'impossivel' && b.j.id === h.j.id) { assert.notEqual(b.i, L.RES); sabotagens++; }
    });
    assert(bot.escalacao.every(Boolean), `${nivel}: slot vazio`);
    assert(bot.escalacao.every((j, i) => i === L.RES || j.pos === bot.slots[i]), `${nivel}: fora de posição`);
    soma += L.forca(bot).geral;
  }
  mediaOvr[nivel] = soma / 200;
}
assert(mediaOvr.facil < mediaOvr.medio, JSON.stringify(mediaOvr));
assert(sabotagens > 0, 'impossível nunca sabotou');

// RNG com semente: mesma semente = mesma partida em qualquer aparelho (necessário pro modo online)
const semente = L.novaSemente();
const r1 = L.simular(forte, fraco, false, L.rngDe(semente));
const r2 = L.simular(forte, fraco, false, L.rngDe(semente));
assert.deepStrictEqual(r1.gols, r2.gols, 'mesma semente devia dar o mesmo placar');
assert.deepStrictEqual(r1.eventos.map(e => e.min), r2.eventos.map(e => e.min), 'mesma semente devia dar os mesmos minutos de gol');
assert.notEqual(L.rngDe(1)(), L.rngDe(2)(), 'sementes diferentes deviam gerar sequências diferentes');

// tática do bot: só joga ofensivo quando está bem melhor, defensivo quando está bem pior, senão neutro
const base = time('T', 't', 75), melhor = time('M', 'm', 85), pior = time('P', 'p', 65), igual = time('I', 'i', 75);
assert.equal(L.taticaDoBot(base, [base, igual]), 'neutro');
assert.equal(L.taticaDoBot(melhor, [melhor, base]), 'ofensivo');
assert.equal(L.taticaDoBot(pior, [pior, base]), 'defensivo');

// elencos (G12 e Big Six): posições válidas, overall dentro da régua, ids únicos no jogo todo, e
// gente suficiente em cada posição pra qualquer formação (o Big Six tira 2 por clube; nenhuma formação usa
// mais de 2 LAT, e o Milan de 3 zagueiros só tem 2)
const todosClubes = [...CLUBES, ...CLUBES_BIG6, ...CLUBES_BR, ...CLUBES_EU];
assert.equal(new Set(todosClubes.map(c => c.id)).size, todosClubes.length, 'sigla de clube repetida entre os modos');
const todosIds = todosClubes.flatMap(c => c.jogadores.map(j => j.id));
assert.equal(new Set(todosIds).size, todosIds.length, 'jogador repetido (mesmo id) em algum elenco');
assert.equal(CLUBES.length, 12, 'G12 devia ter 12 clubes');
assert.equal(CLUBES_BR.length, 12, 'data-brasil.js: 10 da Série A 2027 + Remo e Chapecoense');
assert.deepStrictEqual(CLUBES_BIG6.map(c => c.id).sort(), ['ARS', 'CHE', 'LIV', 'MCI', 'MUN', 'TOT'], 'Big Six: clubes errados');
for (const c of todosClubes) {
  for (const j of c.jogadores) {
    assert(L.POSICOES.includes(j.pos), `${c.id}: ${j.nome} com posição inválida ${j.pos}`);
    assert(Number.isInteger(j.ovr) && j.ovr >= 55 && j.ovr <= 93, `${c.id}: ${j.nome} com overall fora da régua (${j.ovr})`);
    assert(j.nome && !/[<>&]/.test(j.nome), `${c.id}: nome estranho "${j.nome}"`);
    assert(require('fs').existsSync(__dirname + '/' + c.escudo), `${c.id}: escudo não existe`);
  }
  const n = pos => c.jogadores.filter(j => j.pos === pos).length;
  assert(n('GOL') >= 2 && n('LAT') >= 2 && n('ZAG') >= 3 && n('MEI') >= 4 && n('ATA') >= 4, `${c.id}: elenco curto numa posição`);
}

// Big Six (online.js): 6 clubes × 2 escolhas = 12 slots; bot nunca pega o mesmo jogador duas vezes no
// clube; índices das escolhas r × 2 + k; rodada só fecha com as 2 escolhas de todo mundo
assert.equal(O.MODOS.big6.porClube * O.MODOS.big6.clubes.length, 12);
assert.equal(O.MODOS.g12.porClube * O.MODOS.g12.clubes.length, 12);
assert.equal(O.modoDe(undefined), O.MODOS.g12, 'sala antiga sem modo devia ser G12');
for (const nivel of Object.keys(L.NIVEIS)) {
  for (const formacao of Object.keys(L.FORMACOES)) {
    const ordem6 = CLUBES_BIG6.map(c => c.id).sort(() => Math.random() - 0.5);
    const { t, picks: p6 } = O.draftarBotOnline({ nome: 'B', bot: nivel }, ordem6, formacao, 2);
    assert(t.escalacao.every(Boolean), `Big Six ${nivel} ${formacao}: slot vazio`);
    assert.equal(Object.keys(p6).length, 12);
    ordem6.forEach((id, r) => {
      const dois = O.picksDaRodada({ picks: p6 }, r, 2);
      assert.equal(dois.length, 2);
      assert.notEqual(dois[0].jogador, dois[1].jogador, 'bot pegou o mesmo jogador duas vezes');
      assert(dois.every(x => x.jogador.startsWith(id + ':')), 'escolha caiu no clube errado');
    });
    const volta = O.timeDaSala({ nome: 'B', picks: p6 }, formacao);
    assert.deepStrictEqual(volta.escalacao.map(j => j.id), t.escalacao.map(j => j.id), 'timeDaSala não reconstruiu o time do Big Six');
  }
}
const sala6 = { modo: 'big6', participantes: { h: { picks: { 0: { jogador: 'x', slot: 0 } } }, b: { picks: { 0: {}, 1: {} } } } };
assert.equal(O.rodadaCompleta(sala6, 0), false, 'Big Six: humano só fez 1 de 2');
sala6.participantes.h.picks[1] = { jogador: 'y', slot: 1 };
assert.equal(O.rodadaCompleta(sala6, 0), true, 'Big Six: os dois fizeram as 2');

// v1.6: onde a reserva pode jogar. Time completo (4-3-3, reserva ATA): banco ou no lugar de um ATA titular.
const TC = time("C", "c", 75);
const atas = TC.slots.map((s, i) => (s === "ATA" ? i : -1)).filter(i => i >= 0);
assert.deepStrictEqual(L.opcoesReserva(TC), [L.RES, ...atas], 'time completo: só a mesma posição');
// abriu buraco no ZAG: só o buraco (nem o ATA titular pode sair), e continua assim depois de entrar lá
const zag = TC.slots.indexOf('ZAG');
TC.escalacao[zag] = null;
assert.deepStrictEqual(L.opcoesReserva(TC), [L.RES, zag], 'com buraco: só o buraco');
L.moverReserva(TC, zag);
assert.equal(TC.escalacao[zag].id, 'c11');
assert.deepStrictEqual(L.opcoesReserva(TC), [L.RES, zag], 'depois de entrar, mesmas opções');
assert.equal(L.reservaPadrao(L.novoTime('vazio', '4-3-3')), L.RES);
assert.deepStrictEqual(L.opcoesReserva(L.novoTime('vazio', '4-3-3')), [L.RES], 'sem reserva: só banco');
// a sugestão (e os bots) sempre cai numa opção permitida
for (let k = 0; k < 200; k++) {
  const t = time('R', 'r', 75, Object.keys(L.FORMACOES)[k % 6]);
  t.escalacao[L.RES] = j('res', L.POSICOES[k % 5], 80);
  t.slots.forEach((_, i) => { if (i !== L.RES && Math.random() < 0.15) t.escalacao[i] = null; });
  assert.ok(L.opcoesReserva(t).includes(L.reservaPadrao(t)), 'reservaPadrao fora das opções');
}

// ---------- v1.8: banco por posição, Brasileirão, clubes personalizados ----------
// banco: 1 reserva = coringa; 4 e 9 = 1 GOL + linha na proporção da formação, sempre dentro da formação
assert.deepStrictEqual(L.banco('4-3-3', 1), ['RES']);
assert.deepStrictEqual(L.banco('4-3-3', 4), ['GOL', 'ZAG', 'MEI', 'ATA']);
assert.deepStrictEqual(L.banco('4-3-3', 9), ['GOL', 'LAT', 'LAT', 'ZAG', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA']);
for (const f of Object.keys(L.FORMACOES)) for (let n = 2; n <= 9; n++) {
  const b = L.banco(f, n), campo = L.FORMACOES[f].flat();
  assert.equal(b.length, n, `${f} ${n}`);
  assert.equal(b.filter(p => p === 'GOL').length, 1, `${f} ${n}: 1 goleiro no banco`);
  assert.ok(b.every(p => campo.includes(p)), `${f} ${n}: posição do banco que a formação não tem`);
  const t = L.novoTime('x', f, n);
  assert.equal(t.slots.length, 11 + n);
  // limite por posição: quantos GOL cabem = 1 em campo + 1 no banco
  assert.equal(L.slotsLivres(t, 'GOL').length, 2, `${f} ${n}: limite de goleiros`);
}
// várias reservas: cada buraco recebe o reserva que perde menos, sem usar o mesmo duas vezes; desfazer volta tudo
const BR = L.novoTime('B', '4-3-3', 4);
BR.escalacao = BR.slots.map((p, i) => j('b' + i, p, 75));
const zagB = BR.slots.indexOf('ZAG'), ataB = BR.slots.indexOf('ATA'), benchZag = BR.slots.lastIndexOf('ZAG'), benchAta = BR.slots.lastIndexOf('ATA');
BR.escalacao[zagB] = null; BR.escalacao[ataB] = null;
const sug = L.sugestaoReservas(BR);
assert.equal(sug[benchZag], zagB, 'zagueiro reserva devia cobrir o buraco da zaga');
assert.equal(sug[benchAta], ataB, 'atacante reserva devia cobrir o buraco do ataque');
assert.equal(new Set(Object.values(sug).filter(v => v < L.RES)).size, 2);
const antes = BR.escalacao.map(x => x?.id);
L.aplicarReservas(BR);
assert.equal(BR.escalacao[zagB].id, 'b' + benchZag);
assert.equal(BR.escalacao[ataB].id, 'b' + benchAta);
assert.ok(!L.opcoesReserva(BR, BR.slots.indexOf('GOL', L.RES)).includes(zagB), 'slot já ocupado por outro reserva não é opção');
L.vagasBanco(BR).forEach(b => L.moverReserva(BR, b, b));
assert.deepStrictEqual(BR.escalacao.map(x => x?.id), antes, 'mandar todo mundo pro banco devia desfazer tudo');
// escolha inválida (slot de outro reserva) cai na sugestão / banco, nunca põe dois no mesmo lugar
BR.reservas = {};
L.aplicarReservas(BR, { [benchZag]: zagB, [benchAta]: zagB });
assert.equal(BR.escalacao[zagB].id, 'b' + benchZag);
assert.equal(BR.escalacao[ataB].id, 'b' + benchAta, 'escolha em conflito devia cair na sugestão');

// Brasileirão: 20 clubes da Série A 2027, sem os rebaixados; grupos do personalizado cobrem todos os clubes uma vez
const ids20 = O.MODOS.brasileirao.clubes.map(c => c.id);
assert.equal(new Set(ids20).size, 20);
assert.ok(!['BOT', 'INT', 'REM', 'CHA'].some(id => ids20.includes(id)), 'rebaixado no Brasileirão 2027');
assert.ok(['NOV', 'JUV', 'VIL', 'FOR'].every(id => ids20.includes(id)), 'faltou quem subiu');
const doGrupo = O.GRUPOS_CLUBES.flatMap(g => g.ids);
assert.deepStrictEqual(doGrupo.slice().sort(), Object.keys(O.CLUBE).sort(), 'grupos do personalizado devem ter todos os clubes, uma vez');
assert.equal(CLUBES_EU.length, 31, 'data-europa.js: 31 clubes');
assert.ok(CLUBES_EU.every(c => c.pais), 'clube europeu sem país');
assert.equal(O.MODOS.superliga.clubes.length, Object.keys(O.CLUBE).length, 'Superliga sorteia entre todos os clubes do jogo');
for (const n of [12, 20]) for (const nivel of Object.keys(L.NIVEIS)) {
  const ordem = Object.keys(O.CLUBE).sort(() => Math.random() - 0.5).slice(0, n);
  const { t, picks: ps } = O.draftarBotOnline({ nome: 'B', bot: nivel }, ordem, '4-3-3');
  assert(t.escalacao.length === n && t.escalacao.every(Boolean), `Superliga ${n} ${nivel}: slot vazio`);
  assert.deepStrictEqual(O.timeDaSala({ nome: 'B', picks: ps }, '4-3-3', 'superliga', ordem).escalacao.map(x => x.id), t.escalacao.map(x => x.id));
}
assert.equal(O.vazioDe(CLUBES.map(c => c.id)), 50, 'vazio do G12 continua 50');
assert.equal(O.MODOS.g12.vazio, 50);
assert.ok(O.MODOS.big6.vazio > 55 && O.MODOS.brasileirao.vazio < 50, JSON.stringify([O.MODOS.big6.vazio, O.MODOS.brasileirao.vazio]));
// bots preenchem tudo com 15 e 20 rodadas, em todo nível e formação, e ninguém fica fora de posição no banco
for (const n of [12, 13, 15, 17, 20]) for (const nivel of Object.keys(L.NIVEIS)) for (const formacao of Object.keys(L.FORMACOES)) {
  const ordem = ids20.slice().sort(() => Math.random() - 0.5).slice(0, n);
  const { t, picks: pb } = O.draftarBotOnline({ nome: 'B', bot: nivel }, ordem, formacao);
  assert.equal(t.slots.length, n, `${n} ${nivel} ${formacao}: tamanho do time`);
  assert(t.escalacao.every(Boolean), `Brasileirão ${n} ${nivel} ${formacao}: slot vazio`);
  assert(t.escalacao.every((x, i) => x.pos === t.slots[i] || t.slots[i] === 'RES'), `Brasileirão ${n} ${nivel} ${formacao}: fora de posição`);
  const volta = O.timeDaSala({ nome: 'B', picks: pb }, formacao, 'brasileirao', ordem);
  assert.deepStrictEqual(volta.escalacao.map(x => x.id), t.escalacao.map(x => x.id), 'timeDaSala não reconstruiu o time do Brasileirão');
  assert.equal(volta.vazio, O.vazioDe(ordem));
}
// personalizado com clubes ingleses no G12: 12 rodadas, 1 por clube, banco coringa
const mistura = [...CLUBES.slice(0, 10), ...CLUBES_BIG6.slice(0, 2)].map(c => c.id);
const { t: tm } = O.draftarBotOnline({ nome: 'M', bot: 'medio' }, mistura, '4-4-2');
assert.equal(tm.slots.length, 12);
assert.equal(tm.slots[L.RES], 'RES');
assert.equal(O.reservasDe(mistura, 'g12'), 1);
assert.equal(O.reservasDe(ids20, 'brasileirao'), 9);
assert.equal(O.reservasDe(ids20.slice(0, 15), 'brasileirao'), 4);

// v1.9: tática livre — trocar qualquer slot com qualquer slot; escalação gravada só vale se for o mesmo time
const TL = time('L', 'l', 75);
const golL = TL.slots.indexOf('GOL'), ataL = TL.slots.indexOf('ATA');
L.trocar(TL, golL, L.RES);   // reserva (ATA) no gol, goleiro pro banco
assert.equal(TL.escalacao[golL].id, 'l11');
assert.equal(TL.escalacao[L.RES].id, 'l' + golL);
assert.equal(L.ovrEfetivo(TL, golL), 75 - L.penalidade('ATA', 'GOL'));
const gravada = Object.fromEntries(TL.escalacao.map((x, i) => [i, x.id]));
const TL2 = time('L', 'l', 75);
assert.equal(L.aplicarPosicoes(TL2, gravada), true);
assert.deepStrictEqual(TL2.escalacao.map(x => x.id), TL.escalacao.map(x => x.id), 'aplicarPosicoes devia reproduzir a escalação');
const arr = TL.escalacao.map(x => x.id); arr[3] = null;   // array do Firebase com buraco
const TL3 = time('L', 'l', 75);   // time completo, gravação sem um dos jogadores dele
assert.equal(L.aplicarPosicoes(TL3, arr), false, 'faltando jogador não devia aplicar');
const TL4 = time('L', 'l', 75), antes4 = TL4.escalacao.map(x => x.id);
assert.equal(L.aplicarPosicoes(TL4, { ...gravada, 0: 'l1' }), false, 'jogador repetido não devia aplicar');
assert.equal(L.aplicarPosicoes(TL4, { 0: 'intruso' }), false, 'jogador de fora não devia aplicar');
assert.deepStrictEqual(TL4.escalacao.map(x => x.id), antes4, 'recusado não mexe no time');
const TL5 = time('L', 'l', 75); TL5.escalacao[ataL] = null;   // repetido saiu: buraco
const pos5 = Object.fromEntries(TL5.escalacao.map((x, i) => [i, x?.id]).filter(([, id]) => id));
pos5[ataL] = pos5[L.RES]; delete pos5[L.RES];   // reserva vai pro buraco
assert.equal(L.aplicarPosicoes(TL5, pos5), true);
assert.equal(TL5.escalacao[ataL].id, 'l11');
assert.equal(TL5.escalacao[L.RES], null);

// v1.6: moedas por colocação; 6º só com ponto; local só 1 pessoa + 2 bots ou mais; online 3+
assert.deepStrictEqual([1, 2, 3, 4, 5].map(l => O.premioDaColocacao(l, 0)), [10, 5, 4, 3, 2]);
assert.equal(O.premioDaColocacao(6, 0), 0);
assert.equal(O.premioDaColocacao(6, 1), 1);
assert.equal(O.valeMoedasLocal([{ bot: null }, { bot: 'facil' }]), false, '1 contra 1 bot não vale');
assert.equal(O.valeMoedasLocal([{ bot: null }, { bot: 'facil' }, { bot: 'medio' }]), true);
assert.equal(O.valeMoedasLocal([{ bot: null }, { bot: null }, { bot: 'medio' }]), false, '2 pessoas no aparelho não vale');
assert.equal(O.valeMoedasOnline({ participantes: { a: {}, b: {} } }), false);
assert.equal(O.valeMoedasOnline({ participantes: { a: {}, b: {}, c: {} } }), true);
assert.ok(['abc', 'Matheus_10'].every(u => O.USUARIO_OK.test(u)) && !['ab', 'com espaço', 'joão'].some(u => O.USUARIO_OK.test(u)));
assert.equal(O.emailDoUsuario('Matheus'), 'matheus@resenhafc.invalid');
assert.equal(O.chaveJogador('X:Jr. A/B'), 'X:Jr_ A_B');
const regras = JSON.parse(fs.readFileSync(__dirname + '/database.rules.json', 'utf8'));   // JSON válido pra colar no console
assert.ok(regras.rules.usuarios.$uid['.write'] && regras.rules.salas);

assert.ok(regras.rules.usuarios.$uid.itens.$id && regras.rules.usuarios.$uid.equipado.$tipo, 'regras da loja (v1.7)');

// v1.7 loja: ids únicos e curtos (a regra do banco aceita até 20 caracteres em equipado), preço inteiro
// positivo, e as duas vitrines têm permanentes e consumíveis; toda vantagem de sala é um consumível do online
assert.equal(new Set(O.LOJA.map(i => i.id)).size, O.LOJA.length, 'item repetido na loja');
for (const it of O.LOJA) {
  assert.ok(it.id.length <= 20 && O.CAMPO_MOEDA[it.loja], `${it.id}: id longo ou loja desconhecida`);
  assert.ok(Number.isInteger(it.preco) && it.preco > 0 && it.nome && it.desc && it.icone, `${it.id}: item incompleto`);
  assert.ok(it.tipo === 'consumivel' || it.valor, `${it.id}: permanente sem valor`);
}
for (const loja of ['local', 'online']) for (const consumivel of [true, false])
  assert.ok(O.LOJA.some(i => i.loja === loja && (i.tipo === 'consumivel') === consumivel), `loja ${loja} sem ${consumivel ? 'consumível' : 'permanente'}`);
for (const id of Object.keys(O.VANTAGENS)) assert.ok(O.ITEM[id].loja === 'online' && O.ITEM[id].tipo === 'consumivel', id);

// v1.7 Reforço: +1 na partida. Times iguais, quem tem reforço vence mais; e timeDaSala leva o campo da sala
const semR = time('S', 's', 75), comR = Object.assign(time('R', 'r', 75), { reforco: true });
let vR = 0, vS = 0;
for (let k = 0; k < 8000; k++) { const v = L.simular(comR, semR, false).vencedor; if (v === 0) vR++; else if (v === 1) vS++; }
assert(vR > vS, `reforço devia vencer mais: ${vR} × ${vS}`);
assert.equal(O.timeDaSala({ nome: 'x', reforco: true, visual: { cor: 'cor_ouro' } }, '4-3-3').reforco, true);
assert.equal(O.timeDaSala({ nome: 'x' }, '4-3-3').reforco, false);

// v1.7 cassino: retorno médio exato de cada jogo (a banca sempre leva um pouco, nunca dá lucro certo)
const K = require('./cassino.js');
let somaSlot = 0;
for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) somaSlot += K.multSlot([a, b, c]);
const rtpSlot = somaSlot / 216;
assert(rtpSlot > 0.9 && rtpSlot < 0.97, `caça-níquel devolve ${rtpSlot}`);
assert.equal(K.multSlot([5, 5, 5]), 30);
assert.equal(K.multSlot([0, 3, 0]), 1, 'par devolve a aposta');
assert.equal(K.multSlot([0, 1, 2]), 0);
assert.ok(K.girarSlot(L.rngDe(7)).every(s => s >= 0 && s < 6));
for (const palpite of [...Object.keys(K.PALPITES), 0, 17, 36]) {
  let soma = 0;
  for (let n = 0; n <= 36; n++) soma += K.multRoleta(palpite, n);
  assert.equal(soma, 36, `roleta ${palpite}: devia devolver 36/37`);
}
assert.equal(K.multRoleta('vermelho', 1), 2); assert.equal(K.multRoleta('preto', 1), 0);
assert.equal(K.multRoleta('par', 0), 0, 'zero não é par na roleta');
assert.equal(K.multRoleta('d2', 13), 3); assert.equal(K.multRoleta('d2', 25), 0);
assert.equal(K.multRoleta(17, 17), 36);
const mao = (...vs) => vs.map(v => ({ v, n: '♠' }));
assert.equal(K.valorMao(mao('A', 'K')), 21);
assert.equal(K.valorMao(mao('A', 'A', '9')), 21, 'um ás vale 11 e o outro 1');
assert.equal(K.valorMao(mao('A', '9', '5')), 15, 'ás vira 1 pra não estourar');
assert.equal(K.valorMao(mao('10', 'J', 'Q')), 30);
assert.ok(K.ehBlackjack(mao('A', '10')) && !K.ehBlackjack(mao('7', '7', '7')));
const baralho = K.novoBaralho(L.rngDe(3));
assert.equal(new Set(baralho.map(c => c.v + c.n)).size, 52);
for (let k = 0; k < 200; k++) {
  const b = K.novoBaralho(L.rngDe(k)), banca = K.jogarBanca([b.pop(), b.pop()], b);
  assert.ok(K.valorMao(banca) >= 17 && K.valorMao(banca.slice(0, -1)) < 17 || banca.length === 2, 'banca compra até 17 e para');
}
assert.equal(K.retornoBJ(mao('10', '9', '5'), mao('10', '7'), 10), 0, 'estourou perde, mesmo se a banca for pior');
assert.equal(K.retornoBJ(mao('A', 'K'), mao('10', '9'), 10), 25, 'blackjack paga 3:2');
assert.equal(K.retornoBJ(mao('A', 'K'), mao('A', 'Q'), 10), 10, 'dois blackjacks empatam');
assert.equal(K.retornoBJ(mao('7', '7', '7'), mao('A', 'K'), 10), 0, '21 com 3 cartas perde pro blackjack');
assert.equal(K.retornoBJ(mao('10', '9'), mao('10', '6', '8'), 10), 20, 'banca estourou');
assert.equal(K.retornoBJ(mao('10', '9'), mao('10', '9'), 10), 10);
assert.equal(K.retornoBJ(mao('10', '8'), mao('10', '9'), 10), 0);
assert.equal(K.retornoBJ(mao('A', 'K'), mao('10', '9'), 1), 2, 'aposta 1: 3:2 arredonda pra baixo');

// versão: a do index.html (única fonte) tem que ser a primeira do CHANGELOG.md — é dali que o jogo lê as novidades
const versaoHtml = fs.readFileSync(__dirname + '/index.html', 'utf8').match(/const VERSAO = '([^']+)'/)[1];
const versaoLog = fs.readFileSync(__dirname + '/CHANGELOG.md', 'utf8').match(/^## (\S+)/m)[1];
assert.equal(versaoLog, versaoHtml, `CHANGELOG.md começa na ${versaoLog} mas o index.html diz ${versaoHtml}`);

console.log(`ok (forte venceu ${vitorias}/2000; OVR médio dos bots ${JSON.stringify(mediaOvr)}; sabotagens do impossível em 200 drafts: ${sabotagens})`);
