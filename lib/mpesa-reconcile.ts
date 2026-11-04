import { getSupabaseAdmin } from './supabase-admin';
import { queryStk } from './mpesa';

export async function reconcileAttempt(payment: { id: string; checkout_request_id: string; merchant_request_id: string | null }, receipt: string | null = null) {
  if (!payment.merchant_request_id) return null;
  const code = await queryStk(payment.checkout_request_id, payment.merchant_request_id);
  if (code === null) return null;
  const { error } = await getSupabaseAdmin().rpc('settle_mpesa', {
    p_attempt: payment.id, p_checkout: payment.checkout_request_id,
    p_code: code, p_receipt: code === 0 ? receipt : null,
  });
  if (error) throw new Error('Payment settlement unavailable');
  return code;
}
