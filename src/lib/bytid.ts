import { Bytid } from '@uverifyng/node';

const bytid = new Bytid({
  apiKey: process.env.BYTID_API_KEY!,
});

export async function verifyBVN(bvn: string, firstName?: string, lastName?: string) {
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
