import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload = await req.json();
    console.log('Webhook recebido:', payload);

    const {
      id,
      external_id,
      total_amount,
      status,
      payment_method
    } = payload;

    const { data: webhookRecord, error: webhookError } = await supabase
      .from('webhooks')
      .insert({
        genesys_transaction_id: id?.toString(),
        status: status,
        raw_status: status,
        webhook_type: 'transaction',
        payload: payload,
        processed: false,
      })
      .select()
      .single();

    if (webhookError) {
      console.error('Erro ao salvar webhook:', webhookError);
      return new Response(
        JSON.stringify({ error: 'Failed to save webhook' }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let transactionQuery = supabase
      .from('transactions')
      .select('*');

    if (id) {
      transactionQuery = transactionQuery.eq('genesys_transaction_id', id.toString());
    } else if (external_id) {
      transactionQuery = transactionQuery.eq('external_reference', external_id);
    }

    const { data: transaction, error: txError } = await transactionQuery.maybeSingle();

    if (txError) {
      console.error('Erro ao buscar transação:', txError);
      return new Response(
        JSON.stringify({ error: 'Failed to find transaction' }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!transaction) {
      console.warn('Transação não encontrada:', { id, external_id });
      return new Response(
        JSON.stringify({ success: true, message: 'Transaction not found, webhook saved' }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const mappedStatus = mapGenesysStatus(status);

    const { error: updateError } = await supabase
      .from('transactions')
      .update({ status: mappedStatus })
      .eq('id', transaction.id);

    if (updateError) {
      console.error('Erro ao atualizar transação:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update transaction' }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    await supabase
      .from('webhooks')
      .update({
        processed: true,
        processed_at: new Date().toISOString(),
        transaction_id: transaction.id,
      })
      .eq('id', webhookRecord.id);

    console.log('Transação atualizada com sucesso:', transaction.id);

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook processed successfully' }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error('Erro no webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function mapGenesysStatus(genesysStatus: string): string {
  const statusMap: Record<string, string> = {
    'PENDING': 'pending',
    'AUTHORIZED': 'approved',
    'FAILED': 'failed',
    'CHARGEBACK': 'chargeback',
    'IN_DISPUTE': 'in_dispute'
  };

  return statusMap[genesysStatus] || genesysStatus.toLowerCase();
}
