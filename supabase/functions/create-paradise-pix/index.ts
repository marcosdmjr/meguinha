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

    const { amount, customer, tracking, extras } = await req.json();

    console.log('Received request:', { amount, customer, tracking, extras });

    const paradiseApiKey = Deno.env.get("PARADISE_API_KEY");
    const productHash = Deno.env.get("PARADISE_PRODUCT_HASH");

    console.log('Config check:', {
      hasApiKey: !!paradiseApiKey,
      hasProductHash: !!productHash
    });

    if (!paradiseApiKey || !productHash) {
      console.error('Missing configuration');
      return new Response(
        JSON.stringify({ error: "Paradise API configuration missing" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const reference = `REF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const amountInCents = Math.round(amount * 100);

    const orderBumps = extras && extras.length > 0
      ? extras.map((e: any) => e.hash).filter(Boolean)
      : [];

    const payload = {
      amount: amountInCents,
      description: "Kit Patriota - Juntos pelo Brasil",
      reference: reference,
      productHash: productHash,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone.replace(/\D/g, ""),
        document: customer.document.replace(/\D/g, ""),
      },
    };

    if (orderBumps.length > 0) {
      (payload as any).orderbump = orderBumps;
    }

    if (tracking) {
      (payload as any).tracking = tracking;
    }

    console.log('Sending to Paradise:', payload);

    const response = await fetch(
      "https://multi.paradisepags.com/api/v1/transaction.php",
      {
        method: "POST",
        headers: {
          "X-API-Key": paradiseApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    console.log('Paradise response status:', response.status);

    const responseText = await response.text();
    console.log('Paradise response text:', responseText);

    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse Paradise response:', responseText);
      return new Response(
        JSON.stringify({ error: "Invalid response from Paradise API", details: responseText }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!response.ok) {
      console.error('Paradise API error:', responseData);
      return new Response(
        JSON.stringify({ error: "Failed to create transaction", details: responseData }),
        {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log('Success! Returning data:', responseData);

    // Salvar no banco de dados
    const { data: dbTransaction, error: dbError } = await supabase
      .from('transactions')
      .insert({
        paradise_transaction_id: responseData.transaction_id?.toString(),
        external_reference: reference,
        amount: amount,
        amount_cents: amountInCents,
        status: 'pending',
        customer_name: customer.name,
        customer_email: customer.email,
        customer_document: customer.document,
        customer_phone: customer.phone,
        qr_code: responseData.qr_code,
        qr_code_base64: responseData.qr_code_base64,
        expires_at: responseData.expires_at,
        tracking_data: tracking || {},
        extras: extras || [],
        raw_response: responseData
      })
      .select()
      .single();

    if (dbError) {
      console.error('Error saving to database:', dbError);
    } else {
      console.log('Transaction saved to database:', dbTransaction.id);
    }

    return new Response(
      JSON.stringify(responseData),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error', stack: error.stack }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});