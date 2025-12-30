// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createClient } from "jsr:@supabase/supabase-js@2";

interface ProcessReceiptRequest {
    receipt_id: string;
}

interface ProcessReceiptResponse {
    success: boolean;
    message: string;
    receipt_id: string;
    status: string;
    extracted_data?: {
        merchant_name: string | null;
        total_amount: number | null;
        receipt_date: string | null;
        items: Array<{
            name: string;
            quantity: number | null;
            unit_price: number | null;
            line_total: number | null;
        }>;
    };
}

Deno.serve(async (req) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response(null, {
            headers: {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
            },
        });
    }

    try {
        // Verify authorization
        const authHeader = req.headers.get("Authorization");
        if (!authHeader) {
            return new Response(
                JSON.stringify({ success: false, message: "Missing authorization header" }),
                { status: 401, headers: { "Content-Type": "application/json" } }
            );
        }

        // Create Supabase client
        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

        if (!supabaseUrl || !supabaseKey) {
            throw new Error("Missing Supabase environment variables");
        }

        const supabase = createClient(supabaseUrl, supabaseKey, {
            global: { headers: { Authorization: authHeader } },
        });

        // Get the user from the auth header
        const { data: { user }, error: authError } = await supabase.auth.getUser(
            authHeader.replace("Bearer ", "")
        );

        if (authError || !user) {
            return new Response(
                JSON.stringify({ success: false, message: "Invalid or expired token" }),
                { status: 401, headers: { "Content-Type": "application/json" } }
            );
        }

        // Parse request body
        const body: ProcessReceiptRequest = await req.json();
        const { receipt_id } = body;

        if (!receipt_id) {
            return new Response(
                JSON.stringify({ success: false, message: "receipt_id is required" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        // Verify the receipt belongs to the user
        const { data: receipt, error: receiptError } = await supabase
            .from("receipts")
            .select("*")
            .eq("id", receipt_id)
            .eq("user_id", user.id)
            .single();

        if (receiptError || !receipt) {
            return new Response(
                JSON.stringify({ success: false, message: "Receipt not found or access denied" }),
                { status: 404, headers: { "Content-Type": "application/json" } }
            );
        }

        // Update status to processing
        await supabase
            .from("receipts")
            .update({ status: "processing" })
            .eq("id", receipt_id);

        // TODO: Implement actual OCR + LLM extraction here
        // For now, simulate processing with placeholder data

        // Simulate processing delay (remove in production)
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Placeholder extracted data
        const extractedData = {
            merchant_name: null,
            total_amount: null,
            receipt_date: null,
            items: [],
        };

        // Update status to processed
        await supabase
            .from("receipts")
            .update({
                status: "processed",
                processed_at: new Date().toISOString(),
            })
            .eq("id", receipt_id);

        const response: ProcessReceiptResponse = {
            success: true,
            message: "Receipt processed successfully (stub - no actual extraction)",
            receipt_id,
            status: "processed",
            extracted_data: extractedData,
        };

        return new Response(JSON.stringify(response), {
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
            },
        });

    } catch (error) {
        console.error("Error processing receipt:", error);

        return new Response(
            JSON.stringify({
                success: false,
                message: error instanceof Error ? error.message : "Unknown error",
            }),
            {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
                },
            }
        );
    }
});
