import 'dotenv/config';
import { initiateTransfer } from '../src/lib/paystack';

async function main() {
  const amountKobo = 10000; // N100
  const recipientCode = 'RCP_test123'; // dummy recipient code for wiring/auth verification
  const reason = 'PaySplit integration test';

  console.log('Running Paystack transfer test with:', {
    amountKobo,
    recipientCode,
    reason,
    hasSecretKey: Boolean(process.env.PAYSTACK_SECRET_KEY),
    keyMode: process.env.PAYSTACK_SECRET_KEY?.startsWith('sk_live_')
      ? 'live'
      : process.env.PAYSTACK_SECRET_KEY?.startsWith('sk_test_')
        ? 'test'
        : process.env.PAYSTACK_SECRET_KEY
          ? 'unknown'
          : 'missing',
  });

  try {
    const result = await initiateTransfer(amountKobo, recipientCode, reason);
    console.log('Paystack response:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Script error:');
    console.error(error);
    process.exit(1);
  }
}

main();
