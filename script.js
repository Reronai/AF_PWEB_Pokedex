const formulario = document.getElementById("formulario-busca");
const campoPokemon = document.getElementById("campo-pokemon");
const listaSugestoes = document.getElementById("lista-sugestoes");
const mensagemStatus = document.getElementById("mensagem-status");
const cartaoResultado = document.getElementById("cartao-resultado");
const numeroPokemon = document.getElementById("numero-pokemon");
const nomePokemon = document.getElementById("nome-pokemon");
const imagemPokemon = document.getElementById("imagem-pokemon");
const botaoShiny = document.getElementById("botao-shiny");
const botaoSom = document.getElementById("botao-som");
const tiposPokemon = document.getElementById("tipos-pokemon");
const alturaPokemon = document.getElementById("altura-pokemon");
const caixaEvolucoes = document.getElementById("caixa-evolucoes");
const listaEvolucoes = document.getElementById("lista-evolucoes");
const botaoPokedex = document.getElementById("botao-pokedex");
const descricaoPokedex = document.getElementById("descricao-pokedex");

const classesForma = {
  normal: "botao-forma",
  forma: "botao-forma forma-alternativa",
  mega: "botao-forma forma-mega",
  gmax: "botao-forma forma-gmax"
};

let nomesPokemons = [];
let urlEspecieAtual = "";
let imagemNormalAtual = "";
let imagemShinyAtual = "";
let mostrandoShiny = false;
let urlSomAtual = "";

function carregarNomes() {
  fetch("https://pokeapi.co/api/v2/pokemon?limit=1302")
    .then(function (resposta) {
      return resposta.json();
    })
    .then(function (dados) {
      for (let i = 0; i < dados.results.length; i++) {
        nomesPokemons.push(dados.results[i].name);
      }
    })
    .catch(function () {});
}

function esconderSugestoes() {
  listaSugestoes.innerHTML = "";
  listaSugestoes.classList.add("escondido");
}

function mostrarSugestoes() {
  const digitado = campoPokemon.value.trim().toLowerCase();
  esconderSugestoes();

  if (!digitado) return;

  const encontrados = [];
  for (let i = 0; i < nomesPokemons.length; i++) {
    if (nomesPokemons[i].includes(digitado)) {
      encontrados.push(nomesPokemons[i]);
      if (encontrados.length === 6) break;
    }
  }

  for (let i = 0; i < encontrados.length; i++) {
    const item = document.createElement("li");
    item.className = "item-sugestao";
    item.textContent = encontrados[i];

    item.addEventListener("click", function () {
      campoPokemon.value = encontrados[i];
      esconderSugestoes();
      buscarPokemon(encontrados[i]);
    });

    listaSugestoes.appendChild(item);
  }

  if (encontrados.length > 0) {
    listaSugestoes.classList.remove("escondido");
  }
}

function extrairNomesDaCadeia(noAtual, listaNomes) {
  listaNomes.push(noAtual.species.name);

  for (let i = 0; i < noAtual.evolves_to.length; i++) {
    extrairNomesDaCadeia(noAtual.evolves_to[i], listaNomes);
  }
}

function criarBotoesFormas(nomes, tipoForma) {
  for (let i = 0; i < nomes.length; i++) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = classesForma[tipoForma] || classesForma.normal;
    botao.textContent = nomes[i];

    botao.addEventListener("click", function () {
      campoPokemon.value = nomes[i];
      buscarPokemon(nomes[i]);
    });

    listaEvolucoes.appendChild(botao);
  }
}

function carregarEvolucoes(urlEspecie, nomeAtual) {
  caixaEvolucoes.classList.add("escondido");
  listaEvolucoes.innerHTML = "";

  fetch(urlEspecie)
    .then(function (resposta) {
      if (!resposta.ok) throw new Error("Erro na espécie");
      return resposta.json();
    })
    .then(function (dadosEspecie) {
      const megas = [];
      const gmaxList = [];
      const outrasFormasVariedade = [];

      for (let i = 0; i < dadosEspecie.varieties.length; i++) {
        const nomeVariedade = dadosEspecie.varieties[i].pokemon.name;
        if (nomeVariedade === nomeAtual) continue;

        if (nomeVariedade.includes("-mega")) {
          megas.push(nomeVariedade);
        } else if (nomeVariedade.includes("-gmax")) {
          gmaxList.push(nomeVariedade);
        } else {
          outrasFormasVariedade.push(nomeVariedade);
        }
      }

      return fetch(dadosEspecie.evolution_chain.url)
        .then(function (respostaCadeia) {
          if (!respostaCadeia.ok) throw new Error("Erro na cadeia evolutiva");
          return respostaCadeia.json();
        })
        .then(function (dadosCadeia) {
          const todosDaLinha = [];
          extrairNomesDaCadeia(dadosCadeia.chain, todosDaLinha);

          const evolucoes = [];
          for (let i = 0; i < todosDaLinha.length; i++) {
            if (todosDaLinha[i] !== nomeAtual && !nomeAtual.includes(todosDaLinha[i])) {
              evolucoes.push(todosDaLinha[i]);
            }
          }

          const totalFormas =
            evolucoes.length +
            outrasFormasVariedade.length +
            megas.length +
            gmaxList.length;

          if (totalFormas === 0) return;

          criarBotoesFormas(evolucoes, "normal");
          criarBotoesFormas(outrasFormasVariedade, "forma");
          criarBotoesFormas(megas, "mega");
          criarBotoesFormas(gmaxList, "gmax");

          caixaEvolucoes.classList.remove("escondido");
        });
    })
    .catch(function () {
      caixaEvolucoes.classList.add("escondido");
    });
}

function mostrarPokemon(dados) {
  mensagemStatus.textContent = "";

  const numeroFormatado = String(dados.id).padStart(4, "0");
  numeroPokemon.textContent = "National Dex #" + numeroFormatado;
  nomePokemon.textContent = dados.name;

  imagemNormalAtual = dados.sprites.front_default || "";
  imagemShinyAtual = dados.sprites.front_shiny || "";
  mostrandoShiny = false;
  botaoShiny.textContent = "Ver Shiny";

  imagemPokemon.src = imagemNormalAtual;
  imagemPokemon.alt = imagemNormalAtual ? "Foto do " + dados.name : "Sem imagem disponível";
  botaoShiny.classList.toggle("escondido", !imagemShinyAtual);

  urlSomAtual = dados.cries && dados.cries.latest ? dados.cries.latest : "";
  botaoSom.classList.toggle("escondido", !urlSomAtual);

  tiposPokemon.innerHTML = "";
  for (let i = 0; i < dados.types.length; i++) {
    const tipoItem = document.createElement("li");
    tipoItem.className = "etiqueta-tipo";
    tipoItem.textContent = dados.types[i].type.name;
    tiposPokemon.appendChild(tipoItem);
  }

  const alturaEmMetros = (dados.height / 10).toFixed(2).replace(".", ",");
  alturaPokemon.textContent = alturaEmMetros + " m";

  urlEspecieAtual = dados.species.url;
  descricaoPokedex.textContent = "";
  descricaoPokedex.classList.add("escondido");
  botaoPokedex.textContent = "Ver descrição da Pokédex";

  cartaoResultado.classList.remove("escondido");
  carregarEvolucoes(dados.species.url, dados.name);
}

function alternarShiny() {
  mostrandoShiny = !mostrandoShiny;
  imagemPokemon.src = mostrandoShiny ? imagemShinyAtual : imagemNormalAtual;
  botaoShiny.textContent = mostrandoShiny ? "Ver Normal" : "Ver Shiny";
}

function tocarSom() {
  if (!urlSomAtual) return;
  const audio = new Audio(urlSomAtual);
  audio.play();
}

function buscarDescricaoPokedex() {
  if (!descricaoPokedex.classList.contains("escondido")) {
    descricaoPokedex.classList.add("escondido");
    botaoPokedex.textContent = "Ver descrição da Pokédex";
    return;
  }

  if (!urlEspecieAtual) return;

  descricaoPokedex.textContent = "Carregando descrição...";
  descricaoPokedex.classList.remove("escondido");

}

function buscarPokemon(nome) {
  const nomeLimpo = nome.trim().toLowerCase();
  esconderSugestoes();
  cartaoResultado.classList.add("escondido");

  if (!nomeLimpo) {
    mensagemStatus.textContent = "Por favor, digite o nome de um Pokémon.";
    return;
  }

  mensagemStatus.textContent = "Buscando...";

  fetch("https://pokeapi.co/api/v2/pokemon/" + nomeLimpo)
    .then(function (resposta) {
      if (!resposta.ok) throw new Error("Não encontrado");
      return resposta.json();
    })
    .then(function (dados) {
      mostrarPokemon(dados);
    })
    .catch(function () {
      mensagemStatus.textContent = "Pokémon não encontrado ou erro na consulta.";
    });
}

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  buscarPokemon(campoPokemon.value);
});

campoPokemon.addEventListener("input", mostrarSugestoes);
botaoShiny.addEventListener("click", alternarShiny);
botaoSom.addEventListener("click", tocarSom);
botaoPokedex.addEventListener("click", buscarDescricaoPokedex);

carregarNomes();