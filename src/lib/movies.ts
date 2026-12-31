export type Movie = {
  tmdbId: number;
  imdbId: string;
  title: string;
  originalTitle: string;
  year: number;
  runtime: number;
  rating: number;
  genres: string[];
  overview: string;
  poster: string;
  backdrop?: string;
};

export const OPENING_ID = 550;

export const FILTERS = [
  "Todos",
  "Ação",
  "Drama",
  "Ficção",
  "Crime",
  "Suspense",
  "Animação",
  "Brasil",
] as const;

export type Filter = (typeof FILTERS)[number];

export const MOVIES: Movie[] = [
  {
    tmdbId: 550,
    imdbId: "tt0137523",
    title: "Clube da Luta",
    originalTitle: "Fight Club",
    year: 1999,
    runtime: 139,
    rating: 8.4,
    genres: ["Drama", "Suspense"],
    overview:
      "Um escriturário insone cruza com um vendedor de sabão e os dois abrem um clube em que estranhos se enfrentam para sentir alguma coisa. A noite começa como válvula de escape e termina como outra coisa.",
    poster: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    backdrop: "/hZkgoQYus5vegHoetLkCJzb17zJ.jpg",
  },
  {
    tmdbId: 155,
    imdbId: "tt0468569",
    title: "Batman: O Cavaleiro das Trevas",
    originalTitle: "The Dark Knight",
    year: 2008,
    runtime: 152,
    rating: 8.5,
    genres: ["Ação", "Crime"],
    overview:
      "Com Gotham quase sob controle, Batman enfrenta um criminoso que não quer dinheiro: quer provar que a cidade quebra se alguém empurrar o bastante.",
    poster: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
  {
    tmdbId: 27205,
    imdbId: "tt1375666",
    title: "A Origem",
    originalTitle: "Inception",
    year: 2010,
    runtime: 148,
    rating: 8.4,
    genres: ["Ficção", "Ação"],
    overview:
      "Um ladrão que entra em sonhos recebe a tarefa inversa: plantar uma ideia, e não roubá-la. Cada camada de sono cobra um preço mais concreto.",
    poster: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
  },
  {
    tmdbId: 157336,
    imdbId: "tt0816692",
    title: "Interestelar",
    originalTitle: "Interstellar",
    year: 2014,
    runtime: 169,
    rating: 8.4,
    genres: ["Ficção", "Drama"],
    overview:
      "A Terra está secando. Um piloto atravessa um buraco de minhoca em busca de outro lar, enquanto o relógio na fazenda da filha corre em outra velocidade.",
    poster: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    tmdbId: 680,
    imdbId: "tt0110912",
    title: "Pulp Fiction: Tempo de Violência",
    originalTitle: "Pulp Fiction",
    year: 1994,
    runtime: 154,
    rating: 8.5,
    genres: ["Crime"],
    overview:
      "Histórias de pistoleiros, uma dançarina e uma mala se cruzam fora de ordem. O filme trata o submundo como conversa de bar que de repente vira tiro.",
    poster: "/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
  },
  {
    tmdbId: 603,
    imdbId: "tt0133093",
    title: "Matrix",
    originalTitle: "The Matrix",
    year: 1999,
    runtime: 136,
    rating: 8.2,
    genres: ["Ficção", "Ação"],
    overview:
      "Um programador descobre que a cidade em que vive é um sistema. A escolha entre a pílula e a cadeira define se ele volta a dormir ou aprende a cair.",
    poster: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
  },
  {
    tmdbId: 496243,
    imdbId: "tt6751668",
    title: "Parasita",
    originalTitle: "기생충",
    year: 2019,
    runtime: 132,
    rating: 8.5,
    genres: ["Drama", "Suspense"],
    overview:
      "Uma família sem emprego se infiltra na casa de outra, um posto de cada vez. A comédia da esperteza desce a escada até o porão.",
    poster: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
  },
  {
    tmdbId: 129,
    imdbId: "tt0245429",
    title: "A Viagem de Chihiro",
    originalTitle: "千と千尋の神隠し",
    year: 2001,
    runtime: 125,
    rating: 8.5,
    genres: ["Animação"],
    overview:
      "Chihiro entra num balneário de espíritos para recuperar os pais. O trabalho, o nome e a memória são a moeda do lugar.",
    poster: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
  },
  {
    tmdbId: 244786,
    imdbId: "tt2582802",
    title: "Whiplash: Em Busca da Perfeição",
    originalTitle: "Whiplash",
    year: 2014,
    runtime: 107,
    rating: 8.4,
    genres: ["Drama"],
    overview:
      "Um baterista de conservatório encontra um maestro que trata o erro como insulto. A aula vira duelo, e o duelo vira o único jeito de tocar.",
    poster: "/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
  },
  {
    tmdbId: 438631,
    imdbId: "tt1160419",
    title: "Duna",
    originalTitle: "Dune",
    year: 2021,
    runtime: 155,
    rating: 7.8,
    genres: ["Ficção"],
    overview:
      "O herdeiro de uma casa nobre chega a um planeta de deserto, especiaria e profecia. A paisagem é maior do que qualquer plano de conquista.",
    poster: "/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
  },
  {
    tmdbId: 872585,
    imdbId: "tt15398776",
    title: "Oppenheimer",
    originalTitle: "Oppenheimer",
    year: 2023,
    runtime: 181,
    rating: 8.1,
    genres: ["Drama"],
    overview:
      "A corrida para construir a bomba e o julgamento de quem a entregou ao mundo. Ciência, política e culpa ocupam o mesmo auditório.",
    poster: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
  },
  {
    tmdbId: 238,
    imdbId: "tt0068646",
    title: "O Poderoso Chefão",
    originalTitle: "The Godfather",
    year: 1972,
    runtime: 175,
    rating: 8.7,
    genres: ["Crime", "Drama"],
    overview:
      "O casamento da filha abre a porta de uma família que resolve problemas fora da lei. O filho que não queria o posto é quem acaba sentado nele.",
    poster: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
  },
  {
    tmdbId: 598,
    imdbId: "tt0317248",
    title: "Cidade de Deus",
    originalTitle: "Cidade de Deus",
    year: 2002,
    runtime: 130,
    rating: 8.4,
    genres: ["Crime", "Drama", "Brasil"],
    overview:
      "No conjunto carioca, um menino com câmera cresce ao lado de quem escolheu o tráfico. Décadas passam em corte seco, da bola de futebol ao fuzil.",
    poster: "/k7eYdWvhYQyRQoU2TB2A2Xu2TfD.jpg",
  },
  {
    tmdbId: 475557,
    imdbId: "tt7286456",
    title: "Coringa",
    originalTitle: "Joker",
    year: 2019,
    runtime: 122,
    rating: 8.1,
    genres: ["Drama", "Crime"],
    overview:
      "Um palhaço de festa sem plateia atravessa Gotham à beira do colapso. O riso chega tarde, e a cidade decide o que fazer com ele.",
    poster: "/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
  },
  {
    tmdbId: 324857,
    imdbId: "tt4633694",
    title: "Homem-Aranha no Aranhaverso",
    originalTitle: "Spider-Man: Into the Spider-Verse",
    year: 2018,
    runtime: 117,
    rating: 8.4,
    genres: ["Animação", "Ação"],
    overview:
      "Miles Morales ganha o uniforme no meio de um colisor de realidades. Cada aranha chega com um traço diferente, e a cidade também.",
    poster: "/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
  },
  {
    tmdbId: 313369,
    imdbId: "tt3783958",
    title: "La La Land: Cantando Estações",
    originalTitle: "La La Land",
    year: 2016,
    runtime: 128,
    rating: 7.9,
    genres: ["Drama"],
    overview:
      "Uma atriz e um pianista de jazz se encontram em Los Angeles entre congestionamentos e testes. O número musical é bonito; a agenda, nem tanto.",
    poster: "/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
  },
  {
    tmdbId: 98,
    imdbId: "tt0172495",
    title: "Gladiador",
    originalTitle: "Gladiator",
    year: 2000,
    runtime: 155,
    rating: 8.2,
    genres: ["Ação", "Drama"],
    overview:
      "Um general romano é reduzido a escravo de arena e vira espetáculo do imperador que destruiu sua casa. A plateia pede o nome dele.",
    poster: "/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg",
  },
  {
    tmdbId: 13,
    imdbId: "tt0109830",
    title: "Forrest Gump",
    originalTitle: "Forrest Gump",
    year: 1994,
    runtime: 142,
    rating: 8.5,
    genres: ["Drama"],
    overview:
      "Um homem simples atravessa décadas da história americana sem pedir licença. O banco do ponto de ônibus é só o começo da conta.",
    poster: "/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
  },
  {
    tmdbId: 19995,
    imdbId: "tt0499549",
    title: "Avatar",
    originalTitle: "Avatar",
    year: 2009,
    runtime: 162,
    rating: 7.6,
    genres: ["Ficção", "Ação"],
    overview:
      "Um fuzileiro enviado a Pandora passa a habitar um corpo feito para aquele mundo. A missão de extração e a floresta não cabem no mesmo plano.",
    poster: "/gKY6q7SjCkAU6FqvqWybDYgUKIF.jpg",
  },
  {
    tmdbId: 545611,
    imdbId: "tt6710474",
    title: "Tudo em Todo o Lugar ao Mesmo Tempo",
    originalTitle: "Everything Everywhere All at Once",
    year: 2022,
    runtime: 139,
    rating: 7.8,
    genres: ["Ficção", "Ação"],
    overview:
      "Numa auditoria da receita, uma lavanderia vira portal. A dona do negócio precisa encarar todas as vidas que não viveu, inclusive a mais quieta.",
    poster: "/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
  },
  {
    tmdbId: 278,
    imdbId: "tt0111161",
    title: "Um Sonho de Liberdade",
    originalTitle: "The Shawshank Redemption",
    year: 1994,
    runtime: 142,
    rating: 8.7,
    genres: ["Drama"],
    overview:
      "Dois homens se cruzam numa prisão e passam décadas cavando, cada um do seu jeito, uma saída que o muro não vê.",
    poster: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    tmdbId: 120,
    imdbId: "tt0120737",
    title: "O Senhor dos Anéis: A Sociedade do Anel",
    originalTitle: "The Lord of the Rings: The Fellowship of the Ring",
    year: 2001,
    runtime: 178,
    rating: 8.4,
    genres: ["Ação", "Ficção"],
    overview:
      "Um anel precisa sair do Condado. Nove viajantes atravessam a montanha antes que a companhia se quebre.",
    poster: "/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
  },
  {
    tmdbId: 122,
    imdbId: "tt0167260",
    title: "O Senhor dos Anéis: O Retorno do Rei",
    originalTitle: "The Lord of the Rings: The Return of the King",
    year: 2003,
    runtime: 201,
    rating: 8.5,
    genres: ["Ação", "Ficção"],
    overview:
      "A guerra chega ao portão enquanto dois hobbits sobem a montanha com o que resta da missão.",
    poster: "/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg",
  },
  {
    tmdbId: 11,
    imdbId: "tt0076759",
    title: "Star Wars: Uma Nova Esperança",
    originalTitle: "Star Wars",
    year: 1977,
    runtime: 121,
    rating: 8.2,
    genres: ["Ficção", "Ação"],
    overview:
      "Uma fazenda, um droide e uma princesa puxam um piloto para uma guerra que já estava no céu.",
    poster: "/6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg",
  },
  {
    tmdbId: 597,
    imdbId: "tt0120338",
    title: "Titanic",
    originalTitle: "Titanic",
    year: 1997,
    runtime: 194,
    rating: 7.9,
    genres: ["Drama"],
    overview:
      "Num transatlântico que se diz inafundável, um desenho e uma passagem de terceira classe mudam a noite.",
    poster: "/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
  },
  {
    tmdbId: 807,
    imdbId: "tt0114369",
    title: "Seven: Os Sete Crimes Capitais",
    originalTitle: "Se7en",
    year: 1995,
    runtime: 127,
    rating: 8.4,
    genres: ["Crime", "Suspense"],
    overview:
      "Dois detetives seguem uma série de mortes alinhadas aos pecados. A cidade está sempre chovendo.",
    poster: "/69Sns8WoET6CfaYlIkHbla4l7nC.jpg",
  },
  {
    tmdbId: 769,
    imdbId: "tt0099685",
    title: "Os Bons Companheiros",
    originalTitle: "Goodfellas",
    year: 1990,
    runtime: 145,
    rating: 8.5,
    genres: ["Crime", "Drama"],
    overview:
      "Um garoto entra para a família e descobre que a vida boa tem horário, conta e um fim feio.",
    poster: "/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg",
  },
  {
    tmdbId: 1124,
    imdbId: "tt0482571",
    title: "O Grande Truque",
    originalTitle: "The Prestige",
    year: 2006,
    runtime: 130,
    rating: 8.2,
    genres: ["Drama", "Suspense"],
    overview:
      "Dois mágicos passam a vida tentando roubar o número um do outro. O truque custa mais do que o aplauso.",
    poster: "/bdN3gXuIZYaJP7ftKK2sU0nPtEA.jpg",
  },
  {
    tmdbId: 68718,
    imdbId: "tt1853728",
    title: "Django Livre",
    originalTitle: "Django Unchained",
    year: 2012,
    runtime: 165,
    rating: 8.2,
    genres: ["Drama", "Ação"],
    overview:
      "Um caçador de recompensas e um homem escravizado atravessam o sul atrás de uma fazenda e de um nome.",
    poster: "/2oZklIzUbvZXXzIFzv7Hi68d6xf.jpg",
  },
  {
    tmdbId: 76341,
    imdbId: "tt1392190",
    title: "Mad Max: Estrada da Fúria",
    originalTitle: "Mad Max: Fury Road",
    year: 2015,
    runtime: 120,
    rating: 7.6,
    genres: ["Ação"],
    overview:
      "Um comboio foge pelo deserto. Quase não há pausa: a estrada é o filme inteiro.",
    poster: "/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg",
  },
  {
    tmdbId: 335984,
    imdbId: "tt1856101",
    title: "Blade Runner 2049",
    originalTitle: "Blade Runner 2049",
    year: 2017,
    runtime: 164,
    rating: 7.6,
    genres: ["Ficção"],
    overview:
      "Um policial descobre um segredo que não devia existir e sai atrás de quem sumiu décadas antes.",
    poster: "/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
  },
  {
    tmdbId: 194,
    imdbId: "tt0211915",
    title: "O Fabuloso Destino de Amélie Poulain",
    originalTitle: "Le Fabuleux Destin d'Amélie Poulain",
    year: 2001,
    runtime: 122,
    rating: 7.9,
    genres: ["Drama"],
    overview:
      "Uma garçonete de Montmartre mexe na vida dos outros com bilhetes, fotos e um jardim anão.",
    poster: "/nSxDa3M9aMvGVLoItzWTepQ5h5d.jpg",
  },
  {
    tmdbId: 372058,
    imdbId: "tt5311514",
    title: "Seu Nome",
    originalTitle: "君の名は。",
    year: 2016,
    runtime: 106,
    rating: 8.5,
    genres: ["Animação"],
    overview:
      "Dois adolescentes acordam um no corpo do outro, separados por cidade e por tempo.",
    poster: "/q719jXXEzOoYaps6babgKnONONX.jpg",
  },
  {
    tmdbId: 128,
    imdbId: "tt0119698",
    title: "Princesa Mononoke",
    originalTitle: "もののけ姫",
    year: 1997,
    runtime: 134,
    rating: 8.3,
    genres: ["Animação"],
    overview:
      "Um príncipe ferido entra na guerra entre a floresta e a fundição. Nenhum dos lados cabe inteiro.",
    poster: "/jHWmNr7m544fJ8eItsfNk8fs2Ed.jpg",
  },
  {
    tmdbId: 569094,
    imdbId: "tt9362722",
    title: "Homem-Aranha: Através do Aranhaverso",
    originalTitle: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    runtime: 140,
    rating: 8.4,
    genres: ["Animação", "Ação"],
    overview:
      "Miles atravessa universos e encontra uma sociedade de aranhas que não quer o mesmo final que ele.",
    poster: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
  },
  {
    tmdbId: 414906,
    imdbId: "tt1877830",
    title: "Batman",
    originalTitle: "The Batman",
    year: 2022,
    runtime: 176,
    rating: 7.7,
    genres: ["Ação", "Crime"],
    overview:
      "Um Batman no segundo ano segue um charada pela chuva de Gotham. O caso é político antes de ser máscara.",
    poster: "/74xTEgt7R36Fpooo50r9T25onhq.jpg",
  },
  {
    tmdbId: 361743,
    imdbId: "tt1745960",
    title: "Top Gun: Maverick",
    originalTitle: "Top Gun: Maverick",
    year: 2022,
    runtime: 130,
    rating: 8.2,
    genres: ["Ação"],
    overview:
      "Um piloto que não saiu da cabine volta para treinar uma turma numa missão que mal cabe no mapa.",
    poster: "/62HCnUTziyWcpDaBO2i1DX17ljH.jpg",
  },
  {
    tmdbId: 1422,
    imdbId: "tt0407887",
    title: "Os Infiltrados",
    originalTitle: "The Departed",
    year: 2006,
    runtime: 151,
    rating: 8.2,
    genres: ["Crime", "Drama"],
    overview:
      "Um policial dentro da máfia e um mafioso dentro da polícia se procuram em Boston sem saber o rosto.",
    poster: "/nT97ifVT2J1yMQmeq20Qblg61T.jpg",
  },
  {
    tmdbId: 11324,
    imdbId: "tt1130884",
    title: "Ilha do Medo",
    originalTitle: "Shutter Island",
    year: 2010,
    runtime: 138,
    rating: 8.2,
    genres: ["Suspense"],
    overview:
      "Dois agentes desembarcam num hospital psiquiátrico para achar uma paciente que sumiu da cela trancada.",
    poster: "/kve20tXwUZpu4GUX8l6X7Z4jmL6.jpg",
  },
  {
    tmdbId: 354912,
    imdbId: "tt2380307",
    title: "Viva: A Vida é uma Festa",
    originalTitle: "Coco",
    year: 2017,
    runtime: 105,
    rating: 8.2,
    genres: ["Animação"],
    overview:
      "Um menino que quer ser músico atravessa a terra dos mortos atrás de um retrato e de uma música.",
    poster: "/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg",
  },
  {
    tmdbId: 10681,
    imdbId: "tt0910970",
    title: "WALL·E",
    originalTitle: "WALL·E",
    year: 2008,
    runtime: 98,
    rating: 8.1,
    genres: ["Animação", "Ficção"],
    overview:
      "Um robô compactador ainda junta sucata na Terra vazia quando uma sonda muda a rota do dia.",
    poster: "/hbhFnRzzg6ZDmm8YAmxBnQpQIPh.jpg",
  },
  {
    tmdbId: 24,
    imdbId: "tt0266697",
    title: "Kill Bill: Volume 1",
    originalTitle: "Kill Bill: Vol. 1",
    year: 2003,
    runtime: 111,
    rating: 8.1,
    genres: ["Ação"],
    overview:
      "Uma noiva acorda de um coma com uma lista. O primeiro nome está do outro lado do oceano.",
    poster: "/v7TaX8kXMXs5yFFGR41guUDNcnB.jpg",
  },
  {
    tmdbId: 274,
    imdbId: "tt0102926",
    title: "O Silêncio dos Inocentes",
    originalTitle: "The Silence of the Lambs",
    year: 1991,
    runtime: 118,
    rating: 8.3,
    genres: ["Crime", "Suspense"],
    overview:
      "Uma agente em formação troca informações com um canibal preso para chegar a outro assassino a tempo.",
    poster: "/rplLJ2hPcOQmkFhTqUte0MkEaO2.jpg",
  },
  {
    tmdbId: 693134,
    imdbId: "tt15239678",
    title: "Duna: Parte Dois",
    originalTitle: "Dune: Part Two",
    year: 2024,
    runtime: 166,
    rating: 8.1,
    genres: ["Ficção", "Ação"],
    overview:
      "Paul entra no deserto de vez. A profecia cresce mais rápido do que qualquer plano de guerra.",
    poster: "/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg",
  },
];

const byId = new Map(MOVIES.map((movie) => [String(movie.tmdbId), movie]));
const byImdb = new Map(MOVIES.map((movie) => [movie.imdbId, movie]));

export function isEmbedId(id: string): boolean {
  return /^\d{1,10}$/.test(id) || /^tt\d{5,12}$/.test(id);
}

export function findMovie(id: string): Movie | undefined {
  return byId.get(id) ?? byImdb.get(id);
}

export function isFilter(value: string): value is Filter {
  return (FILTERS as readonly string[]).includes(value);
}

export function posterUrl(path: string, size: "w342" | "w780" | "w1280" = "w342"): string {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function embedSrc(id: string): string {
  return `https://vidsrc.sh/embed/movie/${encodeURIComponent(id)}`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

export function matchesQuery(movie: Movie, query: string, filter: Filter): boolean {
  const genreOk = filter === "Todos" || movie.genres.includes(filter);
  if (!genreOk) return false;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    movie.title.toLowerCase().includes(q) ||
    movie.originalTitle.toLowerCase().includes(q) ||
    movie.genres.some((genre) => genre.toLowerCase().includes(q)) ||
    String(movie.tmdbId) === q ||
    movie.imdbId.toLowerCase() === q
  );
}

export function relatedMovies(movie: Movie, limit = 8): Movie[] {
  const primary = movie.genres[0];
  const same = MOVIES.filter((item) => item.tmdbId !== movie.tmdbId && item.genres.includes(primary));
  const rest = MOVIES.filter(
    (item) => item.tmdbId !== movie.tmdbId && !same.some((pick) => pick.tmdbId === item.tmdbId),
  );
  return [...same, ...rest].slice(0, limit);
}
