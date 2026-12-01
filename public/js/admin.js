
const API_ALBUNS = "http://localhost:3000/albuns";

const usuarioAdmin = JSON.parse(
    sessionStorage.getItem("usuarioLogado")
);


// ==================================================
// Verificar acesso administrativo
// ==================================================

function verificarAdmin() {

    if (!usuarioAdmin || usuarioAdmin.admin !== true) {

        alert("Acesso permitido somente para administradores.");

        window.location.href = "index.html";

        return false;
    }

    document.getElementById("nome-admin").textContent =
        `Olá, ${usuarioAdmin.nome}`;

    return true;

}


// ==================================================
// Carregar álbuns
// ==================================================

async function carregarAlbunsAdmin() {

    try {

        const resposta = await fetch(API_ALBUNS);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar álbuns.");
        }

        const albuns = await resposta.json();

        renderizarAlbunsAdmin(albuns);

    } catch (erro) {

        console.error(erro);

        document.getElementById("lista-admin").innerHTML = `
            <p class="text-danger">
                Não foi possível carregar os álbuns.
            </p>
        `;

    }

}


// ==================================================
// Renderizar lista administrativa
// ==================================================

function renderizarAlbunsAdmin(albuns) {

    const container = document.getElementById("lista-admin");

    container.innerHTML = albuns.map(album => `

        <div class="col-12 col-md-6">

            <div class="card bg-black border-secondary p-3 h-100">

                <div class="d-flex gap-3 align-items-center">

                    <img
                        src="${album.imagem}"
                        alt="${album.titulo}"
                        style="width: 90px; height: 90px; object-fit: cover;"
                        class="rounded"
                    >

                    <div class="flex-grow-1">

                        <h3 class="h6 text-warning">
                            ${album.titulo}
                        </h3>

                        <p class="text-secondary small mb-2">
                            ${album.artista} (${album.ano})
                        </p>

                        <div class="d-flex gap-2 flex-wrap">

                            <button
                                class="btn btn-sm btn-outline-warning"
                                data-editar="${album.id}"
                            >
                                Editar
                            </button>

                            <button
                                class="btn btn-sm btn-outline-danger"
                                data-excluir="${album.id}"
                            >
                                Excluir
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    `).join("");

}


// ==================================================
// Limpar formulário
// ==================================================

function limparFormulario() {

    document.getElementById("form-album").reset();

    document.getElementById("album-id").value = "";

    document.getElementById("titulo-formulario").textContent =
        "Cadastrar álbum";

    document.getElementById("botao-salvar").textContent =
        "Cadastrar álbum";

    document.getElementById("botao-cancelar").classList.add("d-none");

}


// ==================================================
// Mostrar mensagem
// ==================================================

function mostrarMensagem(texto, tipo) {

    const mensagem = document.getElementById("mensagem-admin");

    mensagem.textContent = texto;

    mensagem.className = `mt-3 mb-0 text-${tipo}`;

}


// ==================================================
// Salvar álbum
// ==================================================

async function salvarAlbum(evento) {

    evento.preventDefault();

    const id = document.getElementById("album-id").value;

    const linhasFaixas = document.getElementById("faixas").value
        .split("\n")
        .map(faixa => faixa.trim())
        .filter(faixa => faixa !== "");

    const linhasFotos = document.getElementById("fotos").value
        .split("\n")
        .map(linha => linha.trim())
        .filter(linha => linha !== "");

    const fotos = linhasFotos.map(linha => {

        const [titulo, imagem] = linha.split("|");

        return {
            titulo: titulo.trim(),
            imagem: imagem.trim()
        };

    });

    const album = {

        titulo: document.getElementById("titulo").value.trim(),
        artista: document.getElementById("artista").value.trim(),
        ano: Number(document.getElementById("ano").value),
        tipo: document.getElementById("tipo").value.trim(),
        gravadora: document.getElementById("gravadora").value.trim(),
        genero: document.getElementById("genero").value.trim(),
        quantidadeFaixas: Number(document.getElementById("quantidadeFaixas").value),
        imagem: document.getElementById("imagem").value.trim(),
        descricao: document.getElementById("descricao").value.trim(),
        conteudo: document.getElementById("conteudo").value.trim(),
        faixas: linhasFaixas,
        fotos: fotos,
        destaque: document.getElementById("destaque").checked

    };

    try {

        const resposta = await fetch(
            id ? `${API_ALBUNS}/${encodeURIComponent(id)}` : API_ALBUNS,
            {
                method: id ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(album)
            }
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível salvar o álbum.");
        }

        mostrarMensagem(
            id ? "Álbum atualizado com sucesso!" : "Álbum cadastrado com sucesso!",
            "success"
        );

        limparFormulario();

        await carregarAlbunsAdmin();

    } catch (erro) {

        console.error(erro);

        mostrarMensagem("Erro ao salvar o álbum.", "danger");

    }

}


// ==================================================
// Editar álbum
// ==================================================

async function editarAlbum(id) {

    try {

        const resposta = await fetch(
            `${API_ALBUNS}/${encodeURIComponent(id)}`
        );

        if (!resposta.ok) {
            throw new Error("Álbum não encontrado.");
        }

        const album = await resposta.json();

        document.getElementById("album-id").value = album.id;
        document.getElementById("titulo").value = album.titulo;
        document.getElementById("artista").value = album.artista;
        document.getElementById("ano").value = album.ano;
        document.getElementById("tipo").value = album.tipo;
        document.getElementById("gravadora").value = album.gravadora;
        document.getElementById("genero").value = album.genero;
        document.getElementById("quantidadeFaixas").value = album.quantidadeFaixas;
        document.getElementById("imagem").value = album.imagem;
        document.getElementById("descricao").value = album.descricao;
        document.getElementById("conteudo").value = album.conteudo;
        document.getElementById("faixas").value = album.faixas.join("\n");

        document.getElementById("fotos").value =
            (album.fotos || [])
                .map(foto => `${foto.titulo}|${foto.imagem}`)
                .join("\n");

        document.getElementById("destaque").checked = album.destaque;

        document.getElementById("titulo-formulario").textContent =
            "Editar álbum";

        document.getElementById("botao-salvar").textContent =
            "Salvar alterações";

        document.getElementById("botao-cancelar").classList.remove("d-none");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (erro) {

        console.error(erro);

        mostrarMensagem("Não foi possível carregar o álbum para edição.", "danger");

    }

}


// ==================================================
// Excluir álbum
// ==================================================

async function excluirAlbum(id) {

    const confirmar = confirm(
        "Tem certeza de que deseja excluir este álbum?"
    );

    if (!confirmar) return;

    try {

        const resposta = await fetch(
            `${API_ALBUNS}/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível excluir o álbum.");
        }

        mostrarMensagem("Álbum excluído com sucesso!", "success");

        await carregarAlbunsAdmin();

    } catch (erro) {

        console.error(erro);

        mostrarMensagem("Erro ao excluir o álbum.", "danger");

    }

}


// ==================================================
// Eventos
// ==================================================

document.getElementById("form-album").addEventListener(
    "submit",
    salvarAlbum
);

document.getElementById("botao-cancelar").addEventListener(
    "click",
    limparFormulario
);

document.getElementById("lista-admin").addEventListener(
    "click",
    evento => {

        const botaoEditar = evento.target.closest("[data-editar]");
        const botaoExcluir = evento.target.closest("[data-excluir]");

        if (botaoEditar) {
            editarAlbum(botaoEditar.dataset.editar);
        }

        if (botaoExcluir) {
            excluirAlbum(botaoExcluir.dataset.excluir);
        }

    }
);


// ==================================================
// Inicialização
// ==================================================

if (verificarAdmin()) {
    carregarAlbunsAdmin();
}