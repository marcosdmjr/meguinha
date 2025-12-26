/*
  # Criar Tabelas de Transações PIX

  1. Novas Tabelas
    - `transactions`
      - `id` (uuid, chave primária)
      - `paradise_transaction_id` (text, ID retornado pela Paradise)
      - `external_reference` (text, nossa referência única)
      - `amount` (numeric, valor em reais)
      - `amount_cents` (integer, valor em centavos)
      - `status` (text, pending/approved/failed/refunded)
      - `customer_name` (text)
      - `customer_email` (text)
      - `customer_document` (text)
      - `customer_phone` (text)
      - `qr_code` (text, código PIX)
      - `qr_code_base64` (text, QR code em base64)
      - `expires_at` (timestamptz, quando expira)
      - `tracking_data` (jsonb, UTMs e parâmetros de rastreamento)
      - `extras` (jsonb, order bumps e extras)
      - `raw_response` (jsonb, resposta completa da Paradise)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `webhooks`
      - `id` (uuid, chave primária)
      - `transaction_id` (uuid, FK para transactions)
      - `paradise_transaction_id` (text)
      - `status` (text)
      - `raw_status` (text, status original da Paradise)
      - `webhook_type` (text)
      - `payload` (jsonb, payload completo do webhook)
      - `received_at` (timestamptz)
      - `processed` (boolean)
      - `processed_at` (timestamptz)

  2. Segurança
    - Habilitar RLS em ambas as tabelas
    - Políticas restritivas apenas para service_role
*/

-- Criar tabela de transações
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paradise_transaction_id text,
  external_reference text UNIQUE NOT NULL,
  amount numeric NOT NULL,
  amount_cents integer NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_document text NOT NULL,
  customer_phone text NOT NULL,
  qr_code text,
  qr_code_base64 text,
  expires_at timestamptz,
  tracking_data jsonb DEFAULT '{}'::jsonb,
  extras jsonb DEFAULT '[]'::jsonb,
  raw_response jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar índices para queries rápidas
CREATE INDEX IF NOT EXISTS idx_transactions_paradise_id ON transactions(paradise_transaction_id);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON transactions(external_reference);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_customer_email ON transactions(customer_email);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);

-- Criar tabela de webhooks
CREATE TABLE IF NOT EXISTS webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid REFERENCES transactions(id) ON DELETE SET NULL,
  paradise_transaction_id text NOT NULL,
  status text NOT NULL,
  raw_status text,
  webhook_type text DEFAULT 'transaction',
  payload jsonb NOT NULL,
  received_at timestamptz DEFAULT now(),
  processed boolean DEFAULT false,
  processed_at timestamptz
);

-- Criar índices para webhooks
CREATE INDEX IF NOT EXISTS idx_webhooks_transaction_id ON webhooks(transaction_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_paradise_id ON webhooks(paradise_transaction_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_processed ON webhooks(processed);
CREATE INDEX IF NOT EXISTS idx_webhooks_received_at ON webhooks(received_at DESC);

-- Habilitar RLS
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;

-- Políticas restritivas (apenas service_role pode acessar)
CREATE POLICY "Service role can manage transactions"
  ON transactions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can manage webhooks"
  ON webhooks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at
DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();