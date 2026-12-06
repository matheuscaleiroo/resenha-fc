// GERADO por tools/atualizar-elencos.js europa em 2026-12-06 (elencos do Transfermarkt): os grandes da Europa (fora o Big Six).
// Overall = estimativa pelo valor de mercado + bônus de veterano. Pode editar à mão, mas rodar o script de novo sobrescreve.
// Uma linha por jogador: POSIÇÃO OVERALL Nome   (posições: GOL LAT ZAG MEI ATA)
const CLUBES_EU = [
  { id: 'NEW', nome: 'Newcastle', bg: '#241F20', pais: 'Inglaterra', elenco: `
    GOL 82 Lukáš Horníček
    GOL 78 Ewen Jaouen
    GOL 72 Nick Pope
    GOL 60 Mark Gillespie
    LAT 86 Lewis Hall
    LAT 85 Tino Livramento
    LAT 82 Amar Dedić
    ZAG 85 Malick Thiaw
    ZAG 83 Sven Botman
    ZAG 74 Dan Burn
    ZAG 72 Fabian Schär
    MEI 85 Nico González
    MEI 83 Jacob Ramsey
    MEI 81 Lewis Miley
    MEI 81 Joelinton
    MEI 80 Aladji Bamba
    MEI 79 Joe Willock
    MEI 76 Sean Steur
    ATA 86 Matias Fernandez-Pardo
    ATA 84 Bazoumana Touré
    ATA 83 Harvey Barnes
    ATA 83 Anthony Elanga
    ATA 83 William Osula
    ATA 82 Yoane Wissa
    ATA 77 Jacob Murphy` },
  { id: 'AVL', nome: 'Aston Villa', bg: '#670E36', pais: 'Inglaterra', elenco: `
    GOL 82 Zion Suzuki
    GOL 69 Marco Bizot
    GOL 60 James Wright
    LAT 83 Ian Maatsen
    LAT 82 Matteo Ruggeri
    LAT 80 Matty Cash
    LAT 78 Aaron Wan-Bissaka
    ZAG 81 Taylor Harwood-Bellis
    ZAG 80 Pau Torres
    ZAG 74 Victor Lindelöf
    ZAG 73 Modou Kéba Cissé
    ZAG 72 Tyrone Mings
    MEI 87 Johan Manzambi
    MEI 85 Boubacar Kamara
    MEI 84 Amadou Onana
    MEI 84 João Gomes
    MEI 80 John McGinn
    MEI 79 Lamare Bogarde
    MEI 78 Emiliano Buendía
    MEI 77 Leon Goretzka
    MEI 73 Ross Barkley
    ATA 85 Nicolas Jackson
    ATA 81 Ibrahim Mbaye
    ATA 80 Alejandro Garnacho
    ATA 79 Tammy Abraham
    ATA 77 Alysson
    ATA 75 George Hemmings
    ATA 74 Brian Madjo` },
  { id: 'RMA', nome: 'Real Madrid', bg: '#f4f4f4', pais: 'Espanha', elenco: `
    GOL 88 Thibaut Courtois
    GOL 77 Andriy Lunin
    LAT 86 Marc Cucurella
    LAT 86 Trent Alexander-Arnold
    LAT 85 Álvaro Carreras
    LAT 82 Denzel Dumfries
    LAT 72 Ferland Mendy
    ZAG 86 Dean Huijsen
    ZAG 85 Ibrahima Konaté
    ZAG 82 Antonio Rüdiger
    ZAG 79 Raúl Asencio
    ZAG 79 Éder Militão
    MEI 92 Jude Bellingham
    MEI 90 Arda Güler
    MEI 89 Federico Valverde
    MEI 87 Aurélien Tchouaméni
    MEI 85 Eduardo Camavinga
    MEI 83 Bernardo Silva
    MEI 77 Thiago Pitarch
    ATA 93 Kylian Mbappé
    ATA 91 Vinicius Junior
    ATA 89 Yan Diomande
    ATA 85 Rodrygo
    ATA 84 Carlos Espí
    ATA 83 Brahim Díaz
    ATA 83 Endrick` },
  { id: 'BAR', nome: 'Barcelona', bg: '#A50044', pais: 'Espanha', elenco: `
    GOL 85 Joan García
    GOL 72 Dominik Livakovic
    GOL 66 Wojciech Szczęsny
    LAT 86 Jules Koundé
    LAT 84 Alejandro Balde
    LAT 78 Xavi Espart
    LAT 76 João Cancelo
    ZAG 87 Pau Cubarsí
    ZAG 85 Eric García
    ZAG 84 Gerard Martín
    ZAG 75 Andreas Christensen
    MEI 92 Pedri
    MEI 90 Fermín López
    MEI 87 Rodri
    MEI 86 Dani Olmo
    MEI 81 Marc Bernal
    MEI 81 Gavi
    MEI 81 Frenkie de Jong
    MEI 70 Brian Fariñas
    ATA 91 Lamine Yamal
    ATA 88 Anthony Gordon
    ATA 87 Raphinha
    ATA 84 Karim Adeyemi
    ATA 79 Gabriel Jesus
    ATA 74 Roony Bardghji
    ATA 70 Jesse Bisiwu
    ATA 70 Hamza Abdelkarim` },
  { id: 'ATM', nome: 'Atlético de Madrid', bg: '#CB3524', pais: 'Espanha', elenco: `
    GOL 85 Jan Oblak
    GOL 71 Juan Musso
    GOL 62 Salvi Esquivel
    LAT 81 Alejandro Grimaldo
    LAT 81 Marcos Llorente
    LAT 67 Dani Martínez
    ZAG 85 Marc Pubill
    ZAG 84 Cristian Romero
    ZAG 83 Dávid Hancko
    ZAG 80 Robin Le Normand
    MEI 87 Pablo Barrios
    MEI 85 Morten Hjulmand
    MEI 83 Kang-in Lee
    MEI 80 Rodrigo Mendoza
    MEI 80 Johnny Cardoso
    MEI 80 Koke
    MEI 76 Obed Vargas
    ATA 90 Julián Álvarez
    ATA 85 Álex Baena
    ATA 84 Ademola Lookman
    ATA 84 Giuliano Simeone
    ATA 82 Jonathan David
    ATA 80 Alexander Sørloth
    ATA 73 Arnau Ortiz` },
  { id: 'ATH', nome: 'Athletic Bilbao', bg: '#EE2523', pais: 'Espanha', elenco: `
    GOL 80 Unai Simón
    GOL 68 Álex Padilla
    LAT 71 Jesús Areso
    LAT 69 Hugo Rincón
    LAT 67 Yuri Berchiche
    LAT 66 Johaneko Louis-Jean
    ZAG 80 Dani Vivian
    ZAG 77 Aymeric Laporte
    ZAG 74 Aitor Paredes
    ZAG 63 Yeray Álvarez
    ZAG 60 Unai Egiluz
    MEI 81 Mikel Jauregizar
    MEI 81 Oihan Sancet
    MEI 77 Beñat Prados
    MEI 76 Peio Canales
    MEI 71 Alejandro Rego
    MEI 71 Beñat Gerenabarrena
    MEI 69 Iñigo Ruiz de Galarreta
    ATA 84 Nico Williams
    ATA 77 Iñaki Williams
    ATA 73 Robert Navarro
    ATA 72 Álex Berenguer
    ATA 72 Gorka Guruzeta
    ATA 70 Álvaro Djaló
    ATA 68 Maroan Sannadi
    ATA 64 Nico Serrano` },
  { id: 'VLR', nome: 'Villarreal', bg: '#FFE667', pais: 'Espanha', elenco: `
    GOL 77 Luiz Júnior
    GOL 67 Péter Gulácsi
    GOL 60 Rubén Gómez
    LAT 81 Carlos Romero
    LAT 80 Santiago Mouriño
    LAT 78 Alex Freeman
    LAT 75 Sergi Cardona
    ZAG 82 Renato Veiga
    ZAG 78 Logan Costa
    ZAG 78 Pau Navarro
    ZAG 74 Juan Foyth
    MEI 84 Pape Gueye
    MEI 78 Nathan Saliba
    MEI 75 Santi Comesaña
    MEI 74 Carlos Macià
    MEI 71 Alassane Diatta
    ATA 85 Alberto Moleiro
    ATA 84 Georges Mikautadze
    ATA 77 Ilias Akhomach
    ATA 77 Tajon Buchanan
    ATA 75 Ayoze Pérez
    ATA 74 Nicolas Pépé
    ATA 73 Tani Oluwaseyi
    ATA 71 Gerard Moreno
    ATA 60 Nízar El Jmili` },
  { id: 'INM', nome: 'Inter de Milão', bg: '#0068A8', pais: 'Itália', elenco: `
    GOL 76 Josep Martínez
    GOL 71 Ivan Provedel
    GOL 60 Raffaele Di Gennaro
    LAT 85 Federico Dimarco
    LAT 83 Djed Spence
    LAT 81 Carlos Augusto
    ZAG 87 Alessandro Bastoni
    ZAG 85 Yann Bisseck
    ZAG 80 Manuel Akanji
    ZAG 79 John Stones
    ZAG 78 Benjamin Pavard
    MEI 85 Nicolò Barella
    MEI 85 Petar Sučić
    MEI 83 Aleksandar Stanković
    MEI 83 Curtis Jones
    MEI 82 Andy Diouf
    MEI 81 Hakan Çalhanoğlu
    MEI 80 Henrikh Mkhitaryan
    MEI 80 Luis Henrique
    MEI 78 Piotr Zieliński
    ATA 89 Lautaro Martínez
    ATA 85 Marcus Thuram
    ATA 85 Pio Esposito
    ATA 83 Ange-Yoan Bonny` },
  { id: 'MIL', nome: 'Milan', bg: '#FB090B', pais: 'Itália', elenco: `
    GOL 85 Mike Maignan
    GOL 67 Pietro Terracciano
    GOL 66 Lorenzo Torriani
    LAT 79 Davide Bartesaghi
    LAT 77 Pervis Estupiñán
    ZAG 84 Strahinja Pavlović
    ZAG 82 Mario Gila
    ZAG 81 Koni De Winter
    ZAG 79 Matteo Gabbia
    ZAG 76 Fikayo Tomori
    ZAG 71 Filippo Terracciano
    ZAG 64 Sankhoun Diawara
    ZAG 60 Valeri Vladimirov
    MEI 85 Diego Moreira
    MEI 84 Luka Modrić
    MEI 81 Adrien Rabiot
    MEI 80 Ardon Jashari
    MEI 79 Yunus Musah
    MEI 79 Alexis Saelemaekers
    MEI 78 Alphadjo Cisse
    MEI 75 Ruben Loftus-Cheek
    MEI 71 Christian Comotto
    MEI 70 Warren Bondo
    ATA 85 Gonçalo Ramos
    ATA 83 Christian Pulisic
    ATA 82 Omari Hutchinson
    ATA 80 Samuel Chukwueze
    ATA 74 Francesco Camarda` },
  { id: 'JVS', nome: 'Juventus', bg: '#111111', pais: 'Itália', elenco: `
    GOL 78 Guglielmo Vicario
    GOL 77 Kamil Grabara
    GOL 67 Neto
    GOL 60 Carlo Pinsoglio
    LAT 78 Andrea Cambiaso
    LAT 78 Zeki Çelik
    LAT 73 Juan Cabal
    ZAG 83 Bremer
    ZAG 83 Pierre Kalulu
    ZAG 81 Lloyd Kelly
    ZAG 80 Jhon Lucumí
    ZAG 76 Federico Gatti
    ZAG 68 Daniele Rugani
    MEI 83 Khéphren Thuram
    MEI 82 Weston McKennie
    MEI 82 Pape Matar Sarr
    MEI 81 Manuel Locatelli
    MEI 79 Douglas Luiz
    MEI 78 Teun Koopmeiners
    ATA 88 Kenan Yıldız
    ATA 85 Nick Woltemade
    ATA 82 Francisco Conceição
    ATA 82 Randal Kolo Muani
    ATA 80 Kerim Alajbegović
    ATA 80 Nico González
    ATA 78 Jeff Ekhator
    ATA 76 Edon Zhegrova
    ATA 74 Jérémie Boga
    ATA 67 Arkadiusz Milik` },
  { id: 'NAP', nome: 'Napoli', bg: '#12A0D7', pais: 'Itália', elenco: `
    GOL 78 Vanja Milinković-Savić
    GOL 74 Alex Meret
    GOL 60 Nikita Contini
    GOL 60 Claudio Pugliese
    LAT 78 Mathías Olivera
    LAT 77 Giovanni Di Lorenzo
    LAT 74 Costantino Favasuli
    LAT 72 Leonardo Spinazzola
    ZAG 81 Alessandro Buongiorno
    ZAG 79 Sam Beukema
    ZAG 78 Rafa Marín
    ZAG 78 Benoît Badiashile
    ZAG 78 Amir Rrahmani
    ZAG 73 Luca Marianucci
    MEI 86 Kevin De Bruyne
    MEI 84 Scott McTominay
    MEI 80 Billy Gilmour
    MEI 80 Frank Anguissa
    MEI 80 Antonio Vergara
    MEI 78 Stanislav Lobotka
    ATA 86 Rasmus Højlund
    ATA 82 Alisson Santos
    ATA 80 Noa Lang
    ATA 80 Lorenzo Lucca
    ATA 79 David Neres
    ATA 77 Giovane
    ATA 75 Matteo Politano` },
  { id: 'ROM', nome: 'Roma', bg: '#8E1F2F', pais: 'Itália', elenco: `
    GOL 83 Mile Svilar
    GOL 62 Pierluigi Gollini
    GOL 60 Devis Vásquez
    GOL 60 Giorgio De Marzi
    LAT 84 Wesley
    LAT 78 Nahuel Molina
    LAT 75 Devyne Rensch
    LAT 71 Emanuele Lulli
    ZAG 83 Evan Ndicka
    ZAG 80 Kōnstantinos Koulierakīs
    ZAG 79 Leonardo Balerdi
    ZAG 79 Daniele Ghilardi
    ZAG 79 Gianluca Mancini
    ZAG 75 Mario Hermoso
    MEI 86 Manu Koné
    MEI 82 Niccolò Pisilli
    MEI 81 Rodrigo Mora
    MEI 75 Bryan Cristante
    MEI 75 Lorenzo Pellegrini
    MEI 73 Marten de Roon
    ATA 86 Donyell Malen
    ATA 83 Matías Soulé
    ATA 83 Santiago Castro
    ATA 81 Paulo Dybala
    ATA 64 Antonio Arena` },
  { id: 'ATA', nome: 'Atalanta', bg: '#1E71B8', pais: 'Itália', elenco: `
    GOL 82 Marco Carnesecchi
    GOL 64 Marco Sportiello
    GOL 60 Thomas Pompei
    LAT 80 Lorenzo Bernasconi
    LAT 78 Raoul Bellanova
    LAT 73 Davide Zappacosta
    ZAG 84 Giorgio Scalvini
    ZAG 80 Isak Hien
    ZAG 79 Thomas Kristensen
    ZAG 78 Odilon Kossounou
    ZAG 73 Sead Kolasinac
    ZAG 63 Relja Obrić
    MEI 84 Éderson
    MEI 83 Charles De Ketelaere
    MEI 80 Nicola Zalewski
    MEI 78 Lazar Samardžić
    MEI 77 Gianluca Gaetano
    MEI 77 Franck Kessié
    MEI 77 Eljif Elmas
    MEI 74 Mario Pašalić
    ATA 83 Jonathan Rowe
    ATA 82 Nikola Krstović
    ATA 81 Gianluca Scamacca
    ATA 80 Giacomo Raspadori
    ATA 79 Kamaldeen Sulemana` },
  { id: 'BAY', nome: 'Bayern de Munique', bg: '#DC052D', pais: 'Alemanha', elenco: `
    GOL 84 Manuel Neuer
    GOL 79 Jonas Urbig
    GOL 63 Sven Ulreich
    LAT 85 Nathaniel Brown
    LAT 85 Alphonso Davies
    LAT 84 Josip Stanišić
    LAT 83 Konrad Laimer
    LAT 73 Sacha Boey
    ZAG 88 Dayot Upamecano
    ZAG 83 Jonathan Tah
    ZAG 81 Min-jae Kim
    ZAG 79 Hiroki Ito
    MEI 89 Aleksandar Pavlović
    MEI 88 Jamal Musiala
    MEI 86 Ismael Saibari
    MEI 85 Joshua Kimmich
    MEI 85 Tom Bischof
    MEI 82 Lennart Karl
    MEI 70 Bara Sapoko Ndiaye
    MEI 65 David Santos Daiber
    ATA 93 Michael Olise
    ATA 90 Harry Kane
    ATA 87 Luis Díaz
    ATA 81 Serge Gnabry
    ATA 61 Tim Binder
    ATA 60 Noah Codjo-Evora` },
  { id: 'BVB', nome: 'Borussia Dortmund', bg: '#FDE100', pais: 'Alemanha', elenco: `
    GOL 84 Gregor Kobel
    GOL 62 Alexander Meyer
    GOL 60 Patrick Drewes
    GOL 60 Silas Ostrzinski
    LAT 81 Julian Ryerson
    LAT 80 Daniel Svensson
    LAT 71 Kauã Prates
    ZAG 86 Nico Schlotterbeck
    ZAG 80 Waldemar Anton
    ZAG 79 Joane Gadou
    ZAG 75 Ramy Bensebaini
    ZAG 71 Luca Reggiani
    ZAG 71 Filippo Mané
    ZAG 71 Emre Can
    MEI 87 Felix Nmecha
    MEI 84 Jobe Bellingham
    MEI 81 Joey Veerman
    MEI 80 Ethan Nwaneri
    MEI 80 Konstantinos Karetsas
    MEI 80 Giannis Konstantelias
    MEI 79 Carney Chukwuemeka
    MEI 75 Marcel Sabitzer
    MEI 64 Justin Lerma
    MEI 60 Mussa Kaba
    MEI 60 Enzo dos Santos
    ATA 83 Maximilian Beier
    ATA 83 Serhou Guirassy
    ATA 80 Fábio Silva
    ATA 75 Samuele Inácio
    ATA 65 Mathis Albert` },
  { id: 'LEV', nome: 'Bayer Leverkusen', bg: '#E32221', pais: 'Alemanha', elenco: `
    GOL 76 Mark Flekken
    GOL 64 Janis Blaswich
    GOL 60 Niklas Lomb
    LAT 82 Miguel Gutiérrez
    LAT 82 Guéla Doué
    LAT 69 Lucas Vázquez
    ZAG 85 Jarell Quansah
    ZAG 83 Edmond Tapsoba
    ZAG 80 Facundo Medina
    ZAG 80 Loïc Badé
    ZAG 70 Tim Oermann
    MEI 85 Ibrahim Maza
    MEI 82 Malik Tillman
    MEI 80 Equi Fernández
    MEI 80 Aleix García
    MEI 74 Kennet Eichhorn
    MEI 74 Robert Andrich
    MEI 68 Jonas Hofmann
    ATA 83 Christian Kofane
    ATA 82 Afonso Moreira
    ATA 81 Moussa Diaby
    ATA 80 Eliesse Ben Seghir
    ATA 80 Patrik Schick
    ATA 78 Nathan Tella
    ATA 75 Montrell Culbreath
    ATA 74 Martin Terrier
    ATA 71 Victor Boniface
    ATA 60 Ndjicoura Bomba` },
  { id: 'RBL', nome: 'RB Leipzig', bg: '#DD0741', pais: 'Alemanha', elenco: `
    GOL 78 Maarten Vandevoordt
    GOL 66 Ørjan Nyland
    GOL 60 Leopold Zingerle
    LAT 81 David Raum
    LAT 77 Ridle Baku
    LAT 73 Benjamin Henrichs
    LAT 71 Max Finkgräfe
    ZAG 85 Castello Lukeba
    ZAG 82 Maxime Estève
    ZAG 78 Abdoul Koné
    ZAG 75 Willi Orbán
    ZAG 70 Lukas Klostermann
    MEI 84 Christoph Baumgartner
    MEI 82 Neil El Aynaoui
    MEI 82 Brajan Gruda
    MEI 81 Nicolas Seiwald
    MEI 80 Ezechiel Banzuzi
    MEI 80 Rocco Reitz
    MEI 79 Assan Ouédraogo
    MEI 72 Andrija Maksimovic
    MEI 60 Benno Kaltefleiter
    MEI 60 Viggo Gebel
    ATA 85 Antonio Nusa
    ATA 82 Rômulo
    ATA 81 Christopher Nkunku
    ATA 80 Johan Bakayoko
    ATA 77 Tidiam Gomis
    ATA 75 Marc Guiu
    ATA 65 Samba Konaté` },
  { id: 'PSG', nome: 'Paris Saint-Germain', bg: '#004170', pais: 'França', elenco: `
    GOL 82 Matvey Safonov
    GOL 80 Lucas Chevalier
    GOL 60 Alessandro Longoni
    LAT 88 Nuno Mendes
    LAT 88 Achraf Hakimi
    LAT 80 Lucas Hernández
    LAT 76 Lucas Digne
    LAT 60 David Boly
    ZAG 88 Willian Pacho
    ZAG 84 Ilya Zabarnyi
    ZAG 84 Marquinhos
    ZAG 80 Lucas Beraldo
    MEI 92 Vitinha
    MEI 92 João Neves
    MEI 87 Warren Zaïre-Emery
    MEI 83 Senny Mayulu
    MEI 83 Fabián Ruiz
    MEI 74 Dro Fernández
    ATA 92 Khvicha Kvaratskhelia
    ATA 91 Désiré Doué
    ATA 90 Ousmane Dembélé
    ATA 86 Ferran Torres
    ATA 85 Maghnes Akliouche
    ATA 84 Mika Godts
    ATA 70 Quentin Ndjantou` },
  { id: 'OLM', nome: 'Olympique de Marselha', bg: '#2FAEE0', pais: 'França', elenco: `
    GOL 67 Jeffrey de Lange
    GOL 60 Théo Vermot
    GOL 60 Ibrahim Gomis
    GOL 60 Jelle Van Neck
    LAT 80 Timothy Weah
    LAT 77 Emerson
    LAT 69 Ulisses Garcia
    LAT 60 Alexi Koum
    LAT 60 Kelyann Bezahaf
    ZAG 79 Nayef Aguerd
    ZAG 75 CJ Egan-Riley
    ZAG 73 Bamo Meïté
    ZAG 67 Derek Cornelius
    MEI 80 Pierre-Emile Højbjerg
    MEI 76 Angel Gomes
    MEI 71 Tochukwu Nnadi
    MEI 71 Himad Abdelli
    MEI 70 Geoffrey Kondogbia
    MEI 60 Nouhoum Kamissoko
    ATA 83 Igor Paixão
    ATA 82 Amine Gouiri
    ATA 71 Amine Harit
    ATA 71 Neal Maupay
    ATA 70 Keyliane Abdallah
    ATA 69 Faris Moumbagna
    ATA 60 Tadjidine Mmadi` },
  { id: 'MON', nome: 'Monaco', bg: '#E7192D', pais: 'França', elenco: `
    GOL 70 Lukas Hradecky
    GOL 68 Philipp Köhn
    GOL 60 Jules Stawiecki
    LAT 79 Vanderson
    LAT 78 Jordan Teze
    LAT 76 Nazinho
    ZAG 78 Christian Mawissa
    ZAG 77 Sadibou Sané
    ZAG 76 Mohammed Salisu
    ZAG 72 Eric Dier
    ZAG 60 Samuel Nibombe
    MEI 86 Lamine Camara
    MEI 82 Denis Zakaria
    MEI 80 Mamadou Coulibaly
    MEI 80 Aleksandr Golovin
    MEI 76 Stanis Idumbo
    MEI 68 Pape Cabral
    MEI 68 Edan Diop
    MEI 63 Anis Soubeir
    ATA 85 Folarin Balogun
    ATA 81 Matthis Abline
    ATA 78 Ansu Fati
    ATA 78 Mika Biereth
    ATA 77 Mathys Detourbet
    ATA 77 Takumi Minamino
    ATA 77 Paris Brunner` },
  { id: 'LYO', nome: 'Lyon', bg: '#1A3D8F', pais: 'França', elenco: `
    GOL 75 Dominik Greif
    GOL 65 Rémy Descamps
    GOL 60 Justin Bengui
    GOL 60 Lassine Diarra
    LAT 78 Zachary Athekame
    LAT 76 Abner
    LAT 74 Nicolás Tagliafico
    LAT 66 Mohamed Ouédraogo
    LAT 60 Steeve Kango
    ZAG 79 Moussa Niakhaté
    ZAG 74 Ruben Kluivert
    ZAG 73 Felix Bacher
    ZAG 71 Clinton Mata
    ZAG 65 Noham Kamara
    MEI 82 Tyler Morton
    MEI 80 Pavel Sulc
    MEI 78 Mads Bidstrup
    MEI 78 Noah Nartey
    MEI 78 Corentin Tolisso
    MEI 76 Tanner Tessmann
    MEI 75 Khalis Merah
    MEI 60 Paul Akouokou
    ATA 81 Loïs Openda
    ATA 77 Keito Nakamura
    ATA 77 Ernest Nuamah
    ATA 73 Kaïl Boudache
    ATA 71 Julien Duranville
    ATA 70 Rémi Himbert
    ATA 60 Alejandro Gomes Rodríguez` },
  { id: 'BEN', nome: 'Benfica', bg: '#E83030', pais: 'Portugal', elenco: `
    GOL 80 Anatoliy Trubin
    GOL 76 Samuel Soares
    LAT 78 Souffian El Karouani
    LAT 77 Samuel Dahl
    LAT 76 Alexander Bah
    LAT 71 Daniel Banjaqui
    LAT 64 José Neto
    ZAG 83 Tomás Araújo
    ZAG 79 Alessandro Circati
    ZAG 72 Clément Lenglet
    ZAG 66 Gabriel Índio
    MEI 81 Georgiy Sudakov
    MEI 80 João Palhinha
    MEI 80 Leandro Barreiro
    MEI 79 Fredrik Aursnes
    MEI 78 Enzo Barrenechea
    MEI 77 Claudio Echeverri
    MEI 73 Manu Silva
    ATA 84 Andreas Schjelderup
    ATA 83 Gianluca Prestianni
    ATA 83 Vangelis Pavlidis
    ATA 79 Jakub Kamiński
    ATA 78 Dodi Lukébakio
    ATA 78 Jhon Durán
    ATA 72 Rafa Silva
    ATA 67 Anísio Cabral` },
  { id: 'POR', nome: 'Porto', bg: '#00428C', pais: 'Portugal', elenco: `
    GOL 84 Diogo Costa
    GOL 62 Cláudio Ramos
    GOL 60 João Costa
    LAT 79 Alberto Costa
    LAT 75 Souza
    LAT 75 Martim Fernandes
    LAT 73 Francisco Moura
    LAT 68 Zaidu
    ZAG 84 Jakub Kiwior
    ZAG 77 Jan Bednarek
    ZAG 76 Nehuén Pérez
    ZAG 70 Dominik Prpić
    ZAG 68 Chris Smalling
    MEI 84 Victor Froholdt
    MEI 83 Gabri Veiga
    MEI 82 Alan Varela
    MEI 76 Pablo Rosario
    MEI 76 Seko Fofana
    MEI 74 In-beom Hwang
    MEI 66 Vasco Sousa
    ATA 84 Samu Aghehowa
    ATA 81 William Gomes
    ATA 80 Borja Sainz
    ATA 79 Pepê
    ATA 79 Santiago Gimenez
    ATA 77 Oskar Pietuszewski
    ATA 74 Gabriel Mec
    ATA 73 André Silva
    ATA 60 Duarte Cunha` },
  { id: 'SCP', nome: 'Sporting', bg: '#008057', pais: 'Portugal', elenco: `
    GOL 74 Rui Silva
    GOL 70 Kaique Pereira
    GOL 64 Diego Callai
    LAT 84 Maxi Araújo
    LAT 80 Iván Fresneda
    LAT 73 Georgios Vagiannidis
    LAT 67 Nuno Santos
    LAT 66 Moncef Zekri
    LAT 64 Rodrigo Dias
    LAT 64 Salvador Blopa
    ZAG 83 Gonçalo Inácio
    ZAG 81 Zeno Debast
    ZAG 80 Ibrahima Ba
    ZAG 79 Eduardo Quaresma
    MEI 82 Rodrigo Zalazar
    MEI 81 Sergi Altimira
    MEI 80 Issa Doumbia
    MEI 75 João Simões
    MEI 73 Silas Andersen
    MEI 68 Pedro Lima
    MEI 63 Sotiris Alexandropoulos
    ATA 83 Geny Catamo
    ATA 82 Luis Suárez
    ATA 78 Fotis Ioannidis
    ATA 77 Nestory Irankunda
    ATA 75 Flávio Gonçalves
    ATA 75 Luís Guilherme
    ATA 70 Rafael Nel
    ATA 63 Jesse Derry` },
  { id: 'AJA', nome: 'Ajax', bg: '#D2122E', pais: 'Holanda', elenco: `
    GOL 82 Marc-André ter Stegen
    GOL 64 Maarten Paes
    GOL 60 Joeri Heerkens
    LAT 76 Caio Henrique
    LAT 73 Lucas Rosa
    LAT 71 Anton Gaaei
    LAT 67 Owen Wijndal
    LAT 60 Jofre Torrents
    ZAG 79 Youri Baas
    ZAG 75 Aaron Bouwman
    ZAG 74 Thilo Kehrer
    ZAG 73 Dies Janse
    ZAG 66 Daley Blind
    MEI 77 Oscar Gloukh
    MEI 76 Julian Brandt
    MEI 74 Jorthy Mokio
    MEI 74 Sofyan Amrabat
    MEI 73 Rayane Bounida
    MEI 72 Yves Bissouma
    MEI 69 Davy Klaassen
    MEI 60 Mohamed Abdalla
    ATA 81 Tolu Arokodare
    ATA 79 Simon Adingra
    ATA 78 Marcos Leonardo
    ATA 76 Viktor Tsygankov
    ATA 74 Abdellah Ouazane
    ATA 71 Kasper Dolberg
    ATA 68 Steven Berghuis
    ATA 66 Oliver Edvardsen` },
  { id: 'PSV', nome: 'PSV', bg: '#ED1C24', pais: 'Holanda', elenco: `
    GOL 76 Matěj Kovář
    GOL 66 Nick Olij
    GOL 60 Tijn Smolenaars
    LAT 80 Sergiño Dest
    LAT 79 Mauro Júnior
    LAT 71 Kiliann Sildillia
    LAT 68 Filip Kostic
    ZAG 80 Lutsharel Geertruida
    ZAG 77 Yarek Gasiorowski
    ZAG 76 Ryan Flamingo
    ZAG 74 Armando Obispo
    ZAG 66 Adamo Nagalo
    ZAG 60 Fabian Merién
    MEI 80 Kodai Sano
    MEI 79 Paul Wanner
    MEI 79 Sven Mijnans
    MEI 78 Guus Til
    MEI 76 Jerdy Schouten
    MEI 72 Noah Fernandez
    MEI 61 Shuryjano Cornecion
    ATA 82 Ricardo Pepi
    ATA 81 Ruben van Bommel
    ATA 77 Esmir Bajraktarevic
    ATA 75 Dennis Man
    ATA 73 Sami Ouaissa
    ATA 70 Ayoni Santos
    ATA 68 Ivan Perisic
    ATA 67 Alassane Pléa
    ATA 66 Amir Bouhamdi
    ATA 66 Sam Lammers
    ATA 62 Mikkel Bro Hansen` },
  { id: 'FEY', nome: 'Feyenoord', bg: '#D80027', pais: 'Holanda', elenco: `
    GOL 71 Tjark Ernst
    GOL 64 Florian Kastenmeier
    GOL 60 Liam Bossin
    GOL 60 Mannou Berger
    LAT 81 Givairo Read
    LAT 76 Jordan Bos
    LAT 73 Javi López
    LAT 70 Gijs Smal
    LAT 62 Bart Nieuwkoop
    LAT 62 Mats Deijl
    ZAG 78 Mika Mármol
    ZAG 73 Tsuyoshi Watanabe
    ZAG 71 Thijs Kraaijeveld
    ZAG 71 Jeremiah St. Juste
    ZAG 67 Thomas Beelen
    ZAG 60 Tijme Wessels
    MEI 81 Luciano Valente
    MEI 80 Gjivai Zechiël
    MEI 79 Oussama Targhalline
    MEI 74 Sem Steijn
    MEI 73 Charles Vanhoutte
    MEI 71 Jakub Moder
    MEI 64 Tobias van den Elshout
    ATA 83 Anis Hadj Moussa
    ATA 77 Nacho Ferri
    ATA 73 Reiss Nelson
    ATA 70 Shaqueel van Persie
    ATA 68 Gonçalo Borges
    ATA 67 Gaoussou Diarra
    ATA 67 Jerayno Schaken
    ATA 60 Jivayno Zinhagel
    ATA 60 Theodoros Delianidis` },
  { id: 'CEL', nome: 'Celtic', bg: '#018749', pais: 'Escócia', elenco: `
    GOL 67 Sam Johnstone
    GOL 62 Viljami Sinisalo
    GOL 60 Ross Doohan
    LAT 73 Kieran Tierney
    LAT 73 Alistair Johnston
    LAT 67 Colby Donovan
    LAT 67 Jordan Lotomba
    LAT 64 Anthony Ralston
    LAT 60 Landon Emenalo
    ZAG 74 Cameron Carter-Vickers
    ZAG 73 Auston Trusty
    ZAG 70 Liam Scales
    ZAG 60 Dane Murray
    MEI 78 Benjamin Nygren
    MEI 74 Mika Baur
    MEI 73 Oliver Sørensen
    MEI 67 Callum McGregor
    MEI 66 Joël van den Berg
    MEI 65 Alex Oxlade-Chamberlain
    MEI 62 Luke McCowan
    ATA 77 Kasper Høgh
    ATA 74 Haissem Hassan
    ATA 73 Camilo Durán
    ATA 71 Sebastian Tounekti
    ATA 70 Jota
    ATA 65 Shumaira Mheuka
    ATA 60 James Forrest
    ATA 60 Callum Osmand` },
  { id: 'RAN', nome: 'Rangers', bg: '#1B458F', pais: 'Escócia', elenco: `
    GOL 72 Ivor Pandur
    GOL 61 Liam Kelly
    GOL 60 Rydnn McGuire
    LAT 73 Tuur Rommens
    LAT 71 Kosta Nedeljković
    LAT 69 Dujon Sterling
    LAT 68 James Penrice
    LAT 64 Ross McCrorie
    ZAG 78 Emmanuel Fernandez
    ZAG 74 Olwethu Makhanya
    ZAG 68 Ben Godfrey
    ZAG 65 John Souttar
    MEI 78 Nicolas Raskin
    MEI 72 Vanja Dragojevic
    MEI 71 Tochi Chukwuani
    MEI 71 Dan Neil
    MEI 66 Cammy Devlin
    MEI 66 José Cifuentes
    ATA 78 Youssef Chermiti
    ATA 75 Badredine Bouanani
    ATA 75 Kevin Kelsy
    ATA 73 Min-su Kim
    ATA 73 Djeidi Gassama
    ATA 71 Ryan Naderi
    ATA 70 Lawrence Shankland
    ATA 68 Daisuke Yokota
    ATA 67 Bojan Miovski
    ATA 66 Findlay Curtis
    ATA 60 Ross McCausland` },
  { id: 'GAL', nome: 'Galatasaray', bg: '#A90432', pais: 'Turquia', elenco: `
    GOL 78 Uğurcan Çakır
    GOL 66 Jankat Yılmaz
    GOL 60 Günay Güvenç
    GOL 60 Arda Yılmaz
    GOL 60 Enes Emre Büyük
    LAT 80 Wilfried Singo
    LAT 77 Roland Sallai
    LAT 74 Ismail Jakobs
    LAT 71 Eren Elmalı
    LAT 67 Kazımcan Karataş
    ZAG 79 El Chadaille Bitshiabu
    ZAG 79 Davinson Sánchez
    ZAG 74 Abdülkerim Bardakcı
    ZAG 64 Kaan Ayhan
    ZAG 60 Arda Ünyay
    MEI 82 Gabriel Sara
    MEI 82 Aleksey Batrakov
    MEI 80 Lesley Ugochukwu
    MEI 80 İlkay Gündoğan
    MEI 76 Lucas Torreira
    MEI 72 Mario Lemina
    MEI 70 Renato Nhaga
    MEI 60 Eyüp Aydın
    ATA 87 Victor Osimhen
    ATA 84 Rafael Leão
    ATA 82 Barış Alper Yılmaz
    ATA 79 Yunus Akgün
    ATA 79 Leroy Sané
    ATA 76 Deniz Gül
    ATA 60 Berat Luş
    ATA 60 Armando Güner
    ATA 60 Ada Yüzgeç` },
  { id: 'FEN', nome: 'Fenerbahçe', bg: '#163962', pais: 'Turquia', elenco: `
    GOL 83 Ederson
    GOL 60 Tarık Çetin
    GOL 60 Mert Günok
    GOL 60 Kuzey Sapaz
    LAT 79 Archie Brown
    LAT 73 Mert Müldür
    LAT 73 Nélson Semedo
    LAT 71 Levent Mercan
    LAT 67 Ognjen Mimović
    ZAG 79 Jayden Oosterwolde
    ZAG 77 Kojo Oppong
    ZAG 77 Nathan Aké
    ZAG 76 Milan Škriniar
    ZAG 70 Yiğit Efe Demir
    MEI 82 Mattéo Guendouzi
    MEI 78 İsmail Yüksek
    MEI 78 Marco Asensio
    MEI 75 N'Golo Kanté
    MEI 69 İrfan Can Kahveci
    MEI 68 Bartuğ Elmaz
    MEI 60 Mert Hakan Yandaş
    ATA 84 Mason Greenwood
    ATA 80 Dorgeles Nene
    ATA 79 Kerem Aktürkoğlu
    ATA 76 Vedat Muriqi
    ATA 76 Romelu Lukaku
    ATA 75 Oğuz Aydın
    ATA 60 Amara Diouf
    ATA 60 Alaettin Ekici
    ATA 60 Çağrı Balta` },
].map(c => ({
  ...c,
  escudo: `escudos/${c.id}.png`,
  jogadores: c.elenco.trim().split('\n').map(l => {
    const [pos, ovr, ...nome] = l.trim().split(/\s+/);
    return { id: `${c.id}:${nome.join(' ')}`, nome: nome.join(' '), pos, ovr: +ovr, clube: c.id };
  }),
}));
