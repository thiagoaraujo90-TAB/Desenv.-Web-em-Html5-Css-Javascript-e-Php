<?php
/**
 * Apollo Pet Shop - API de Produtos (CRUD completo via AJAX).
 *
 *  GET    api/produtos.php                 -> lista produtos (Read)
 *         ?busca=texto&categoria=racao&ordem=menor
 *  GET    api/produtos.php?id=5            -> consulta um produto (Read)
 *  POST   api/produtos.php   (JSON)        -> cadastra produto (Create)
 *  PUT    api/produtos.php?id=5 (JSON)     -> edita produto (Update)
 *  DELETE api/produtos.php?id=5            -> exclui produto (Delete)
 *
 * Todas as respostas são JSON: { "sucesso": bool, "mensagem": "...", "dados": ... }
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/conexao.php';

const CATEGORIAS = ['racao', 'brinquedo', 'acessorio', 'higiene'];

/** Envia a resposta JSON e encerra o script. */
function responder(int $status, bool $sucesso, string $mensagem, $dados = null): void
{
    http_response_code($status);
    echo json_encode(
        ['sucesso' => $sucesso, 'mensagem' => $mensagem, 'dados' => $dados],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

/** Lê o corpo JSON enviado pelo fetch(). */
function lerCorpoJson(): array
{
    $dados = json_decode(file_get_contents('php://input'), true);
    return is_array($dados) ? $dados : [];
}

/** Converte os tipos vindos do banco (DECIMAL vem como texto). */
function formatarProduto(array $p): array
{
    $p['id'] = (int) $p['id'];
    $p['preco'] = (float) $p['preco'];
    $p['estoque'] = (int) $p['estoque'];
    return $p;
}

/** Pega o id da URL e garante que é um inteiro positivo. */
function lerId(): int
{
    $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if (!$id) {
        responder(400, false, 'Informe um ID de produto válido.');
    }
    return $id;
}

/** Validação no servidor (nunca confiar só no JavaScript). */
function validarProduto(array $d): array
{
    $erros = [];
    $nome = trim($d['nome'] ?? '');
    $descricao = trim($d['descricao'] ?? '');
    $categoria = $d['categoria'] ?? '';
    $preco = $d['preco'] ?? null;
    $estoque = $d['estoque'] ?? null;
    $icone = trim($d['icone'] ?? '') ?: '🐾';

    if (mb_strlen($nome) < 3 || mb_strlen($nome) > 100) {
        $erros['nome'] = 'O nome deve ter entre 3 e 100 caracteres.';
    }
    if (mb_strlen($descricao) > 255) {
        $erros['descricao'] = 'A descrição pode ter no máximo 255 caracteres.';
    }
    if (!in_array($categoria, CATEGORIAS, true)) {
        $erros['categoria'] = 'Categoria inválida.';
    }
    if (!is_numeric($preco) || $preco <= 0 || $preco > 99999) {
        $erros['preco'] = 'Informe um preço maior que zero.';
    }
    if (filter_var($estoque, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]) === false) {
        $erros['estoque'] = 'O estoque deve ser um número inteiro (0 ou mais).';
    }
    if (mb_strlen($icone) > 10) {
        $erros['icone'] = 'Ícone inválido.';
    }

    if ($erros) {
        responder(422, false, 'Verifique os campos do formulário.', $erros);
    }

    return [
        ':nome' => $nome,
        ':descricao' => $descricao !== '' ? $descricao : null,
        ':categoria' => $categoria,
        ':preco' => round((float) $preco, 2),
        ':estoque' => (int) $estoque,
        ':icone' => $icone,
    ];
}

/** Busca um produto pelo id (ou null se não existir). */
function buscarPorId(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM produtos WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $produto = $stmt->fetch();
    return $produto ? formatarProduto($produto) : null;
}

try {
    $pdo = conectar();
    $metodo = $_SERVER['REQUEST_METHOD'];

    switch ($metodo) {
        /* ---------------- READ ---------------- */
        case 'GET':
            if (isset($_GET['id'])) {
                $produto = buscarPorId($pdo, lerId());
                if (!$produto) {
                    responder(404, false, 'Produto não encontrado.');
                }
                responder(200, true, 'Produto encontrado.', $produto);
            }

            $sql = 'SELECT * FROM produtos WHERE 1 = 1';
            $params = [];

            $busca = trim($_GET['busca'] ?? '');
            if ($busca !== '') {
                $sql .= ' AND (nome LIKE :busca OR descricao LIKE :busca2)';
                $params[':busca'] = "%$busca%";
                $params[':busca2'] = "%$busca%";
            }

            $categoria = $_GET['categoria'] ?? '';
            if (in_array($categoria, CATEGORIAS, true)) {
                $sql .= ' AND categoria = :categoria';
                $params[':categoria'] = $categoria;
            }

            // ordenação por lista fechada (evita SQL injection)
            $ordens = [
                'menor' => 'preco ASC',
                'maior' => 'preco DESC',
                'nome' => 'nome ASC',
                'recentes' => 'id DESC',
            ];
            $sql .= ' ORDER BY ' . ($ordens[$_GET['ordem'] ?? ''] ?? 'id ASC');

            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $produtos = array_map('formatarProduto', $stmt->fetchAll());

            responder(200, true, count($produtos) . ' produto(s) encontrado(s).', $produtos);
            break;

        /* ---------------- CREATE ---------------- */
        case 'POST':
            $dados = validarProduto(lerCorpoJson());
            $stmt = $pdo->prepare(
                'INSERT INTO produtos (nome, descricao, categoria, preco, estoque, icone)
                 VALUES (:nome, :descricao, :categoria, :preco, :estoque, :icone)'
            );
            $stmt->execute($dados);
            $novo = buscarPorId($pdo, (int) $pdo->lastInsertId());
            responder(201, true, 'Produto cadastrado com sucesso!', $novo);
            break;

        /* ---------------- UPDATE ---------------- */
        case 'PUT':
            $id = lerId();
            if (!buscarPorId($pdo, $id)) {
                responder(404, false, 'Produto não encontrado.');
            }
            $dados = validarProduto(lerCorpoJson());
            $dados[':id'] = $id;
            $stmt = $pdo->prepare(
                'UPDATE produtos
                    SET nome = :nome, descricao = :descricao, categoria = :categoria,
                        preco = :preco, estoque = :estoque, icone = :icone
                  WHERE id = :id'
            );
            $stmt->execute($dados);
            responder(200, true, 'Produto atualizado com sucesso!', buscarPorId($pdo, $id));
            break;

        /* ---------------- DELETE ---------------- */
        case 'DELETE':
            $id = lerId();
            $stmt = $pdo->prepare('DELETE FROM produtos WHERE id = :id');
            $stmt->execute([':id' => $id]);
            if ($stmt->rowCount() === 0) {
                responder(404, false, 'Produto não encontrado.');
            }
            responder(200, true, 'Produto excluído com sucesso!', ['id' => $id]);
            break;

        default:
            responder(405, false, 'Método não permitido.');
    }
} catch (PDOException $e) {
    // Não mostra detalhes do banco para o usuário; registra no log do servidor.
    error_log('Erro no banco: ' . $e->getMessage());
    responder(500, false, 'Erro ao acessar o banco de dados. Verifique se o MySQL está ligado e o banco foi importado.');
}
