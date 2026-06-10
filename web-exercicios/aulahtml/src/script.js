let nome = "Felipe isaia";
let idade = 21;
let buscandoEmprego = true;

const habilidades = ["JavaScript", "HTML", "CSS"];

function apresentar() {
    console.log(`Olá, meu nome é ${nome}, tenho ${idade} anos e estou buscando emprego.`);
    console.log(`Minhas habilidades incluem ${habilidades}`);
}


let estado = false;
const mudar = document.getElementById("btnhabilidade")



function mostrarHabilidade() {

    if (!estado) {
        mudar.style.display = "list-item";
        estado = true;
        console.log(estado)

    } else {
        mudar.style.display = "none"
        estado = false;
        console.log(estado)

    }

}

const formulario = document.getElementById("meuFormulario");
const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");

if (formulario) {
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const nomeValor = campoNome.value.trim();
        const emailValor = campoEmail.value.trim();

        if (nomeValor === "") {
            alert("Por favor, preencha o campo Nome.");
            return;
        }

        if (!emailValor.includes("@")) {
            alert("Por favor, informe um E-mail válido contendo '@'.");
            return;
        }

        campoNome.value = "";
        campoEmail.value = "";

        alert(`Mensagem de ${nomeValor} enviada com sucesso!`);
    });
}

const btnDarkMode = document.getElementById("btnDarkMode");
if (btnDarkMode) {
    btnDarkMode.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");
        if (document.body.classList.contains("dark-mode")) {
            btnDarkMode.innerText = "Modo Light";
        } else {
            btnDarkMode.innerText = "Modo Dark";
        }
    });
}