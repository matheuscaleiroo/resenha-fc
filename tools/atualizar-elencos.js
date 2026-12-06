// Gera os arquivos de elenco (data.js, data-big6.js) e escudos/ a partir do elenco atual no Transfermarkt.
// Uso: node tools/atualizar-elencos.js [g12|big6|brasil|europa]   (Node 18+; sem argumento, atualiza todos)
// Cada modo tem o próprio arquivo, pra atualizar um não mexer no outro.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' };

// id do Transfermarkt, sigla, nome, fundo da carta na roleta
const MODOS = {
  g12: {
    arquivo: 'data.js', constante: 'CLUBES', descricao: 'os 12 grandes do Brasil',
    clubes: [
      [614, 'FLA', 'Flamengo', '#C3281E'],
      [1023, 'PAL', 'Palmeiras', '#006437'],
      [199, 'COR', 'Corinthians', '#141414'],
      [585, 'SAO', 'São Paulo', '#D50000'],
      [221, 'SAN', 'Santos', '#f4f4f4'],
      [2462, 'FLU', 'Fluminense', '#870A28'],
      [978, 'VAS', 'Vasco', '#111111'],
      [537, 'BOT', 'Botafogo', '#1a1a1a'],
      [210, 'GRE', 'Grêmio', '#0D80BF'],
      [6600, 'INT', 'Internacional', '#E30613'],
      [330, 'CAM', 'Atlético-MG', '#111111'],
      [609, 'CRU', 'Cruzeiro', '#0033A0'],
    ],
  },
  big6: {
    arquivo: 'data-big6.js', constante: 'CLUBES_BIG6', descricao: 'o Big Six da Inglaterra', regua: 'premier',
    clubes: [
      [11, 'ARS', 'Arsenal', '#EF0107'],
      [281, 'MCI', 'Manchester City', '#6CABDD'],
      [985, 'MUN', 'Manchester United', '#DA291C'],
      [631, 'CHE', 'Chelsea', '#034694'],
      [148, 'TOT', 'Tottenham', '#132257'],
      [31, 'LIV', 'Liverpool', '#C8102E'],
    ],
  },
  // v1.8: o resto da Série A 2027 (os outros 10 vêm do G12) + os rebaixados de 2026 que não estão no G12
  brasil: {
    arquivo: 'data-brasil.js', constante: 'CLUBES_BR', descricao: 'o resto da Série A 2027 e os rebaixados de 2026',
    clubes: [
      [3876, 'MIR', 'Mirassol', '#F5C400'],
      [10010, 'BAH', 'Bahia', '#0057A8'],
      [8793, 'RBB', 'Bragantino', '#D71920'],
      [2125, 'VIT', 'Vitória', '#C8102E'],
      [679, 'CAP', 'Athletico-PR', '#B5121B'],
      [776, 'CFC', 'Coritiba', '#00543C'],
      [37474, 'NOV', 'Novorizontino', '#E8B800'],
      [10492, 'JUV', 'Juventude', '#00843D'],
      [5677, 'VIL', 'Vila Nova', '#D71920'],
      [10870, 'FOR', 'Fortaleza', '#0033A0'],
      [10997, 'REM', 'Remo', '#002D72'],
      [17776, 'CHA', 'Chapecoense', '#00843D'],
    ],
  },
  // v1.10: clubes da Europa pro modo Superliga (o 5º campo é o país, vira os grupos do seletor)
  europa: {
    arquivo: 'data-europa.js', constante: 'CLUBES_EU', descricao: 'os grandes da Europa (fora o Big Six)', regua: 'premier',
    clubes: [
      [762, 'NEW', 'Newcastle', '#241F20', 'Inglaterra'],
      [405, 'AVL', 'Aston Villa', '#670E36', 'Inglaterra'],
      [418, 'RMA', 'Real Madrid', '#f4f4f4', 'Espanha'],
      [131, 'BAR', 'Barcelona', '#A50044', 'Espanha'],
      [13, 'ATM', 'Atlético de Madrid', '#CB3524', 'Espanha'],
      [621, 'ATH', 'Athletic Bilbao', '#EE2523', 'Espanha'],
      [1050, 'VLR', 'Villarreal', '#FFE667', 'Espanha'],
      [46, 'INM', 'Inter de Milão', '#0068A8', 'Itália'],
      [5, 'MIL', 'Milan', '#FB090B', 'Itália'],
      [506, 'JVS', 'Juventus', '#111111', 'Itália'],
      [6195, 'NAP', 'Napoli', '#12A0D7', 'Itália'],
      [12, 'ROM', 'Roma', '#8E1F2F', 'Itália'],
      [800, 'ATA', 'Atalanta', '#1E71B8', 'Itália'],
      [27, 'BAY', 'Bayern de Munique', '#DC052D', 'Alemanha'],
      [16, 'BVB', 'Borussia Dortmund', '#FDE100', 'Alemanha'],
      [15, 'LEV', 'Bayer Leverkusen', '#E32221', 'Alemanha'],
      [23826, 'RBL', 'RB Leipzig', '#DD0741', 'Alemanha'],
      [583, 'PSG', 'Paris Saint-Germain', '#004170', 'França'],
      [244, 'OLM', 'Olympique de Marselha', '#2FAEE0', 'França'],
      [162, 'MON', 'Monaco', '#E7192D', 'França'],
      [1041, 'LYO', 'Lyon', '#1A3D8F', 'França'],
      [294, 'BEN', 'Benfica', '#E83030', 'Portugal'],
      [720, 'POR', 'Porto', '#00428C', 'Portugal'],
      [336, 'SCP', 'Sporting', '#008057', 'Portugal'],
      [610, 'AJA', 'Ajax', '#D2122E', 'Holanda'],
      [383, 'PSV', 'PSV', '#ED1C24', 'Holanda'],
      [234, 'FEY', 'Feyenoord', '#D80027', 'Holanda'],
      [371, 'CEL', 'Celtic', '#018749', 'Escócia'],
      [124, 'RAN', 'Rangers', '#1B458F', 'Escócia'],
      [141, 'GAL', 'Galatasaray', '#A90432', 'Turquia'],
      [36, 'FEN', 'Fenerbahçe', '#163962', 'Turquia'],
    ],
  },
};

const POSICAO = {
  'Goleiro': 'GOL',
  'Lateral Dir.': 'LAT', 'Lateral Esq.': 'LAT',
  'Zagueiro': 'ZAG',
  'Volante': 'MEI', 'Meia Central': 'MEI', 'Meia Ofensivo': 'MEI', 'Meia Direita': 'MEI', 'Meia Esquerda': 'MEI',
  'Ponta-Direita': 'ATA', 'Ponta-Esquerda': 'ATA', 'Centroavante': 'ATA', 'Seg. Atacante': 'ATA',
};
// Elenco inteiro entra (v1.5.2): antes cortava em 2/4/4/6/5 por posição e sumia gente que joga.
const ORDEM_POSICOES = ['GOL', 'LAT', 'ZAG', 'MEI', 'ATA'];

// Overall estimado pelo log do valor de mercado + bônus pra veterano (valor despenca com a idade, a
// bola nem tanto). ponytail: heurística, ajuste os números à mão em AJUSTES se quiser.
// Cada modo tem a própria régua, porque os mercados são de tamanhos muito diferentes:
// - brasil (G12): €1 mi ≈ 68, €10 mi ≈ 79, €30 mi ≈ 84. Elencos vão de ~€0,5 a €30 mi.
// - premier (Big Six): €40 mi ≈ 84, e cada vez que o valor dobra soma 4,2 (€160 mi ≈ 92). Com a régua do
//   Brasil, quase todo mundo da Premier caía entre 85 e 90 (elencos de €30 a €150 mi são bem mais
//   parecidos entre si), e aí escolher bem quase não fazia diferença. Aqui também tem desconto pra
//   garoto: o mercado paga pelo futuro (promessa de 16 anos valendo €60 mi), não pelo nível de hoje.
// Ajuste manual: o valor de mercado não enxerga lenda veterana. 'SIGLA:Nome', nome exatamente como no
// Transfermarkt — com a sigla porque tem xará em outro clube (Alisson do Flu, Emiliano Martínez do Palmeiras).
const AJUSTES = {
  // G12
  'FLU:Thiago Silva': 79, 'SAO:Jonathan Calleri': 78, 'SAO:Luciano': 76,
  // Big Six: veterano e goleiro de elite (o mercado paga pouco por goleiro e por quem passou dos 30)
  'LIV:Virgil van Dijk': 87, 'LIV:Alisson': 86, 'MCI:Gianluigi Donnarumma': 87, 'CHE:Emiliano Martínez': 84,
  'MUN:Bruno Fernandes': 87, 'TOT:Andrew Robertson': 80,
  // Europa (v1.10): mesmo motivo
  'RMA:Thibaut Courtois': 88, 'RMA:Antonio Rüdiger': 82, 'ATM:Jan Oblak': 85, 'ATM:Koke': 80, 'MIL:Mike Maignan': 85,
  'MIL:Luka Modrić': 84, 'NAP:Kevin De Bruyne': 86, 'ROM:Paulo Dybala': 81, 'BAY:Manuel Neuer': 84,
  'AJA:Marc-André ter Stegen': 82, 'FEN:Ederson': 83, 'INM:Henrikh Mkhitaryan': 80, 'GAL:İlkay Gündoğan': 80,
};

const veterano = idade => Math.min(Math.max(idade - 29, 0) * 0.8, 6);
const REGUAS = {
  brasil: (euros, idade) => Math.min(Math.max(68 + 3.3 * Math.log2(Math.max(euros, 50e3) / 1e6) + veterano(idade), 55), 90),
  premier: (euros, idade) => Math.min(Math.max(84 + 4.2 * Math.log2(Math.max(euros, 50e3) / 40e6) + veterano(idade)
    - Math.max(21 - idade, 0) * 1.5, 60), 93),
};
let regua = REGUAS.brasil;
let siglaAtual;
const overall = (euros, idade, nome) => AJUSTES[`${siglaAtual}:${nome}`] ?? Math.round(regua(euros, idade));

function valorEmEuros(txt) {
  const m = txt.match(/€\s*([\d.,]+)\s*(mil|mi)/);
  if (!m) return 0;
  return parseFloat(m[1].replace(',', '.')) * (m[2] === 'mil' ? 1e3 : 1e6);
}

const texto = s => s.replace(/<[^>]+>/g, ' ').replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

async function elenco(id, sigla) {
  const html = await (await fetch(`https://www.transfermarkt.com.br/x/kader/verein/${id}`, { headers: UA })).text();
  const titulo = texto(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
  const linhas = html.split(/<tr class="(?:odd|even)">/).slice(1);
  const jogadores = linhas.map(l => {
    const nome = texto(l.match(/<td class="hauptlink">\s*<a[^>]*>([\s\S]*?)<\/a>/)?.[1] || '');
    const posTxt = texto(l.match(/<\/tr>\s*<tr>\s*<td>([\s\S]*?)<\/td>/)?.[1] || '');
    const idade = parseInt(l.match(/<td class="zentriert">(\d+)<\/td>/)?.[1]) || 25;
    const euros = valorEmEuros(l.match(/rechts hauptlink">([\s\S]*?)<\/td>/)?.[1] || '');
    return { nome, pos: POSICAO[posTxt], posTxt, idade, euros };
  }).filter(j => j.nome);
  const desconhecidas = [...new Set(jogadores.filter(j => !j.pos).map(j => j.posTxt))];
  if (desconhecidas.length) console.warn(`  ${sigla}: posição ignorada: ${desconhecidas.join(', ')}`);
  const escolhidos = ORDEM_POSICOES.flatMap(pos =>
    jogadores.filter(j => j.pos === pos).sort((a, b) => overall(b.euros, b.idade, b.nome) - overall(a.euros, a.idade, a.nome)));
  // xará no mesmo clube (Botafogo tem dois Danilo): o id do jogador é sigla:nome, então o de menor overall ganha a posição
  const vistos = new Set();
  [...escolhidos].sort((a, b) => b.euros - a.euros).forEach(j => { if (vistos.has(j.nome)) j.nome += ` (${j.pos})`; vistos.add(j.nome); });
  return { titulo, total: jogadores.length, escolhidos };
}

async function escudo(id, sigla) {
  const r = await fetch(`https://tmssl.akamaized.net/images/wappen/head/${id}.png`, { headers: UA });
  if (!r.ok) throw new Error(`escudo ${sigla}: HTTP ${r.status}`);
  fs.writeFileSync(path.join(RAIZ, 'escudos', `${sigla}.png`), Buffer.from(await r.arrayBuffer()));
}

async function gerar(modo) {
  const { arquivo, constante, descricao, clubes } = MODOS[modo];
  regua = REGUAS[MODOS[modo].regua || 'brasil'];
  const blocos = [];
  for (const [id, sigla, nome, bg, pais] of clubes) {
    siglaAtual = sigla;
    const { titulo, total, escolhidos } = await elenco(id, sigla);
    await escudo(id, sigla);
    console.log(`${sigla} ← "${titulo}": ${total} no elenco, ${escolhidos.length} no jogo`);
    const linhas = escolhidos.map(j => `    ${j.pos} ${overall(j.euros, j.idade, j.nome)} ${j.nome}`).join('\n');
    blocos.push(`  { id: '${sigla}', nome: '${nome}', bg: '${bg}',${pais ? ` pais: '${pais}',` : ''} elenco: \`\n${linhas}\` },`);
  }
  const hoje = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(RAIZ, arquivo), `// GERADO por tools/atualizar-elencos.js ${modo} em ${hoje} (elencos do Transfermarkt): ${descricao}.
// Overall = estimativa pelo valor de mercado + bônus de veterano. Pode editar à mão, mas rodar o script de novo sobrescreve.
// Uma linha por jogador: POSIÇÃO OVERALL Nome   (posições: GOL LAT ZAG MEI ATA)
const ${constante} = [
${blocos.join('\n')}
].map(c => ({
  ...c,
  escudo: \`escudos/\${c.id}.png\`,
  jogadores: c.elenco.trim().split('\\n').map(l => {
    const [pos, ovr, ...nome] = l.trim().split(/\\s+/);
    return { id: \`\${c.id}:\${nome.join(' ')}\`, nome: nome.join(' '), pos, ovr: +ovr, clube: c.id };
  }),
}));
`);
}

(async () => {
  const pedidos = process.argv.slice(2);
  const modos = pedidos.length ? pedidos : Object.keys(MODOS);
  const invalido = modos.find(m => !MODOS[m]);
  if (invalido) throw new Error(`modo desconhecido: ${invalido} (use ${Object.keys(MODOS).join(' ou ')})`);
  fs.mkdirSync(path.join(RAIZ, 'escudos'), { recursive: true });
  for (const m of modos) await gerar(m);
})();
