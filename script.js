
/* =================================
   ENTRE ESTRELAS ♡
   DIÁRIO PRIVADO
================================= */

const $ = (id) => document.getElementById(id);

const CHAVE_DIARIO = "entreEstrelas_diario";

let cartaoAtual = 0;

const mensagens = [
  "eu te amo nenem",
  "você é o amor da minha vida",
  "tenho muito orgulho de você, xerolin",
  "obrigada por me ensinar o que é o amor",
  "te amo demais, cabeçuda",
  "vc tem o nariz mais lindo desse mundo",
  "amo seu super sorriso"
];

/* NAVEGAÇÃO */

$("openLetter").addEventListener("click", () => {
  $("welcome").classList.add("hidden");
  $("letter").classList.remove("hidden");
  window.scrollTo(0, 0);
});

$("enterSite").addEventListener("click", () => {
  $("letter").classList.add("hidden");
  $("app").classList.remove("hidden");
  window.scrollTo(0, 0);
});

/* CARTÕES DE CARINHO */

$("surpriseCard").addEventListener("click", () => {
  $("surpriseMessage").textContent = mensagens[cartaoAtual];

  $("surpriseMessage").classList.remove("hidden");
  $("surpriseCard").classList.add("hidden");
  $("nextCard").classList.remove("hidden");
});

$("nextCard").addEventListener("click", () => {
  cartaoAtual = (cartaoAtual + 1) % mensagens.length;

  $("surpriseMessage").classList.add("hidden");
  $("surpriseCard").classList.remove("hidden");
  $("nextCard").classList.add("hidden");
});

/* ARMAZENAMENTO */

function obterEntradas() {
  try {
    const dados = JSON.parse(
      localStorage.getItem(CHAVE_DIARIO) || "[]"
    );

    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function salvarEntradas(entradas) {
  try {
    localStorage.setItem(
      CHAVE_DIARIO,
      JSON.stringify(entradas)
    );
    return true;
  } catch {
    alert("Não foi possível salvar. Exporte seus textos para não perdê-los.");
    return false;
  }
}

/* CRIAR UM CARTÃO DE DIÁRIO */

function criarCartao(entrada, indice) {
  const cartao = document.createElement("article");
  cartao.className = "entry-card";

  const titulo = document.createElement("h3");
  titulo.textContent = entrada.titulo || "Um registro especial";

  const texto = document.createElement("p");
  texto.textContent = entrada.texto;

  const data = document.createElement("small");
  data.textContent = entrada.data;

  const acoes = document.createElement("div");
  acoes.className = "entry-actions";

  const compartilhar = document.createElement("button");

  compartilhar.textContent = "Compartilhar texto";
  compartilhar.addEventListener("click", async () => {
    const conteudo =
      `${entrada.titulo || "Meu diário"}\n\n` +
      `${entrada.texto}\n\n${entrada.data}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: entrada.titulo || "Meu diário",
          text: conteudo
        });
      } catch (erro) {
        if (erro.name !== "AbortError") {
          copiarTexto(conteudo);
        }
      }
    } else {
      copiarTexto(conteudo);
    }
  });

  const excluir = document.createElement("button");
  excluir.className = "delete-button";
  excluir.textContent = "Excluir";

  excluir.addEventListener("click", () => {
    if (!confirm("Tem certeza que deseja apagar este texto?")) {
      return;
    }

    const entradas = obterEntradas();
    entradas.splice(indice, 1);

    if (salvarEntradas(entradas)) {
      mostrarDiario();
    }
  });

  acoes.append(compartilhar, excluir);
  cartao.append(titulo, texto, data, acoes);

  return cartao;
}

/* MOSTRAR DIÁRIO */

function mostrarDiario() {
  const area = $("myEntries");
  const entradas = obterEntradas();

  area.innerHTML = "";

  if (entradas.length === 0) {
    area.textContent = "Seu diário ainda está vazio. ♡";
    return;
  }

  entradas.forEach((entrada, indice) => {
    area.appendChild(criarCartao(entrada, indice));
  });
}

/* COPIAR TEXTO */

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    alert("Texto copiado! Agora você pode enviar para quem quiser. ♡");
  } catch {
    const campo = document.createElement("textarea");
    campo.value = texto;
    document.body.appendChild(campo);
    campo.select();
    document.execCommand("copy");
    campo.remove();

    alert("Texto copiado! ♡");
  }
}

/* SALVAR NOVA ENTRADA */

$("entryForm").addEventListener("submit", (evento) => {
  evento.preventDefault();

  const titulo = $("entryTitle").value.trim();
  const texto = $("entryBody").value.trim();

  if (!texto) {
    alert("Escreva alguma coisa antes de salvar. ♡");
    return;
  }

  const entradas = obterEntradas();

  entradas.unshift({
    titulo,
    texto,
    data: new Date().toLocaleString("pt-BR")
  });

  if (!salvarEntradas(entradas)) return;

  $("entryForm").reset();

  $("entryStatus").textContent =
    "Guardado com carinho no seu céu. ♡";

  mostrarDiario();
});

/* EXPORTAR CÓPIA DO DIÁRIO */

$("exportDiary").addEventListener("click", () => {
  const entradas = obterEntradas();

  if (entradas.length === 0) {
    alert("Ainda não existem textos para exportar.");
    return;
  }

  const conteudo = entradas.map((entrada) => {
    return [
      entrada.titulo || "Meu registro",
      entrada.data,
      "",
      entrada.texto,
      "--------------------------------"
    ].join("\n");
  }).join("\n\n");

  const arquivo = new Blob(
    [conteudo],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");

  link.href = url;
  link.download = "meu-ceu-particular.txt";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* INICIAR */

mostrarDiario();
