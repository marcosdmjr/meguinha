import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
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

    let transactionId;

    if (req.method === "POST") {
      const body = await req.json();
      transactionId = body.transaction_id;
    } else {
      const url = new URL(req.url);
      transactionId = url.searchParams.get("transaction_id");
    }

    if (!transactionId) {
      return new Response(
        JSON.stringify({ error: "transaction_id is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: dbTransaction, error: dbError } = await supabase
      .from('transactions')
      .select('status')
      .eq('genesys_transaction_id', transactionId)
      .maybeSingle();

    if (dbError) {
      console.error('Database error:', dbError);
    }

    if (dbTransaction && dbTransaction.status === 'approved') {
      return new Response(
        JSON.stringify({ status: 'approved' }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const genesysApiSecret = Deno.env.get("GENESYS_API_SECRET");

    if (!genesysApiSecret) {
      return new Response(
        JSON.stringify({ error: "Genesys API configuration missing" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const response = await fetch(
      `https://api.genesys.finance/v1/transactions/${transactionId}`,
      {
        method: "GET",
        headers: {
          "api-secret": genesysApiSecret,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch transaction status", details: data }),
        {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (data.status && data.status !== 'PENDING' && dbTransaction) {
      const mappedStatus = mapGenesysStatus(data.status);
      await supabase
        .from('transactions')
        .update({ status: mappedStatus })
        .eq('genesys_transaction_id', transactionId);
    }

    return new Response(
      JSON.stringify({ status: mapGenesysStatus(data.status), transaction: data }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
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
