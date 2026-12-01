
document.addEventListener("DOMContentLoaded", () => {

    const usuarioSalvo = sessionStorage.getItem("usuarioLogado");

    const menuLogin = document.getElementById("menu-login");
    const menuCadastro = document.getElementById("menu-cadastro");

    const menuFavoritos = document.getElementById("menu-favoritos");
    const menuUsuario = document.getElementById("menu-usuario");
    const menuSair = document.getElementById("menu-sair");
    const menuAdmin = document.getElementById("menu-admin");

    const nomeUsuario = document.getElementById("nome-usuario");
    const botaoSair = document.getElementById("botao-sair");

    if (usuarioSalvo) {

        const usuario = JSON.parse(usuarioSalvo);

        menuLogin?.classList.add("d-none");
        menuCadastro?.classList.add("d-none");

        menuFavoritos?.classList.remove("d-none");
        menuUsuario?.classList.remove("d-none");
        menuSair?.classList.remove("d-none");

        if (nomeUsuario) {
            nomeUsuario.textContent = `Olá, ${usuario.nome}`;
        }

        // Exibe o menu administrativo apenas para administradores
        if (usuario.admin === true) {
            menuAdmin?.classList.remove("d-none");
        }

    }

    if (botaoSair) {

        botaoSair.addEventListener("click", (evento) => {

            evento.preventDefault();

            sessionStorage.removeItem("usuarioLogado");

            window.location.reload();

        });

    }

});
