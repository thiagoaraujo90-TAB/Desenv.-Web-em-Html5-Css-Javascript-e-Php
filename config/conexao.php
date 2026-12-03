<?php
/**
 * Apollo Pet Shop - Conexão com o banco de dados MySQL via PDO.
 * Ajuste as constantes abaixo se o seu MySQL usar outro usuário/senha.
 */

const DB_HOST = 'localhost';
const DB_NOME = 'apollo_petshop';
const DB_USUARIO = 'root';
const DB_SENHA = '';          // XAMPP vem com senha vazia por padrão
const DB_CHARSET = 'utf8mb4';

function conectar(): PDO
{
    static $pdo = null;  // reaproveita a mesma conexão na requisição

    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NOME . ';charset=' . DB_CHARSET;

        $pdo = new PDO($dsn, DB_USUARIO, DB_SENHA, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // erros viram exceções
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,      // resultados como array associativo
            PDO::ATTR_EMULATE_PREPARES   => false,                 // prepared statements reais
        ]);
    }

    return $pdo;
}
