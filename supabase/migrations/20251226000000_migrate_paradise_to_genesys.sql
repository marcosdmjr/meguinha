/*
  # Migração de Paradise para Genesys

  1. Mudanças
    - Renomear coluna `paradise_transaction_id` para `genesys_transaction_id` na tabela `transactions`
    - Renomear coluna `paradise_transaction_id` para `genesys_transaction_id` na tabela `webhooks`
    - Remover índices antigos e criar novos com nomes atualizados

  2. Notas
    - Esta migration preserva todos os dados existentes
    - Os índices são recriados para refletir os novos nomes de colunas
*/

-- Renomear coluna na tabela transactions
ALTER TABLE transactions
  RENAME COLUMN paradise_transaction_id TO genesys_transaction_id;

-- Renomear coluna na tabela webhooks
ALTER TABLE webhooks
  RENAME COLUMN paradise_transaction_id TO genesys_transaction_id;

-- Remover índice antigo e criar novo na tabela transactions
DROP INDEX IF EXISTS idx_transactions_paradise_id;
CREATE INDEX IF NOT EXISTS idx_transactions_genesys_id ON transactions(genesys_transaction_id);

-- Remover índice antigo e criar novo na tabela webhooks
DROP INDEX IF EXISTS idx_webhooks_paradise_id;
CREATE INDEX IF NOT EXISTS idx_webhooks_genesys_id ON webhooks(genesys_transaction_id);
