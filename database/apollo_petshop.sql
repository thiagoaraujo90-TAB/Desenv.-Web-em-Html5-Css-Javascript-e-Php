-- =====================================================
-- Apollo Pet Shop - Banco de dados (MySQL)
-- Importe este arquivo no phpMyAdmin (aba "Importar")
-- ou rode: mysql -u root < apollo_petshop.sql
-- =====================================================

CREATE DATABASE IF NOT EXISTS apollo_petshop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE apollo_petshop;

DROP TABLE IF EXISTS produtos;

CREATE TABLE produtos (
  id             INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  nome           VARCHAR(100)  NOT NULL,
  descricao      VARCHAR(255)  NULL,
  categoria      ENUM('racao', 'brinquedo', 'acessorio', 'higiene') NOT NULL,
  preco          DECIMAL(10,2) NOT NULL,
  estoque        INT UNSIGNED  NOT NULL DEFAULT 0,
  icone          VARCHAR(10)   NOT NULL DEFAULT '🐾',
  criado_em      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_categoria (categoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO produtos (nome, descricao, categoria, preco, estoque, icone) VALUES
('Ração Premium Cães 15kg',     'Ração super premium para cães adultos.',        'racao',     189.90, 25, '🦴'),
('Ração Gatos Castrados 10kg',  'Controle de peso para gatos castrados.',        'racao',     159.90, 18, '🐟'),
('Petisco Natural 500g',        'Petisco de carne desidratada, sem corantes.',   'racao',      34.90, 40, '🥩'),
('Bolinha Mordedor',            'Bolinha resistente para cães de todos os portes.', 'brinquedo', 19.90, 60, '🎾'),
('Arranhador para Gatos',       'Arranhador com plataforma e brinquedo.',        'brinquedo',  89.90, 10, '🐱'),
('Corda Interativa',            'Corda de algodão para brincar e limpar os dentes.', 'brinquedo', 24.90, 35, '🪢'),
('Coleira Ajustável',           'Coleira de nylon com fivela de segurança.',     'acessorio',  39.90, 30, '📿'),
('Cama Pet Confort',            'Cama acolchoada e lavável, tamanho M.',         'acessorio', 129.90,  8, '🛏️'),
('Comedouro Inox Duplo',        'Comedouro e bebedouro em aço inox.',            'acessorio',  49.90, 22, '🥣'),
('Shampoo Neutro 500ml',        'Shampoo hipoalergênico para cães e gatos.',     'higiene',    29.90, 45, '🧴'),
('Tapete Higiênico (30un)',     'Tapete com gel superabsorvente.',               'higiene',    59.90, 28, '🧻'),
('Escova Removedora de Pelos',  'Escova autolimpante para pelos soltos.',        'higiene',    44.90, 15, '🪮');
