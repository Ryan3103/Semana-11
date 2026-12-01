
const API_USUARIOS = "http://localhost:3000/usuarios";

async function fazerLogin(evento) {

    evento.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const senha = document.getElementById("senha").value;

    const mensagem = document.getElementById("mensagem");

    try {

        const resposta = await fetch(
            `${API_USUARIOS}?email=${encodeURIComponent(email)}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os usuários.");
        }

        const usuarios = await resposta.json();

        const usuario = usuarios.find(usuario =>
            usuario.email.toLowerCase() === email &&
            usuario.senha === senha
        );

        if (!usuario) {

            mensagem.textContent = "E-mail ou senha incorretos.";
            mensagem.className = "text-center mt-3 text-danger";

            return;
        }

        // Salvar os dados da sessão
        const sessao = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            admin: usuario.admin
        };

        sessionStorage.setItem("usuarioLogado", JSON.stringify(sessao));

        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.className = "text-center mt-3 text-success";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 800);

    } catch (erro) {

        console.error("Erro no login:", erro);

        mensagem.textContent = "Erro ao realizar login.";
        mensagem.className = "text-center mt-3 text-danger";

    }
}

const formulario = document.getElementById("form-login");

if (formulario) {
    formulario.addEventListener("submit", fazerLogin);
}
