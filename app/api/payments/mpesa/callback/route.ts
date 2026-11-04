import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../../../lib/supabase-admin';
import { reconcileAttempt } from '../../../../../lib/mpesa-reconcile';

export async function POST(req: NextRequest) {
  const attempt = req.nextUrl.searchParams.get('attempt') || '';
  if (!/^[0-9a-f-]{36}$/i.test(attempt)) return new Response(null, { status: 400 });
  const payload = await req.json().catch(() => null);
  const callback = payload?.Body?.stkCallback;
  const { data, error } = await getSupabaseAdmin().from('mpesa_payments').select('id,amount,phone_number,status,checkout_request_id,merchant_request_id').eq('id', attempt).maybeSingle();
  if (error || data?.checkout_request_id.startsWith('reserved-')) return new Response(null, { status: 503 });
  if (data?.status === 'pending' && callback?.CheckoutRequestID === data.checkout_request_id && callback.MerchantRequestID === data.merchant_request_id) {
    const items = callback.CallbackMetadata?.Item;
    let receipt = null;
    if (String(callback.ResultCode) === '0') {
      if (!Array.isArray(items)) return new Response(null, { status: 422 });
      const value = (key: string) => items.find(item => item?.Name === key)?.Value;
      if (Number(value('Amount')) !== Number(data.amount) || String(value('PhoneNumber')) !== data.phone_number) return new Response(null, { status: 422 });
      receipt = value('MpesaReceiptNumber');
      if (typeof receipt !== 'string' || !/^[A-Z0-9]{8,20}$/.test(receipt)) return new Response(null, { status: 422 });
    }
    if (await reconcileAttempt(data, receipt) === null) return new Response(null, { status: 503 });
  }
  return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
}
