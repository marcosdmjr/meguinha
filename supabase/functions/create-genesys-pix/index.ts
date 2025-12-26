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

    const {
      external_id,
      total_amount,
      payment_method,
      webhook_url,
      items,
      ip,
      customer
    } = await req.json();

    console.log('Received request:', { external_id, total_amount, customer });

    const genesysApiSecret = Deno.env.get("GENESYS_API_SECRET");

    console.log('Config check:', {
      hasApiSecret: !!genesysApiSecret
    });

    if (!genesysApiSecret) {
      console.error('Missing Genesys API Secret');
      return new Response(
        JSON.stringify({ error: "Genesys API configuration missing" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const payload = {
      external_id: external_id,
      total_amount: total_amount,
      payment_method: payment_method,
      webhook_url: webhook_url,
      items: items,
      ip: ip,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        document_type: customer.document_type,
        document: customer.document,
        utm_source: customer.utm_source || '',
        utm_medium: customer.utm_medium || '',
        utm_campaign: customer.utm_campaign || '',
        utm_content: customer.utm_content || '',
        utm_term: customer.utm_term || ''
      }
    };

    console.log('Sending to Genesys:', payload);

    const response = await fetch(
      "https://api.genesys.finance/v1/transactions",
      {
        method: "POST",
        headers: {
          "api-secret": genesysApiSecret,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    console.log('Genesys response status:', response.status);

    const responseText = await response.text();
    console.log('Genesys response text:', responseText);

    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse Genesys response:', responseText);
      return new Response(
        JSON.stringify({ error: "Invalid response from Genesys API", details: responseText }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!response.ok) {
      console.error('Genesys API error:', responseData);
      return new Response(
        JSON.stringify({ error: "Failed to create transaction", details: responseData }),
        {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log('Success! Returning data:', responseData);

    const { data: dbTransaction, error: dbError } = await supabase
      .from('transactions')
      .insert({
        genesys_transaction_id: responseData.id?.toString(),
        external_reference: external_id,
        amount: total_amount / 100,
        amount_cents: total_amount,
        status: responseData.status || 'pending',
        customer_name: customer.name,
        customer_email: customer.email,
        customer_document: customer.document,
        customer_phone: customer.phone,
        qr_code: responseData.pix?.payload,
        qr_code_base64: responseData.pix?.qr_code_base64,
        expires_at: responseData.created_at,
        tracking_data: {
          utm_source: customer.utm_source,
          utm_medium: customer.utm_medium,
          utm_campaign: customer.utm_campaign,
          utm_content: customer.utm_content,
          utm_term: customer.utm_term,
        },
        extras: items.filter((item: any) => item.id.startsWith('extra-')),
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
      JSON.stringify({
        id: responseData.id,
        transaction_id: responseData.id,
        external_id: responseData.external_id,
        status: responseData.status,
        qr_code: responseData.pix?.payload,
        qr_code_base64: responseData.pix?.qr_code_base64 || null,
        payment_method: responseData.payment_method,
        created_at: responseData.created_at
      }),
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