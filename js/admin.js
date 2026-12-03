/* ===== Apollo Pet Shop - Gerenciar Produtos (CRUD via AJAX) =====
 * Usa fetch() para conversar com api/produtos.php sem recarregar a página.
 * Funções como moeda(), mostrarToast(), prepararValidacao() vêm de script.js.
 */

const API_PRODUTOS = "api/produtos.php";

const form = document.getElementById("formProduto");
const tabela = document.getElementById("tabelaProdutos");
const alerta = document.getElementById("alertaProduto");
const btnSalvar = document.getElementById("btnSalvar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloForm = document.getElementById("tituloForm");
const buscaAdmin = document.getElementById("buscaAdmin");
const categoriaAdmin = document.getElementById("categoriaAdmin");
const ordemAdmin = document.getElementById("ordemAdmin");

const validarFormulario = prepararValidacao(form);

/* ---------- Comunicação AJAX ---------- */
async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opcoes
  });

  let json;
  try {
    json = await resposta.json();
  } catch (e) {
    throw { mensagem: "O servidor não respondeu em JSON. O PHP está rodando?" };
  }

  if (!resposta.ok || !json.sucesso) throw json;
  return json;
}

/* ---------- READ: listar produtos ---------- */
async function carregarProdutos() {
  tabela.innerHTML = `<tr><td colspan="6" class="vazio">Carregando produtos...</td></tr>`;

  const params = new URLSearchParams();
  if (buscaAdmin.value.trim()) params.set("busca", buscaAdmin.value.trim());
  if (categoriaAdmin.value) params.set("categoria", categoriaAdmin.value);
  if (ordemAdmin.value) params.set("ordem", ordemAdmin.value);

  try {
    const { dados } = await requisicao(`${API_PRODUTOS}?${params}`);
    renderTabela(dados);
    atualizarEstatisticas(dados);
  } catch (erro) {
    tabela.innerHTML = `<tr><td colspan="6" class="vazio">⚠️ ${esc(erro.mensagem || "Erro ao carregar produtos.")}</td></tr>`;
  }
}

function renderTabela(lista) {
  if (!lista.length) {
    tabela.innerHTML = `<tr><td colspan="6" class="vazio">Nenhum produto encontrado. 🐾</td></tr>`;
    return;
  }

  tabela.innerHTML = lista
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td><span class="icone-tabela">${esc(p.icone)}</span> <strong>${esc(p.nome)}</strong>
            <br><small>${esc(p.descricao)}</small></td>
        <td>${categorias[p.categoria] || p.categoria}</td>
        <td>${moeda(p.preco)}</td>
        <td class="${p.estoque < 10 ? "estoque-baixo" : ""}">${p.estoque}</td>
        <td class="acoes">
          <button class="btn btn-pequeno btn-sec" data-acao="editar" data-id="${p.id}">✏️ Editar</button>
          <button class="btn btn-pequeno btn-remover" data-acao="excluir" data-id="${p.id}" data-nome="${esc(p.nome)}">🗑️ Excluir</button>
        </td>
      </tr>`
    )
    .join("");
}

function atualizarEstatisticas(lista) {
  const estoque = lista.reduce((soma, p) => soma + p.estoque, 0);
  const valor = lista.reduce((soma, p) => soma + p.preco * p.estoque, 0);
  document.getElementById("statTotal").textContent = lista.length;
  document.getElementById("statEstoque").textContent = estoque;
  document.getElementById("statValor").textContent = moeda(valor);
}

/* ---------- CREATE / UPDATE: salvar ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validarFormulario()) {
    mostrarAlerta(alerta, "erro", "Corrija os campos destacados antes de salvar.");
    return;
  }

  const id = form.id.value;
  const produto = {
    nome: form.nome.value.trim(),
    categoria: form.categoria.value,
    preco: Number(form.preco.value),
    estoque: Number(form.estoque.value),
    icone: form.icone.value,
    descricao: form.descricao.value.trim()
  };

  btnSalvar.disabled = true;
  try {
    const resposta = await requisicao(id ? `${API_PRODUTOS}?id=${id}` : API_PRODUTOS, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(produto)
    });
    mostrarToast(resposta.mensagem);
    limparFormulario();
    carregarProdutos();
  } catch (erro) {
    mostrarAlerta(alerta, "erro", erro.mensagem || "Não foi possível salvar.");
    mostrarErrosServidor(erro.dados);
  } finally {
    btnSalvar.disabled = false;
  }
});

/* Mostra nos campos os erros que o PHP devolveu (status 422). */
function mostrarErrosServidor(erros) {
  if (!erros || typeof erros !== "object") return;
  Object.entries(erros).forEach(([campo, mensagem]) => {
    const input = form.elements[campo];
    if (!input) return;
    const caixa = input.closest(".campo");
    caixa.classList.add("invalido");
    caixa.querySelector(".msg-erro").textContent = mensagem;
  });
}

function limparFormulario() {
  form.reset();
  form.id.value = "";
  form.querySelectorAll(".campo").forEach((c) => {
    c.classList.remove("valido", "invalido");
    c.querySelector(".msg-erro").textContent = "";
  });
  alerta.className = "alerta";
  tituloForm.textContent = "Cadastrar produto";
  btnSalvar.textContent = "Cadastrar produto";
  btnCancelar.hidden = true;
}

/* ---------- Editar (carrega dados no formulário) ---------- */
async function editarProduto(id) {
  try {
    const { dados: p } = await requisicao(`${API_PRODUTOS}?id=${id}`);
    limparFormulario();
    form.id.value = p.id;
    form.nome.value = p.nome;
    form.categoria.value = p.categoria;
    form.preco.value = p.preco;
    form.estoque.value = p.estoque;
    form.icone.value = p.icone;
    form.descricao.value = p.descricao || "";
    tituloForm.textContent = `Editando: ${p.nome}`;
    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
    form.nome.focus();
  } catch (erro) {
    mostrarToast(erro.mensagem || "Erro ao buscar produto.");
  }
}

/* ---------- DELETE ---------- */
async function excluirProduto(id, nome) {
  if (!confirm(`Excluir o produto "${nome}"? Essa ação não pode ser desfeita.`)) return;
  try {
    const resposta = await requisicao(`${API_PRODUTOS}?id=${id}`, { method: "DELETE" });
    mostrarToast(resposta.mensagem);
    if (form.id.value === String(id)) limparFormulario();
    carregarProdutos();
  } catch (erro) {
    mostrarToast(erro.mensagem || "Erro ao excluir.");
  }
}

/* ---------- Eventos ---------- */
tabela.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-acao]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.acao === "editar") editarProduto(id);
  if (btn.dataset.acao === "excluir") excluirProduto(id, btn.dataset.nome);
});

btnCancelar.addEventListener("click", limparFormulario);

let esperaBusca;
buscaAdmin.addEventListener("input", () => {
  clearTimeout(esperaBusca);
  esperaBusca = setTimeout(carregarProdutos, 300); // espera a pessoa parar de digitar
});
categoriaAdmin.addEventListener("change", carregarProdutos);
ordemAdmin.addEventListener("change", carregarProdutos);

carregarProdutos();
