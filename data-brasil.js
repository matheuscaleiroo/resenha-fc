// GERADO por tools/atualizar-elencos.js brasil em 2026-12-04 (elencos do Transfermarkt): o resto da Série A 2027 e os rebaixados de 2026.
// Overall = estimativa pelo valor de mercado + bônus de veterano. Pode editar à mão, mas rodar o script de novo sobrescreve.
// Uma linha por jogador: POSIÇÃO OVERALL Nome   (posições: GOL LAT ZAG MEI ATA)
const CLUBES_BR = [
  { id: 'MIR', nome: 'Mirassol', bg: '#F5C400', elenco: `
    GOL 65 Walter
    GOL 62 Alex Muralha
    GOL 59 Thomazella
    GOL 55 Georgemy
    LAT 75 Igor Formiga
    LAT 69 Reinaldo
    LAT 65 Victor Luís
    LAT 65 Elias
    LAT 65 Daniel Borges
    ZAG 72 Willian Machado
    ZAG 70 João Victor
    ZAG 69 Lucas Oliveira
    ZAG 66 Gabriel
    MEI 72 Neto Moura
    MEI 72 Eduardo
    MEI 71 Denilson
    MEI 70 Aldo Filho
    MEI 68 Japa
    MEI 68 Shaylon
    MEI 67 Wallisson
    MEI 65 Gustavo Cazonatti
    MEI 64 Chico Kim
    ATA 72 Alesson
    ATA 72 Negueba
    ATA 70 Edson Carioca
    ATA 70 André Luis
    ATA 68 Gustavo Silva
    ATA 66 Fernandinho
    ATA 66 Carlos Eduardo
    ATA 65 Zé Roberto
    ATA 61 Bruno Santos
    ATA 57 Luiz Filipe` },
  { id: 'BAH', nome: 'Bahia', bg: '#0057A8', elenco: `
    GOL 74 Guido Herrera
    GOL 72 Ronaldo
    GOL 66 Léo Vieira
    GOL 55 Victor
    LAT 81 Luciano Juba
    LAT 70 Román Gómez
    LAT 64 Zé Guilherme
    ZAG 72 Kanu
    ZAG 72 David Duarte
    ZAG 67 Marco Moreno
    ZAG 66 Luiz Gustavo
    ZAG 64 Marcos Victor
    ZAG 55 Fredi Gomes
    MEI 81 Jean Lucas
    MEI 79 Nicolás Acevedo
    MEI 78 Rodrigo Nestor
    MEI 77 Caio Alexandre
    MEI 76 Erick
    MEI 74 Everton Ribeiro
    MEI 68 David Martins
    MEI 64 Lautaro López
    MEI 55 Roger Gabriel
    ATA 80 Erick Pulga
    ATA 78 Ruan Pablo
    ATA 77 Alejo Veliz
    ATA 76 Cristian Olivera
    ATA 75 Dell
    ATA 74 Willian José
    ATA 73 Michel Araújo
    ATA 71 Mateo Sanabria
    ATA 70 Ademir
    ATA 68 Everaldo` },
  { id: 'RBB', nome: 'Bragantino', bg: '#D71920', elenco: `
    GOL 74 Cleiton
    GOL 72 Tiago Volpi
    GOL 57 Fabrício
    GOL 55 Gustavo Reis
    LAT 78 Juninho Capixaba
    LAT 74 Agustín Sant'Anna
    LAT 73 Vanderlan
    LAT 73 José Andrés Hurtado
    LAT 68 Ryan Augusto
    LAT 65 Cauê Nascimento
    ZAG 77 Gustavo Marques
    ZAG 75 Alix
    ZAG 74 Guzmán Rodríguez
    ZAG 67 Eduardo
    MEI 77 Rodriguinho
    MEI 76 Fabinho
    MEI 76 Ignacio Sosa
    MEI 74 Eric Ramires
    MEI 74 Gustavo Neves
    MEI 71 Gabriel
    MEI 70 Patrick
    MEI 68 Matheus Fernandes
    MEI 68 Bruninho
    MEI 64 Marcelinho Braz
    MEI 61 Yuri Alves
    ATA 78 Lucas Barbosa
    ATA 78 Isidro Pitta
    ATA 76 Henry Mosquera
    ATA 75 Wallace Yan
    ATA 74 Vinicinho
    ATA 72 José Herrera
    ATA 70 Fernando
    ATA 69 Eduardo Sasha
    ATA 64 Davi Gomes` },
  { id: 'VIT', nome: 'Vitória', bg: '#C8102E', elenco: `
    GOL 75 Lucas Arcanjo
    GOL 57 Fintelman
    GOL 55 Yuri Sena
    LAT 73 Luan Cândido
    LAT 71 Ramon
    LAT 70 Nathan Mendes
    LAT 70 Fabiano
    LAT 67 Jamerson
    LAT 67 Mateus Silva
    ZAG 71 Riccieli
    ZAG 70 Cacá
    ZAG 69 Emanuel Brítez
    ZAG 68 Zé Marcos
    ZAG 67 Edu Ribeiro
    ZAG 65 Edenilson
    ZAG 65 Camutanga
    ZAG 55 Darlan
    MEI 73 Walace
    MEI 73 Matheuzinho
    MEI 73 Tomás Pochettino
    MEI 72 Baralhas
    MEI 71 Emmanuel Martínez
    MEI 69 Rúben Ismael
    MEI 67 Zé Vitor
    MEI 66 Dudu
    MEI 66 Caíque Gonçalves
    MEI 66 Dudu Miraíma
    MEI 60 Pablo
    ATA 76 Renê
    ATA 75 Erick
    ATA 72 Diego Tarzia
    ATA 69 Renato Kayzer
    ATA 68 Ignacio Laquintana
    ATA 67 Fabri
    ATA 66 Lucas Silva
    ATA 66 Marinho
    ATA 62 Osvaldo
    ATA 62 Alex Bruno
    ATA 61 Anderson Pato` },
  { id: 'CAP', nome: 'Athletico-PR', bg: '#B5121B', elenco: `
    GOL 76 Mycael
    GOL 69 Santos
    GOL 55 Matheus Soares
    LAT 78 Lucas Esquivel
    LAT 76 Gastón Benavídez
    LAT 75 Gilberto
    LAT 73 Léo Derik
    LAT 72 Gilberto Junior
    LAT 55 Claudinho
    ZAG 81 Arthur Dias
    ZAG 75 Carlos Terán
    ZAG 72 Juan Felipe Aguirre
    ZAG 70 Léo
    ZAG 66 Dantas
    MEI 78 João Cruz
    MEI 77 Dudu
    MEI 76 Juan Portilla
    MEI 75 Bruno Zapelli
    MEI 73 Chiqueti
    MEI 71 Jádson
    MEI 68 Diogo Riquelme
    MEI 68 Felipinho
    MEI 66 Luiz Gustavo
    MEI 66 Alejandro García
    ATA 82 Kevin Viveros
    ATA 74 Kerwin Vargas
    ATA 73 Leozinho
    ATA 71 Jorge Rivaldo
    ATA 70 Stiven Mendoza
    ATA 70 Renan Peixoto
    ATA 61 Renan Viana` },
  { id: 'CFC', nome: 'Coritiba', bg: '#00543C', elenco: `
    GOL 78 Pedro Morisco
    GOL 68 Pedro Rangel
    GOL 66 Keiller
    GOL 55 Benassi
    LAT 72 Fabricio Bustos
    LAT 71 Felipe Jonatan
    LAT 67 Tinga
    LAT 65 Bruno Melo
    LAT 65 Lucas Taverna
    LAT 62 Rodrigo Gelado
    LAT 55 Felipe Guimarães
    ZAG 73 Jacy
    ZAG 70 Tiago Cóser
    ZAG 63 Maicon
    ZAG 63 Rodrigo Moledo
    ZAG 63 Thiago Santos
    MEI 73 Nicolás Fonseca
    MEI 72 Sebastián Gómez
    MEI 69 Josué
    MEI 67 Richard
    MEI 66 Tissi
    MEI 65 Gustavo
    MEI 64 Vini Paulista
    MEI 59 Jean Gabriel
    ATA 77 Joaquín Lavega
    ATA 77 Lucas Ronier
    ATA 74 Breno Lopes
    ATA 72 Pedro Rocha
    ATA 70 Paulo Roberto
    ATA 68 Brian Ocampo
    ATA 68 Keno
    ATA 68 Fabinho
    ATA 68 Renato Marques
    ATA 66 Rodrigo Rodrigues
    ATA 62 David da Hora
    ATA 61 Éberth` },
  { id: 'NOV', nome: 'Novorizontino', bg: '#E8B800', elenco: `
    GOL 65 Jordi
    GOL 64 César
    GOL 59 Paulo Henrique
    GOL 55 Lucas
    GOL 55 João Scapin
    LAT 70 Maykon Jesus
    LAT 65 Jhilmar Lora
    LAT 63 Madson
    LAT 59 Sander
    ZAG 69 Patrick
    ZAG 65 Alexis Alvariño
    ZAG 65 Gabriel Bahia
    ZAG 62 Eduardo Brock
    ZAG 61 Carlinhos
    ZAG 59 Renato Palm
    MEI 75 Rômulo
    MEI 70 Juninho
    MEI 68 Léo Naldi
    MEI 68 Matheus Bianqui
    MEI 67 Luís Oyama
    MEI 66 Diego Galo
    MEI 65 Tavinho
    MEI 64 Christian Ortíz
    MEI 61 Marlon
    MEI 55 Luiz Gabriel
    ATA 68 Reidiney
    ATA 68 Robson
    ATA 66 Vinícius Paiva
    ATA 65 Jardiel
    ATA 64 Carlão
    ATA 60 Nicolas Careca
    ATA 59 Diego Mathias
    ATA 57 Hélio Borges
    ATA 55 Hector Bianchi` },
  { id: 'JUV', nome: 'Juventude', bg: '#00843D', elenco: `
    GOL 67 Jandrei
    GOL 59 Pedro Rocha
    GOL 59 Ruan Carneiro
    GOL 55 Zé Henrique
    LAT 68 Nathan
    LAT 67 Patryck
    LAT 64 Raí Ramos
    LAT 63 Diogo Barbosa
    LAT 61 Aderlan
    LAT 60 Alan Ruschel
    ZAG 68 Marcos Paulo
    ZAG 67 Messias
    ZAG 64 Gabriel Pinheiro
    ZAG 64 Rodrigo Sam
    ZAG 60 Titi
    MEI 71 Mandaca
    MEI 71 Raí
    MEI 68 Lucas Mineiro
    MEI 66 Gabriel Pires
    MEI 66 Pablo Roberto
    MEI 61 Luan Martins
    MEI 61 Iba Ly
    MEI 61 Davi Góes
    MEI 55 Ray Breno
    ATA 69 Manuel Castro
    ATA 68 Alisson Safira
    ATA 66 Juan Christian
    ATA 65 Fábio Lima
    ATA 65 Luis Amarilla
    ATA 64 Marcos Paulo (ATA)
    ATA 63 Allanzinho
    ATA 62 Alan Kardec
    ATA 60 Lucas Alves
    ATA 57 Emerson Galego` },
  { id: 'VIL', nome: 'Vila Nova', bg: '#D71920', elenco: `
    GOL 67 Gabriel Átila
    GOL 65 Helton Leite
    GOL 55 Dalberson
    LAT 68 Higor
    LAT 64 Hayner
    LAT 62 Willian Formiga
    LAT 62 Igor Cariús
    ZAG 66 Douglas Mendes
    ZAG 64 Anderson
    ZAG 61 Tiago Pagnussat
    MEI 68 Dudu
    MEI 68 Higor Meritão
    MEI 67 João Vieira
    MEI 67 Willian Maranhão
    MEI 63 Marquinhos Gabriel
    MEI 61 Bruno Xavier
    MEI 59 Marco Antônio
    MEI 59 Enzo
    MEI 59 Gustavo Cabral
    ATA 70 Janderson
    ATA 68 Ryan
    ATA 68 André Luis
    ATA 67 Everton Galdino
    ATA 66 Dellatorre
    ATA 64 Gustavo Puskas
    ATA 63 Lincoln
    ATA 62 Emerson Urso
    ATA 56 Dodô
    ATA 55 João Lucas` },
  { id: 'FOR', nome: 'Fortaleza', bg: '#0033A0', elenco: `
    GOL 67 João Ricardo
    GOL 63 Vinícius
    GOL 61 Magrão
    LAT 73 Maílton
    LAT 69 Kaio Henrique
    LAT 69 Gabriel Fuentes
    LAT 66 Maurício Mucuri
    LAT 64 Paulinho
    ZAG 69 Lucas Gazal
    ZAG 69 Tomás Cardona
    ZAG 68 Bastos
    ZAG 66 Luan Freitas
    ZAG 65 Kauã Rocha
    ZAG 63 Neris
    MEI 72 Ryan
    MEI 71 Ronald
    MEI 67 Rodrigo Santos
    MEI 67 Pierre
    MEI 67 Lucca Prior
    MEI 67 Lucas Crispim
    MEI 66 Jailson
    MEI 65 Lucas Emanoel
    MEI 63 Lucas Sasha
    ATA 72 Luiz Fernando
    ATA 72 Vitinho
    ATA 71 Juan Miritello
    ATA 69 Rodriguinho
    ATA 69 Nathan Fogaça
    ATA 69 Chico da Costa
    ATA 68 Pedro Henrique
    ATA 67 Paulo Baya
    ATA 62 Juan Cantillo` },
  { id: 'REM', nome: 'Remo', bg: '#002D72', elenco: `
    GOL 66 Ivan
    GOL 60 Marcelo Rangel
    GOL 56 Ygor Vinhas
    LAT 68 João Lucas
    LAT 66 Matheus Alexandre
    LAT 66 Marcelinho
    LAT 65 Marlon
    LAT 64 Mayk
    LAT 55 Edson Kauã
    ZAG 70 Zé Ivaldo
    ZAG 68 Tchamba
    ZAG 67 Marllon
    ZAG 66 Matheus Felipe
    ZAG 64 Cristian Tassano
    ZAG 63 Léo Andrade
    MEI 72 Leonel Picco
    MEI 70 Zé Welison
    MEI 70 Vitor Bueno
    MEI 68 Patrick
    MEI 66 David Braga
    MEI 65 Zé Ricardo
    MEI 64 Edson Fernando
    MEI 63 Franco Catarozzi
    ATA 73 Antonio Galeano
    ATA 70 Jajá
    ATA 70 Gabriel Taliari
    ATA 69 Yago Pikachu
    ATA 66 Jáderson
    ATA 64 Gabriel Poveda
    ATA 56 Eduardo Melo
    ATA 55 Tico` },
  { id: 'CHA', nome: 'Chapecoense', bg: '#00843D', elenco: `
    GOL 64 Anderson
    GOL 62 Rafael Santos
    GOL 61 Matheus Aurélio
    GOL 55 Gabriel Werner
    LAT 66 Dudu
    LAT 65 Mancha
    LAT 65 Bruno Pacheco
    LAT 64 Fernando
    LAT 64 Heitor
    LAT 64 Everton
    LAT 55 Da Silva
    ZAG 69 Doma
    ZAG 66 João Paulo
    ZAG 66 Victor Caetano
    ZAG 65 Rafael Thyere
    ZAG 62 Kauan Faria
    ZAG 55 Vinicius Eduardo
    MEI 72 Carvalheira
    MEI 71 Camilo
    MEI 70 Yago Felipe
    MEI 68 Robert Santos
    MEI 66 Max
    MEI 65 Bruno Matias
    MEI 65 Giovanni Augusto
    MEI 64 Vinicius Balieiro
    MEI 63 Miguel Carvalho
    MEI 60 David Antunes
    MEI 55 Rosivan
    ATA 70 Perotti
    ATA 70 Tulio Eduardo
    ATA 70 Franco Rossi
    ATA 68 Dylan Borrero
    ATA 68 Marcinho
    ATA 67 Maurício Garcez
    ATA 66 Kevin Ramírez
    ATA 65 Rubens
    ATA 65 Bruno Tubarão
    ATA 65 Yannick Bolasie
    ATA 59 Mailson
    ATA 55 Jonathan Palacios` },
].map(c => ({
  ...c,
  escudo: `escudos/${c.id}.png`,
  jogadores: c.elenco.trim().split('\n').map(l => {
    const [pos, ovr, ...nome] = l.trim().split(/\s+/);
    return { id: `${c.id}:${nome.join(' ')}`, nome: nome.join(' '), pos, ovr: +ovr, clube: c.id };
  }),
}));
