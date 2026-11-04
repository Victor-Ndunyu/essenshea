import { NextRequest, NextResponse } from 'next/server';
import { authenticateCustomer, attachRefreshedCustomerSession, requestHasSameOrigin } from '../../../../lib/customer-auth';
import { getSupabaseAdmin } from '../../../../lib/supabase-admin';
import { initiateStkPush, mpesaEnabled, normalizeKenyanPhone } from '../../../../lib/mpesa';
import { reconcileAttempt } from '../../../../lib/mpesa-reconcile';
import { checkRateLimit } from '../../../../lib/rate-limit';
import { sendOperationalAlert } from '../../../../lib/notifications';

export async function POST(req: NextRequest) {
  if (!mpesaEnabled()) return NextResponse.json({ error: 'Online payment is unavailable.' }, { status: 503 });
  if (!requestHasSameOrigin(req)) return new Response(null, { status: 403 });
  const auth = await authenticateCustomer(req);
  if (!auth.user) return new Response(null, { status: 401 });
  const reply = (message: string, status = 200) => attachRefreshedCustomerSession(NextResponse.json({ message }, { status }), auth);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.order !== 'string' || !['pay','check'].includes(body.action)) return reply('Invalid request.', 400);
  const db = getSupabaseAdmin();
  const { data: order } = await db.from('orders').select('id,reference,total_amount,payment_status').eq('id', body.order).eq('customer_user_id', auth.user.id).maybeSingle();
  if (!order) return reply('Order unavailable.', 404);
  if (!await checkRateLimit({ key: 'stk:' + auth.user.id, limit: 15, windowSeconds: 300 })) return reply('Try again in five minutes.', 429);
  if (order.payment_status === 'paid') return reply('Payment confirmed.');
  const { data: pending, error } = await db.from('mpesa_payments').select('id,checkout_request_id,merchant_request_id').eq('order_id', order.id).eq('status','pending').maybeSingle();
  if (error) return reply('Payment records are temporarily unavailable.', 503);
  if (pending) {
    const code = await reconcileAttempt(pending);
    return reply(code === null ? 'Still checking your payment. Check again shortly.' : code === 0 ? 'M-PESA confirmed the payment. Refresh orders for its status.' : 'The payment did not complete. You can try again.');
  }
  if (body.action === 'check') return reply('No payment prompt is pending.');
  let phone: string;
  try { phone = normalizeKenyanPhone(body.phone); } catch { return reply('Enter a valid Kenyan M-PESA phone number.', 400); }
  if (body.amount !== Number(order.total_amount)) return reply("The order total changed. Refresh before paying.", 409);
  const { data: attempt, error: reserveError } = await db.rpc('reserve_mpesa', { p_order: order.id, p_user: auth.user.id, p_phone: phone, p_expected: body.amount });
  if (reserveError || !attempt) return reply('Refresh your order to check the amount or an existing payment.', 409);
  try {
    const result = await initiateStkPush({ phone, amount: Number(order.total_amount), reference: order.reference, attempt });
    const { error: saveError } = await db.from('mpesa_payments').update({ checkout_request_id: result.checkoutRequestId, merchant_request_id: result.merchantRequestId }).eq('id', attempt);
    if (saveError) throw new Error('Unable to link prompt');
    return reply('Check your phone for the M-PESA prompt. Then select Check payment.');
  } catch {
    await sendOperationalAlert('M-PESA payment needs reconciliation', 'Check the provider records for ' + order.reference + ' before releasing the pending attempt.');
    return reply('We could not confirm the prompt. The team has been alerted. Please hold off on paying again.');
  }
}
