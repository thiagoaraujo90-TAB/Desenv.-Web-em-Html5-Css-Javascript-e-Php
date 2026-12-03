# 🐾 Apollo Pet Shop — Projeto Final

Sistema web de pet shop com **front-end** (HTML, CSS, JavaScript), **back-end em PHP** e **banco de dados MySQL via PDO**, com **CRUD completo de produtos** e comunicação **AJAX** (`fetch`).

## Entregas

### Entrega 1 — Protótipo Inicial (HTML)
| Requisito | Onde está |
|---|---|
| index.html | `index.html` |
| Cabeçalho, menu e rodapé | `<header>`, `<nav>` e `<footer>` em todas as páginas |
| Página de produtos | `produtos.html` |
| Página de contato | `contato.html` (com formulário) |
| Formulários iniciais | `contato.html`, `agendamento.html` |
| Estrutura organizada | pastas `css/`, `js/`, `api/`, `config/`, `database/` |

### Entrega 2 — Estilo e Scripts (CSS + JavaScript)
| Requisito | Onde está |
|---|---|
| CSS externo | `css/style.css` (ligado em todas as páginas) |
| Layout responsivo | `@media` em `css/style.css` |
| Formulários validados | `js/script.js` (contato e agendamento) e `js/admin.js` |
| Arrays e estruturas JavaScript | `js/script.js` |
| Eventos JavaScript | `addEventListener` em `js/script.js` e `js/admin.js` |
| Navegação completa | menu com todas as páginas |

### Entrega 3 — Projeto Final (PHP + MySQL)
| Requisito | Onde está |
|---|---|
| Cadastro, consulta, edição e exclusão de produtos | `admin.html` + `js/admin.js` + `api/produtos.php` |
| Conexão com banco de dados (PDO) | `config/conexao.php` |
| Script do banco | `database/apollo_petshop.sql` |
| Comunicação AJAX | `fetch()` em `js/admin.js` e `js/script.js` |
| Apresentação do sistema | roteiro no fim deste README |

## Estrutura

```
petshop/
├── index.html, servicos.html, produtos.html, carrinho.html,
│   agendamento.html, sobre.html, contato.html
├── admin.html              ← Gerenciar Produtos (CRUD)
├── css/style.css           ← CSS externo e responsivo
├── js/script.js            ← scripts do site (arrays, eventos, validações)
├── js/admin.js             ← CRUD via AJAX (fetch)
├── api/produtos.php        ← API PHP (GET, POST, PUT, DELETE)
├── config/conexao.php      ← conexão PDO com o MySQL
├── database/apollo_petshop.sql ← criação do banco + produtos iniciais
└── entregas/               ← .zip de cada entrega (1, 2 e 3)
```

## Como rodar (XAMPP)

1. Instale o [XAMPP](https://www.apachefriends.org/) e abra o **XAMPP Control Panel**.
2. Clique em **Start** no **Apache** e no **MySQL**.
3. Copie a pasta `petshop` para `C:\xampp\htdocs\`.
4. Acesse `http://localhost/phpmyadmin`, vá em **Importar**, escolha
   `database/apollo_petshop.sql` e clique em **Executar**.
5. Abra **http://localhost/petshop/** no navegador.

> Se o seu MySQL tiver senha, altere `DB_SENHA` em `config/conexao.php`.

## CRUD de produtos

| Operação | Onde no site | Requisição AJAX | SQL |
|---|---|---|---|
| **Create** (cadastrar) | Gerenciar → formulário | `POST api/produtos.php` | `INSERT` |
| **Read** (consultar) | Gerenciar → tabela, busca e filtros; página Produtos | `GET api/produtos.php` / `?id=` | `SELECT` |
| **Update** (editar) | Gerenciar → botão ✏️ Editar | `PUT api/produtos.php?id=` | `UPDATE` |
| **Delete** (excluir) | Gerenciar → botão 🗑️ Excluir | `DELETE api/produtos.php?id=` | `DELETE` |

## Segurança e boas práticas

- **Prepared statements** do PDO em todas as consultas (proteção contra SQL Injection).
- **Validação dupla**: no JavaScript (antes de enviar) e no PHP (no servidor).
- Ordenação por **lista fechada** de opções.
- Textos do banco são **escapados** antes de aparecer na tela (proteção contra XSS).
- Respostas em JSON com o código HTTP correto (200, 201, 404, 422, 500).

## Roteiro para a apresentação

1. Mostrar a página **Produtos**: os itens vêm do banco.
2. Em **Gerenciar**, **cadastrar** um produto novo e mostrar que ele aparece na tabela e na loja.
3. Tentar salvar com campos vazios para mostrar a **validação**.
4. **Editar** o preço ou o estoque (com estoque 0, o produto aparece como "Esgotado" na loja).
5. **Buscar** e **filtrar** na tabela.
6. **Excluir** o produto.
7. Abrir o **phpMyAdmin** e mostrar a tabela `produtos` atualizada.
8. Abrir a aba **Rede (F12 → Network)** e mostrar as requisições AJAX acontecendo.
