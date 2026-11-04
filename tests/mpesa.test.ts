import test from 'node:test';
import assert from 'node:assert/strict';
import { initiateStkPush, queryStk, mpesaEnabled } from '../lib/mpesa.ts';

test('Daraja blocks sandbox in production and verifies the exact request before settlement', async () => {
  Object.assign(process.env, { NEXT_PUBLIC_SITE_URL: 'https://example.test', MPESA_ENABLED:'true', MPESA_BASE_URL:'https://sandbox.safaricom.co.ke',
    MPESA_PARTY_B:'999999', MPESA_SHORTCODE:'123456', MPESA_PASSKEY:'test', MPESA_CONSUMER_KEY:'test',
    MPESA_CONSUMER_SECRET:'test', MPESA_TRANSACTION_TYPE:'CustomerPayBillOnline', VERCEL_ENV:'production' });
  assert.equal(mpesaEnabled(), false);
  process.env.VERCEL_ENV = 'preview';
  assert.equal(mpesaEnabled(), true);
  const original = globalThis.fetch;
  let result: Record<string,unknown> = { ResponseCode:'0', ResultCode:'0', MerchantRequestID:'merchant', CheckoutRequestID:'checkout' };
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('/oauth/')) return Response.json({ access_token:'token' });
    if (String(url).includes('/processrequest')) {
      const data = JSON.parse(String(init?.body));
      assert.equal(data.Amount, 500);
      assert.equal(data.PartyA, '254712345678');
      assert.equal(data.PartyB, '999999');
    }
    return Response.json(result);
  };
  try {
    await initiateStkPush({ amount:500, phone:'0712345678', reference:'ESS-TEST', attempt:'test' });
    assert.equal(await queryStk('checkout','merchant'),0);
    assert.equal(await queryStk('different','merchant'),null);
    result.ResultCode = '1032';
    assert.equal(await queryStk('checkout','merchant'),1032);
    delete result.ResultCode;
    assert.equal(await queryStk('checkout','merchant'),null);
  } finally { globalThis.fetch = original; }
});
