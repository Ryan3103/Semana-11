
const API_ALBUNS = "http://localhost:3000/albuns";
const API_FAVORITOS = "http://localhost:3000/favoritos";

const usuarioFavoritos = JSON.parse(
    sessionStorage.getItem("usuarioLogado")
);


// ==================================================
// Carregar favoritos do usuário
// ==================================================

async function carregarFavoritos() {

    const container = document.getElementById("lista-favoritos");

    if (!usuarioFavoritos) {

        container.innerHTML = `
            <div class="col-12 text-center">

                <h2 class="text-warning">
                    Você precisa entrar na sua conta.
                </h2>

                <p class="text-secondary">
                    Faça login para visualizar seus favoritos.
                </p>

                <a href="login.html" class="btn btn-warning">
                    Entrar
                </a>

            </div>
        `;

        return;
    }

    try {

        const respostaFavoritos = await fetch(
            `${API_FAVORITOS}?usuarioId=${encodeURIComponent(usuarioFavoritos.id)}`
        );

        if (!respostaFavoritos.ok) {
            throw new Error("Erro ao buscar favoritos.");
        }

        const favoritos = await respostaFavoritos.json();


        const respostaAlbuns = await fetch(API_ALBUNS);

        if (!respostaAlbuns.ok) {
            throw new Error("Erro ao buscar álbuns.");
        }

        const albuns = await respostaAlbuns.json();


        // Encontrar os álbuns correspondentes aos favoritos

        const albunsFavoritos = albuns.filter(album =>
            favoritos.some(favorito =>
                String(favorito.albumId) === String(album.id)
            )
        );


        renderizarFavoritos(albunsFavoritos, favoritos);

    } catch (erro) {

        console.error("Erro ao carregar favoritos:", erro);

        container.innerHTML = `
            <div class="col-12 text-center text-danger">
                Não foi possível carregar seus favoritos.
            </div>
        `;

    }

}


// ==================================================
// Renderizar favoritos
// ==================================================

function renderizarFavoritos(albuns, favoritos) {

    const container = document.getElementById("lista-favoritos");

    if (albuns.length === 0) {

        container.innerHTML = `
            <div class="col-12 text-center">

                <h2 class="text-warning">
                    Nenhum favorito ainda.
                </h2>

                <p class="text-secondary">
                    Explore os álbuns e salve seus preferidos.
                </p>

            </div>
        `;

        return;
    }


    container.innerHTML = albuns.map(album => `

        <div class="col-12 col-md-4">

            <div class="card bg-black text-light border-secondary h-100 p-2">

                <a
                    href="detalhes.html?id=${encodeURIComponent(album.id)}"
                    class="text-decoration-none text-light"
                >

                    <img
                        src="${album.imagem}"
                        alt="Capa de ${album.titulo}"
                        class="card-img-top rounded-3 object-fit-cover capa-album"
                    >

                    <div class="card-body text-center">

                        <h3 class="h5 text-warning">
                            ${album.titulo}
                        </h3>

                        <p class="text-light small mb-1">
                            ${album.artista} (${album.ano})
                        </p>

                        <p class="text-secondary small">
                            ${album.descricao}
                        </p>

                    </div>

                </a>

                <div class="text-center pb-2">

                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        data-remover-favorito="${album.id}"
                    >
                        ♥ Remover dos favoritos
                    </button>

                </div>

            </div>

        </div>

    `).join("");

}


// ==================================================
// Remover favorito
// ==================================================

async function removerFavorito(albumId) {

    try {

        const resposta = await fetch(
            `${API_FAVORITOS}?usuarioId=${encodeURIComponent(usuarioFavoritos.id)}&albumId=${encodeURIComponent(albumId)}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível localizar o favorito.");
        }

        const registros = await resposta.json();

        for (const favorito of registros) {

            const exclusao = await fetch(
                `${API_FAVORITOS}/${encodeURIComponent(favorito.id)}`,
                {
                    method: "DELETE"
                }
            );

            if (!exclusao.ok) {
                throw new Error("Não foi possível remover o favorito.");
            }

        }

        await carregarFavoritos();

    } catch (erro) {

        console.error("Erro ao remover favorito:", erro);

        alert("Não foi possível remover o favorito.");

    }

}


// ==================================================
// Evento dos botões
// ==================================================

document.addEventListener("click", evento => {

    const botao = evento.target.closest("[data-remover-favorito]");

    if (!botao) return;

    const albumId = botao.dataset.removerFavorito;

    removerFavorito(albumId);

});


// ==================================================
// Inicialização
// ==================================================

carregarFavoritos();
