import { Bytid } from '@uverifyng/node';

export async function verifyBVN(bvn: string, firstName?: string, lastName?: string) {
  const apiKey = process.env.BYTID_API_KEY;

  if (!apiKey) {
    return { success: false, message: 'KYC provider is not configured.' };
  }

  const bytid = new Bytid({ apiKey });

  try {
    const response = await bytid.identity.bvn({
      id_number: bvn,
      first_name: firstName || 'Test',
      last_name: lastName || 'User',
    });

    if (response.status === 'verified') {
      return { success: true, data: response.data };
    }

    return { success: false, message: 'BVN verification failed' };
  } catch (error: any) {
    console.error("Bytid API Error:", error);
    return { success: false, message: error.message || 'An unexpected error occurred' };
  }
}
