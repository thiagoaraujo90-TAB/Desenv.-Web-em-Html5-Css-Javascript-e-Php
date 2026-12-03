/* ===== Apollo Pet Shop - Scripts ===== */

/* ---------- Estruturas de dados (arrays de objetos) ---------- */
// Os produtos vêm do banco de dados (api/produtos.php) via AJAX.
// Esta lista só é usada se a API não estiver disponível (ex.: site aberto sem o PHP).
let produtos = [
  { id: 1, nome: "Ração Premium Cães 15kg", categoria: "racao", preco: 189.9, icone: "🦴" },
  { id: 2, nome: "Ração Gatos Castrados 10kg", categoria: "racao", preco: 159.9, icone: "🐟" },
  { id: 3, nome: "Petisco Natural 500g", categoria: "racao", preco: 34.9, icone: "🥩" },
  { id: 4, nome: "Bolinha Mordedor", categoria: "brinquedo", preco: 19.9, icone: "🎾" },
  { id: 5, nome: "Arranhador para Gatos", categoria: "brinquedo", preco: 89.9, icone: "🐱" },
  { id: 6, nome: "Corda Interativa", categoria: "brinquedo", preco: 24.9, icone: "🪢" },
  { id: 7, nome: "Coleira Ajustável", categoria: "acessorio", preco: 39.9, icone: "📿" },
  { id: 8, nome: "Cama Pet Confort", categoria: "acessorio", preco: 129.9, icone: "🛏️" },
  { id: 9, nome: "Comedouro Inox Duplo", categoria: "acessorio", preco: 49.9, icone: "🥣" },
  { id: 10, nome: "Shampoo Neutro 500ml", categoria: "higiene", preco: 29.9, icone: "🧴" },
  { id: 11, nome: "Tapete Higiênico (30un)", categoria: "higiene", preco: 59.9, icone: "🧻" },
  { id: 12, nome: "Escova Removedora de Pelos", categoria: "higiene", preco: 44.9, icone: "🪮" }
];

const servicos = [
  { nome: "Banho", descricao: "Banho completo com produtos hipoalergênicos.", preco: 50, icone: "🛁" },
  { nome: "Tosa", descricao: "Tosa higiênica ou na tesoura, do jeito que seu pet gosta.", preco: 70, icone: "✂️" },
  { nome: "Banho e Tosa", descricao: "O combo completo com perfume e lacinho.", preco: 110, icone: "🐩" },
  { nome: "Consulta Veterinária", descricao: "Atendimento com veterinário clínico geral.", preco: 150, icone: "🩺" },
  { nome: "Vacinação", descricao: "Vacinas V8, V10, antirrábica e felina.", preco: 90, icone: "💉" },
  { nome: "Hotelzinho (diária)", descricao: "Hospedagem segura com monitoramento.", preco: 80, icone: "🏠" }
];

const depoimentos = [
  { texto: "O Thor voltou do banho cheiroso e super feliz. Atendimento nota 10!", autor: "Mariana S." },
  { texto: "Melhor pet shop da região! A equipe trata os animais com muito carinho.", autor: "Carlos R." },
  { texto: "Agendei pelo site em 1 minuto. Prático e rápido!", autor: "Juliana P." },
  { texto: "A veterinária foi atenciosa e explicou tudo com calma. Recomendo!", autor: "Fernando L." }
];

const categorias = { racao: "Rações e Petiscos", brinquedo: "Brinquedos", acessorio: "Acessórios", higiene: "Higiene" };

/* ---------- Armazenamento local (com proteção) ---------- */
function lerStorage(chave) {
  try { return JSON.parse(localStorage.getItem(chave)) || []; } catch (e) { return []; }
}
function salvarStorage(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* ignora */ }
}

let carrinho = lerStorage("apollo_carrinho");
let agendamentos = lerStorage("apollo_agendamentos");

/* ---------- Utilidades ---------- */
const moeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function mostrarToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("mostrar");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("mostrar"), 2500);
}

function atualizarContador() {
  const total = carrinho.reduce((soma, item) => soma + item.qtd, 0);
  document.querySelectorAll(".contador").forEach((el) => (el.textContent = total));
}

/* ---------- Navegação ---------- */
function iniciarMenu() {
  const btn = document.querySelector(".btn-menu");
  const menu = document.querySelector(".menu");
  if (btn && menu) {
    btn.addEventListener("click", () => {
      menu.classList.toggle("aberto");
      btn.textContent = menu.classList.contains("aberto") ? "✕" : "☰";
    });
  }
  // marca o link da página atual
  const pagina = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".menu a").forEach((link) => {
    if (link.getAttribute("href") === pagina) link.classList.add("ativo");
  });
}

function iniciarBotaoTopo() {
  const btn = document.getElementById("btnTopo");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.style.display = window.scrollY > 300 ? "block" : "none";
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- Página inicial: destaques e depoimentos ---------- */
function renderDestaques() {
  const area = document.getElementById("destaques");
  if (!area) return;
  const destaques = produtos.filter((p) => p.estoque !== 0).slice(0, 4);
  area.innerHTML = destaques.map(cardProduto).join("");
  ligarBotoesComprar(area);
}

function iniciarDepoimentos() {
  const caixa = document.getElementById("depoimento");
  if (!caixa) return;
  let indice = 0;
  const mostrar = () => {
    const d = depoimentos[indice];
    caixa.innerHTML = `<p>"${d.texto}"</p><strong>— ${d.autor}</strong>`;
  };
  const avancar = (passo) => {
    indice = (indice + passo + depoimentos.length) % depoimentos.length;
    mostrar();
  };
  document.getElementById("depAnterior").addEventListener("click", () => avancar(-1));
  document.getElementById("depProximo").addEventListener("click", () => avancar(1));
  setInterval(() => avancar(1), 6000);
  mostrar();
}

/* ---------- Serviços ---------- */
function renderServicos() {
  const area = document.getElementById("listaServicos");
  if (!area) return;
  area.innerHTML = servicos
    .map(
      (s) => `
      <div class="card">
        <div class="icone">${s.icone}</div>
        <h3>${s.nome}</h3>
        <p>${s.descricao}</p>
        <div class="preco">a partir de ${moeda(s.preco)}</div>
        <a class="btn btn-pequeno" href="agendamento.html?servico=${encodeURIComponent(s.nome)}">Agendar</a>
      </div>`
    )
    .join("");
}

/* ---------- Produtos: filtros, busca e ordenação ---------- */
/* Escapa texto antes de colocar no HTML (evita XSS com dados do banco). */
function esc(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function cardProduto(p) {
  const esgotado = p.estoque === 0;
  return `
    <div class="card">
      <div class="icone">${esc(p.icone)}</div>
      <h3>${esc(p.nome)}</h3>
      <p>${categorias[p.categoria] || ""}</p>
      <div class="preco">${moeda(p.preco)}</div>
      ${esgotado
        ? `<button class="btn btn-pequeno" disabled>Esgotado</button>`
        : `<button class="btn btn-pequeno" data-id="${p.id}">Adicionar ao carrinho</button>`}
    </div>`;
}

function ligarBotoesComprar(area) {
  area.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => adicionarAoCarrinho(Number(btn.dataset.id)));
  });
}

function iniciarProdutos() {
  const area = document.getElementById("listaProdutos");
  if (!area) return;
  const busca = document.getElementById("busca");
  const ordem = document.getElementById("ordem");
  let categoriaAtual = "todos";

  function renderizar() {
    const termo = busca.value.trim().toLowerCase();
    let lista = produtos.filter(
      (p) => (categoriaAtual === "todos" || p.categoria === categoriaAtual) && p.nome.toLowerCase().includes(termo)
    );
    if (ordem.value === "menor") lista.sort((a, b) => a.preco - b.preco);
    if (ordem.value === "maior") lista.sort((a, b) => b.preco - a.preco);
    if (ordem.value === "nome") lista.sort((a, b) => a.nome.localeCompare(b.nome));

    area.innerHTML = lista.length ? lista.map(cardProduto).join("") : `<p class="vazio">Nenhum produto encontrado. 🐾</p>`;
    ligarBotoesComprar(area);
  }

  document.querySelectorAll(".filtro-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filtro-btn").forEach((b) => b.classList.remove("ativo"));
      btn.classList.add("ativo");
      categoriaAtual = btn.dataset.categoria;
      renderizar();
    });
  });
  busca.addEventListener("input", renderizar);
  ordem.addEventListener("change", renderizar);
  renderizar();
}

/* ---------- Carrinho ---------- */
function adicionarAoCarrinho(id) {
  const produto = produtos.find((p) => p.id === id);
  const item = carrinho.find((i) => i.id === id);
  if (item) item.qtd++;
  else carrinho.push({ id: produto.id, nome: produto.nome, preco: produto.preco, qtd: 1 });
  salvarStorage("apollo_carrinho", carrinho);
  atualizarContador();
  mostrarToast(`${produto.nome} adicionado ao carrinho!`);
}

function renderCarrinho() {
  const corpo = document.getElementById("itensCarrinho");
  if (!corpo) return;
  const totalEl = document.getElementById("totalCarrinho");

  if (carrinho.length === 0) {
    corpo.innerHTML = `<tr><td colspan="5" class="vazio">Seu carrinho está vazio. <a href="produtos.html" style="color:var(--primaria)">Ver produtos</a></td></tr>`;
    totalEl.textContent = moeda(0);
    return;
  }

  corpo.innerHTML = carrinho
    .map(
      (i) => `
      <tr>
        <td>${i.nome}</td>
        <td>${moeda(i.preco)}</td>
        <td>
          <button class="btn btn-pequeno btn-sec" data-acao="menos" data-id="${i.id}">−</button>
          ${i.qtd}
          <button class="btn btn-pequeno btn-sec" data-acao="mais" data-id="${i.id}">+</button>
        </td>
        <td>${moeda(i.preco * i.qtd)}</td>
        <td><button class="btn btn-pequeno btn-remover" data-acao="remover" data-id="${i.id}">Remover</button></td>
      </tr>`
    )
    .join("");

  const total = carrinho.reduce((soma, i) => soma + i.preco * i.qtd, 0);
  totalEl.textContent = moeda(total);
}

function iniciarCarrinho() {
  const corpo = document.getElementById("itensCarrinho");
  if (!corpo) return;

  // delegação de eventos
  corpo.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-acao]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const item = carrinho.find((i) => i.id === id);
    if (btn.dataset.acao === "mais") item.qtd++;
    if (btn.dataset.acao === "menos") item.qtd--;
    if (btn.dataset.acao === "remover" || item.qtd <= 0) carrinho = carrinho.filter((i) => i.id !== id);
    salvarStorage("apollo_carrinho", carrinho);
    atualizarContador();
    renderCarrinho();
  });

  document.getElementById("limparCarrinho").addEventListener("click", () => {
    if (carrinho.length && confirm("Deseja esvaziar o carrinho?")) {
      carrinho = [];
      salvarStorage("apollo_carrinho", carrinho);
      atualizarContador();
      renderCarrinho();
    }
  });

  document.getElementById("finalizarCompra").addEventListener("click", () => {
    if (!carrinho.length) return mostrarToast("Adicione produtos antes de finalizar.");
    const total = document.getElementById("totalCarrinho").textContent;
    alert(`Pedido realizado com sucesso! Total: ${total}\nObrigado por comprar na Apollo Pet Shop 🐶`);
    carrinho = [];
    salvarStorage("apollo_carrinho", carrinho);
    atualizarContador();
    renderCarrinho();
  });

  renderCarrinho();
}

/* ---------- Validação de formulários ---------- */
const regras = {
  nome: (v) => (v.trim().length < 3 ? "Informe o nome completo (mín. 3 letras)." : /\d/.test(v) ? "O nome não pode conter números." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido."),
  telefone: (v) => (v.replace(/\D/g, "").length >= 10 ? "" : "Informe um telefone com DDD."),
  obrigatorio: (v) => (v.trim() ? "" : "Este campo é obrigatório."),
  data: (v) => {
    if (!v) return "Escolha uma data.";
    const escolhida = new Date(v + "T00:00");
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    if (escolhida < hoje) return "A data não pode ser no passado.";
    if (escolhida.getDay() === 0) return "Não abrimos aos domingos.";
    return "";
  },
  mensagem: (v) => (v.trim().length < 20 ? "A mensagem deve ter pelo menos 20 caracteres." : ""),
  nomeProduto: (v) => (v.trim().length < 3 ? "O nome deve ter pelo menos 3 caracteres." : ""),
  preco: (v) => (v === "" || Number(v) <= 0 ? "Informe um preço maior que zero." : ""),
  estoque: (v) => (v === "" || !Number.isInteger(Number(v)) || Number(v) < 0 ? "Informe um número inteiro (0 ou mais)." : "")
};

function validarCampo(input) {
  const regra = regras[input.dataset.regra];
  if (!regra) return true;
  const erro = regra(input.value);
  const campo = input.closest(".campo");
  campo.classList.toggle("invalido", !!erro);
  campo.classList.toggle("valido", !erro);
  campo.querySelector(".msg-erro").textContent = erro;
  return !erro;
}

function prepararValidacao(form) {
  const inputs = form.querySelectorAll("[data-regra]");
  inputs.forEach((input) => {
    input.addEventListener("blur", () => validarCampo(input));
    input.addEventListener("input", () => {
      if (input.closest(".campo").classList.contains("invalido")) validarCampo(input);
    });
  });
  return () => Array.from(inputs).map(validarCampo).every(Boolean);
}

function mascaraTelefone(input) {
  input.addEventListener("input", () => {
    let n = input.value.replace(/\D/g, "").slice(0, 11);
    if (n.length > 6) n = `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`;
    else if (n.length > 2) n = `(${n.slice(0, 2)}) ${n.slice(2)}`;
    input.value = n;
  });
}

function mostrarAlerta(el, tipo, msg) {
  el.className = `alerta ${tipo}`;
  el.textContent = msg;
}

/* ---------- Agendamento ---------- */
function renderAgendamentos() {
  const lista = document.getElementById("listaAgendamentos");
  if (!lista) return;
  if (!agendamentos.length) {
    lista.innerHTML = `<li>Nenhum agendamento ainda.</li>`;
    return;
  }
  lista.innerHTML = agendamentos
    .map(
      (a, i) => `
      <li>
        <span><strong>${a.pet}</strong> (${a.especie}) — ${a.servico}<br>
        📅 ${new Date(a.data + "T00:00").toLocaleDateString("pt-BR")} às ${a.horario} · Tutor: ${a.nome}</span>
        <button class="btn btn-pequeno btn-remover" data-indice="${i}">Cancelar</button>
      </li>`
    )
    .join("");
}

function iniciarAgendamento() {
  const form = document.getElementById("formAgendamento");
  if (!form) return;
  const validarTudo = prepararValidacao(form);
  const alerta = document.getElementById("alertaAgendamento");
  mascaraTelefone(form.telefone);

  // preenche os serviços a partir do array
  form.servico.innerHTML += servicos.map((s) => `<option>${s.nome}</option>`).join("");
  const servicoUrl = new URLSearchParams(location.search).get("servico");
  if (servicoUrl) form.servico.value = servicoUrl;

  // data mínima = hoje
  form.data.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validarTudo()) {
      mostrarAlerta(alerta, "erro", "Corrija os campos destacados antes de enviar.");
      return;
    }
    const novo = {
      nome: form.nome.value.trim(),
      telefone: form.telefone.value,
      email: form.email.value.trim(),
      pet: form.pet.value.trim(),
      especie: form.especie.value,
      servico: form.servico.value,
      data: form.data.value,
      horario: form.horario.value
    };
    const ocupado = agendamentos.some((a) => a.data === novo.data && a.horario === novo.horario);
    if (ocupado) {
      mostrarAlerta(alerta, "erro", "Esse horário já está reservado. Escolha outro.");
      return;
    }
    agendamentos.push(novo);
    salvarStorage("apollo_agendamentos", agendamentos);
    mostrarAlerta(alerta, "sucesso", `Agendamento de ${novo.pet} confirmado! 🐾`);
    form.reset();
    form.querySelectorAll(".campo").forEach((c) => c.classList.remove("valido", "invalido"));
    renderAgendamentos();
  });

  document.getElementById("listaAgendamentos").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-indice]");
    if (!btn) return;
    if (confirm("Cancelar este agendamento?")) {
      agendamentos.splice(Number(btn.dataset.indice), 1);
      salvarStorage("apollo_agendamentos", agendamentos);
      renderAgendamentos();
      mostrarToast("Agendamento cancelado.");
    }
  });

  renderAgendamentos();
}

/* ---------- Contato ---------- */
function iniciarContato() {
  const form = document.getElementById("formContato");
  if (!form) return;
  const validarTudo = prepararValidacao(form);
  const alerta = document.getElementById("alertaContato");
  const contador = document.getElementById("contadorChars");
  mascaraTelefone(form.telefone);

  form.mensagem.addEventListener("input", () => {
    contador.textContent = `${form.mensagem.value.length}/500`;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validarTudo()) {
      mostrarAlerta(alerta, "erro", "Corrija os campos destacados antes de enviar.");
      return;
    }
    mostrarAlerta(alerta, "sucesso", `Obrigado, ${form.nome.value.split(" ")[0]}! Responderemos em breve.`);
    form.reset();
    contador.textContent = "0/500";
    form.querySelectorAll(".campo").forEach((c) => c.classList.remove("valido", "invalido"));
  });
}

/* ---------- FAQ (acordeão) ---------- */
function iniciarFAQ() {
  document.querySelectorAll(".faq-pergunta").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      item.classList.toggle("aberto");
      btn.querySelector("span").textContent = item.classList.contains("aberto") ? "−" : "+";
    });
  });
}

/* ---------- Carrega produtos do banco (AJAX) ---------- */
async function carregarProdutosDoBanco() {
  try {
    const resposta = await fetch("api/produtos.php");
    const json = await resposta.json();
    if (json.sucesso) produtos = json.dados;
  } catch (e) {
    console.warn("API indisponível, usando a lista local de produtos.");
  }
}

/* ---------- Inicialização ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  iniciarMenu();
  iniciarBotaoTopo();
  atualizarContador();
  iniciarDepoimentos();
  renderServicos();
  if (document.getElementById("destaques") || document.getElementById("listaProdutos")) {
    await carregarProdutosDoBanco();
  }
  renderDestaques();
  iniciarProdutos();
  iniciarCarrinho();
  iniciarAgendamento();
  iniciarContato();
  iniciarFAQ();
  const ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();
});
