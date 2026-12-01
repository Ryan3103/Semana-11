
// ==================================================
// pMusic - Dados dos álbuns e favoritos
// ==================================================

let dados = [];
let favoritos = [];
let graficoAlbuns = null;

let usuarioLogado = null;

try {

    usuarioLogado = JSON.parse(
        sessionStorage.getItem("usuarioLogado")
    );

} catch (erro) {

    usuarioLogado = null;

}


// ==================================================
// Carregar álbuns e favoritos da API
// ==================================================

async function carregarDados() {

    try {

        const resposta = await fetch("http://localhost:3000/albuns");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os álbuns.");
        }

        dados = await resposta.json();


        // Carregar favoritos do usuário logado

        if (usuarioLogado) {

            const respostaFavoritos = await fetch(
                `http://localhost:3000/favoritos?usuarioId=${encodeURIComponent(usuarioLogado.id)}`
            );

            if (!respostaFavoritos.ok) {
                throw new Error("Não foi possível carregar os favoritos.");
            }

            favoritos = await respostaFavoritos.json();

        }


        console.log("Álbuns carregados:", dados);
        console.log("Favoritos carregados:", favoritos);


        montarHome();

        montarDetalhes();

        montarGrafico();


    } catch (erro) {

        console.error("Erro ao carregar os dados:", erro);

        const lista = document.getElementById("lista");

        if (lista) {

            lista.innerHTML = `

                <div class="col-12">

                    <p class="text-center text-danger">
                        Erro ao carregar os dados.
                        Verifique se o servidor está funcionando.
                    </p>

                </div>

            `;

        }

    }

}


// ==================================================
// Verificar se um álbum está favoritado
// ==================================================

function estaFavoritado(albumId) {

    return favoritos.some(favorito =>
        String(favorito.albumId) === String(albumId)
    );

}


// ==================================================
// Criar card de álbum
// ==================================================

function criarCard(item) {

    const favoritado = estaFavoritado(item.id);

    return `

        <div class="col-12 col-md-4">

            <div class="card bg-black text-light border-secondary h-100 p-2">

                <a
                    href="detalhes.html?id=${encodeURIComponent(item.id)}"
                    class="text-decoration-none text-light"
                >

                    <img
                        src="${item.imagem}"
                        alt="Capa de ${item.titulo}"
                        class="card-img-top rounded-3 object-fit-cover capa-album"
                    >

                    <div class="card-body text-center">

                        <h3 class="h5 text-warning">
                            ${item.titulo}
                        </h3>

                        <p class="text-light small mb-1">
                            ${item.artista} (${item.ano})
                        </p>

                        <p class="text-secondary small mb-1">
                            ${item.tipo}
                        </p>

                        <p class="text-secondary small">
                            ${item.descricao || ""}
                        </p>

                    </div>

                </a>

                <div class="text-center pb-2">

                    <button
                        type="button"
                        class="btn btn-sm ${favoritado ? "btn-warning" : "btn-outline-warning"}"
                        data-favorito="${item.id}"
                    >

                        ${favoritado ? "♥ Favoritado" : "♡ Favoritar"}

                    </button>

                </div>

            </div>

        </div>

    `;

}


// ==================================================
// Adicionar ou remover favorito
// ==================================================

async function alternarFavorito(albumId) {

    if (!usuarioLogado) {

        alert("Você precisa entrar na sua conta para favoritar álbuns.");

        window.location.href = "login.html";

        return;

    }

    try {

        const favoritoExistente = favoritos.find(favorito =>
            String(favorito.albumId) === String(albumId)
        );


        // Remover favorito

        if (favoritoExistente) {

            const resposta = await fetch(
                `http://localhost:3000/favoritos/${encodeURIComponent(favoritoExistente.id)}`,
                {
                    method: "DELETE"
                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível remover o favorito.");
            }

        }


        // Adicionar favorito

        else {

            const novoFavorito = {

                usuarioId: usuarioLogado.id,

                albumId: Number(albumId)

            };

            const resposta = await fetch(
                "http://localhost:3000/favoritos",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(novoFavorito)

                }
            );

            if (!resposta.ok) {
                throw new Error("Não foi possível adicionar o favorito.");
            }

        }


        // Atualizar favoritos na memória

        const respostaAtualizada = await fetch(
            `http://localhost:3000/favoritos?usuarioId=${encodeURIComponent(usuarioLogado.id)}`
        );

        if (!respostaAtualizada.ok) {
            throw new Error("Não foi possível atualizar os favoritos.");
        }

        favoritos = await respostaAtualizada.json();


        // Atualizar interface

        if (document.getElementById("lista")) {
            filtrar();
        }

        if (document.getElementById("detalhes")) {
            montarDetalhes();
        }

        if (typeof montarFavoritos === "function") {
            montarFavoritos();
        }

    } catch (erro) {

        console.error("Erro ao atualizar favorito:", erro);

        alert("Não foi possível atualizar o favorito.");

    }

}


// ==================================================
// Normalizar textos para pesquisa
// ==================================================

function normalizar(texto) {

    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

}


// ==================================================
// Montar carrossel de destaques
// ==================================================

function montarDestaques() {

    const container = document.getElementById("lista-destaques");

    if (!container) return;

    const destaques = dados.filter(item => item.destaque);


    if (destaques.length === 0) {

        container.innerHTML = `

            <div class="carousel-item active">

                <div class="hero bg-black d-flex align-items-center justify-content-center">

                    <p class="text-secondary">
                        Nenhum álbum em destaque.
                    </p>

                </div>

            </div>

        `;

        return;

    }


    container.innerHTML = destaques.map((item, indice) => `

        <div class="carousel-item ${indice === 0 ? "active" : ""}">

            <div class="hero">

                <a href="./detalhes.html?id=${encodeURIComponent(item.id)}">

                    <img
                        src="${item.imagem}"
                        class="hero-img"
                        alt="Capa do álbum ${item.titulo}"
                    >

                </a>

                <div class="hero-texto">

                    <h2 class="fw-bold display-5 text-white mb-2">
                        ${item.titulo}
                    </h2>

                    <p class="text-light mb-3">
                        ${item.descricao || ""}
                    </p>

                </div>

            </div>

        </div>

    `).join("");

}


// ==================================================
// Renderizar lista de álbuns
// ==================================================

function renderizarLista(lista) {

    const container = document.getElementById("lista");

    const contador = document.getElementById("contador");

    if (!container) return;


    if (lista.length > 0) {

        container.innerHTML = lista.map(criarCard).join("");

    } else {

        container.innerHTML = `

            <div class="col-12">

                <p class="text-center text-secondary">
                    Nenhum álbum encontrado.
                    Tente pesquisar por outro termo.
                </p>

            </div>

        `;

    }


    if (contador) {

        contador.textContent =
            `${lista.length} ${lista.length === 1
                ? "álbum encontrado"
                : "álbuns encontrados"}`;

    }

}


// ==================================================
// Filtrar álbuns por título, descrição e artista
// ==================================================

function filtrar() {

    const campoAlbum = document.getElementById("busca-album");

    const campoArtista = document.getElementById("busca-artista");

    if (!campoAlbum || !campoArtista) return;


    const termoAlbum = normalizar(campoAlbum.value);

    const termoArtista = normalizar(campoArtista.value);


    const resultado = dados.filter(item => {

        const titulo = normalizar(item.titulo);

        const descricao = normalizar(item.descricao);

        const artista = normalizar(item.artista);


        const correspondeAlbum =
            titulo.includes(termoAlbum) ||
            descricao.includes(termoAlbum);

        const correspondeArtista =
            artista.includes(termoArtista);


        return correspondeAlbum && correspondeArtista;

    });


    renderizarLista(resultado);

}


// ==================================================
// Montar lista de artistas
// ==================================================

function montarArtistas() {

    const container = document.getElementById("lista-artistas");

    if (!container) return;


    const artistas = [...new Set(
        dados.map(item => item.artista)
    )];


    container.innerHTML = artistas.map(nome => {

        const quantidade = dados.filter(
            item => item.artista === nome
        ).length;


        return `

            <button
                type="button"
                class="btn btn-outline-warning rounded-pill"
                data-artista="${nome}"
            >

                ${nome} (${quantidade})

            </button>

        `;

    }).join("");

}


// ==================================================
// Montar página inicial
// ==================================================

function montarHome() {

    if (!document.getElementById("lista")) return;


    montarDestaques();

    renderizarLista(dados);

    montarArtistas();

}


// ==================================================
// Eventos da página inicial
// ==================================================

document.addEventListener("DOMContentLoaded", () => {

    const campoAlbum = document.getElementById("busca-album");

    const campoArtista = document.getElementById("busca-artista");

    const formulario = document.getElementById("form-busca");


    if (campoAlbum) {

        campoAlbum.addEventListener("input", filtrar);

    }


    if (campoArtista) {

        campoArtista.addEventListener("input", filtrar);

    }


    if (formulario) {

        formulario.addEventListener("submit", evento => {

            evento.preventDefault();

            filtrar();

        });


        formulario.addEventListener("reset", () => {

            setTimeout(() => {

                filtrar();

            }, 0);

        });

    }

});


// ==================================================
// Eventos dos botões de artistas e favoritos
// ==================================================

document.addEventListener("click", evento => {

    // Botão de favorito

    const botaoFavorito = evento.target.closest("[data-favorito]");

    if (botaoFavorito) {

        const albumId = botaoFavorito.dataset.favorito;

        alternarFavorito(albumId);

        return;

    }


    // Botão de artista

    const botaoArtista = evento.target.closest("[data-artista]");

    if (botaoArtista) {

        const campoAlbum = document.getElementById("busca-album");

        const campoArtista = document.getElementById("busca-artista");


        if (campoAlbum) {
            campoAlbum.value = "";
        }

        if (campoArtista) {
            campoArtista.value = botaoArtista.dataset.artista;
        }


        filtrar();


        const secaoAlbuns = document.getElementById("albuns");

        if (secaoAlbuns) {

            secaoAlbuns.scrollIntoView({
                behavior: "smooth"
            });

        }

    }

});


// ==================================================
// Montar página de detalhes
// ==================================================

function montarDetalhes() {

    const container = document.getElementById("detalhes");

    if (!container) return;


    const parametros = new URLSearchParams(window.location.search);

    const id = parametros.get("id");


    const item = dados.find(d =>
        String(d.id) === String(id)
    );


    if (!item) {

        container.innerHTML = `

            <div class="text-center">

                <h2 class="text-warning">
                    Álbum não encontrado
                </h2>

                <p class="text-secondary">
                    Não encontramos o álbum solicitado.
                </p>

                <a
                    href="index.html#albuns"
                    class="btn btn-warning rounded-pill px-4"
                >
                    Voltar aos álbuns
                </a>

            </div>

        `;

        return;

    }


    document.title = `${item.titulo} | pMusic`;


    const relacionados = dados.filter(d =>
        d.artista === item.artista &&
        String(d.id) !== String(item.id)
    );


    const fotos = item.fotos && item.fotos.length > 0
        ? item.fotos
        : [
            {
                titulo: `Capa de ${item.titulo}`,
                imagem: item.imagem
            }
        ];


    const faixas = item.faixas || [];

    const favoritado = estaFavoritado(item.id);


    container.innerHTML = `

        <!-- Informações principais -->

        <div class="row g-4 align-items-start">

            <div class="col-12 col-md-5">

                <img
                    src="${item.imagem}"
                    alt="Capa de ${item.titulo}"
                    class="img-fluid rounded-4 shadow w-100"
                >

            </div>

            <div class="col-12 col-md-7">

                <h1 class="text-warning fw-bold display-6">
                    ${item.titulo}
                </h1>

                <p class="text-secondary">
                    ${item.artista}
                </p>

                <button
                    type="button"
                    class="btn ${favoritado ? "btn-warning" : "btn-outline-warning"} mb-3"
                    data-favorito="${item.id}"
                >

                    ${favoritado ? "♥ Favoritado" : "♡ Favoritar"}

                </button>

                <hr class="border-secondary">

                <p>
                    <strong>Ano de lançamento:</strong> ${item.ano}
                </p>

                <p>
                    <strong>Classificação:</strong> ${item.tipo}
                </p>

                <p>
                    <strong>Gravadora:</strong> ${item.gravadora}
                </p>

                <p>
                    <strong>Gênero:</strong> ${item.genero}
                </p>

                <p>
                    <strong>Quantidade de faixas:</strong> ${item.quantidadeFaixas}
                </p>

                <hr class="border-secondary">

                <h2 class="h5 text-warning">
                    Sobre a obra
                </h2>

                <p>
                    ${item.conteudo || item.descricao || ""}
                </p>

                <a
                    href="index.html#albuns"
                    class="btn btn-outline-warning rounded-pill px-4 mt-3"
                >

                    Voltar aos álbuns

                </a>

            </div>

        </div>


        <!-- Lista de faixas -->

        <section class="mt-5">

            <h2 class="h4 text-warning mb-4">
                Lista de faixas
            </h2>

            <ol class="list-group list-group-numbered">

                ${faixas.map(faixa => `

                    <li class="list-group-item bg-black text-light border-secondary">
                        ${faixa}
                    </li>

                `).join("")}

            </ol>

        </section>


        <!-- Galeria de fotos -->

        <section class="mt-5">

            <h2 class="h4 text-warning mb-4">
                Galeria de fotos
            </h2>

            <div class="row g-4">

                ${fotos.map(foto => `

                    <div class="col-12 col-sm-6 col-lg-4">

                        <div class="card bg-black text-light border-secondary h-100">

                            <a
                                href="${foto.imagem}"
                                target="_blank"
                                rel="noopener noreferrer"
                            >

                                <img
                                    src="${foto.imagem}"
                                    alt="${foto.titulo}"
                                    class="card-img-top galeria-img"
                                >

                            </a>

                            <div class="card-body">

                                <h3 class="h6 text-center">
                                    ${foto.titulo}
                                </h3>

                            </div>

                        </div>

                    </div>

                `).join("")}

            </div>

        </section>


        <!-- Álbuns relacionados -->

        ${relacionados.length > 0 ? `

            <section class="mt-5">

                <h2 class="h4 mb-4 text-warning">
                    Mais de ${item.artista}
                </h2>

                <div class="row g-4">

                    ${relacionados.map(criarCard).join("")}

                </div>

            </section>

        ` : ""}

    `;

}


// ==================================================
// Gráfico de álbuns por ano
// ==================================================

function montarGrafico() {

    const canvas = document.getElementById("grafico-albuns");

    if (!canvas || typeof Chart === "undefined") return;


    // Agrupar os álbuns por ano

    const quantidadePorAno = {};

    dados.forEach(item => {

        const ano = item.ano;

        if (!ano) return;

        quantidadePorAno[ano] = (quantidadePorAno[ano] || 0) + 1;

    });


    // Ordenar os anos

    const anos = Object.keys(quantidadePorAno).sort(
        (a, b) => Number(a) - Number(b)
    );

    const quantidades = anos.map(
        ano => quantidadePorAno[ano]
    );


    // Destruir gráfico anterior, se existir

    if (graficoAlbuns) {

        graficoAlbuns.destroy();

    }


    // Criar gráfico

    graficoAlbuns = new Chart(canvas, {

        type: "bar",

        data: {

            labels: anos,

            datasets: [{

                label: "Quantidade de álbuns",

                data: quantidades,

                backgroundColor: "#ffc107",

                borderColor: "#ffc107",

                borderWidth: 1,

                borderRadius: 6

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {

                        color: "#ffffff"

                    }

                }

            },

            scales: {

                x: {

                    ticks: {

                        color: "#ffffff"

                    },

                    title: {

                        display: true,

                        text: "Ano de lançamento",

                        color: "#ffc107"

                    },

                    grid: {

                        color: "#333333"

                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {

                        precision: 0,

                        color: "#ffffff"

                    },

                    title: {

                        display: true,

                        text: "Quantidade de álbuns",

                        color: "#ffc107"

                    },

                    grid: {

                        color: "#333333"

                    }

                }

            }

        }

    });

}


// ==================================================
// Inicialização
// ==================================================

carregarDados();
