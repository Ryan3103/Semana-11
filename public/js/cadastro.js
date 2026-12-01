// ==================================================
// pMusic - Cadastro de usuários
// ==================================================

const API_USUARIOS = "http://localhost:3000/usuarios";


// ==================================================
// Cadastro de usuário
// ==================================================

async function cadastrarUsuario(evento) {

    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const senha = document.getElementById("senha").value;

    const mensagem = document.getElementById("mensagem");

    try {

        // Buscar usuários cadastrados

        const resposta = await fetch(API_USUARIOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os usuários.");
        }

        const usuarios = await resposta.json();


        // Verificar e-mail duplicado

        const emailExiste = usuarios.some(usuario =>
            usuario.email.toLowerCase() === email
        );

        if (emailExiste) {

            mensagem.textContent = "Este e-mail já está cadastrado.";
            mensagem.className = "text-center mt-3 text-danger";

            return;

        }


        // Criar novo usuário

        const novoUsuario = {

            nome: nome,
            email: email,
            senha: senha,
            admin: false

        };


        // Enviar usuário para a API

        const cadastro = await fetch(API_USUARIOS, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(novoUsuario)

        });

        if (!cadastro.ok) {
            throw new Error("Não foi possível cadastrar o usuário.");
        }


        mensagem.textContent = "Cadastro realizado com sucesso!";
        mensagem.className = "text-center mt-3 text-success";

        document.getElementById("form-cadastro").reset();

    } catch (erro) {

        console.error("Erro no cadastro:", erro);

        mensagem.textContent = "Erro ao realizar cadastro. Tente novamente.";
        mensagem.className = "text-center mt-3 text-danger";

    }

}


// ==================================================
// Inicialização
// ==================================================

const formulario = document.getElementById("form-cadastro");

if (formulario) {

    formulario.addEventListener("submit", cadastrarUsuario);

}