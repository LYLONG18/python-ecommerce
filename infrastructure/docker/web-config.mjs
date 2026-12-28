import { writeFileSync } from 'node:fs';

const config = {
  production: true,
  apiUrl: '/api/v1',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  bakongAccountId: process.env.BAKONG_ACCOUNT_ID || '',
  bakongMerchantName: process.env.BAKONG_MERCHANT_NAME || 'Pro Fashion',
};
writeFileSync('apps/web/src/environments/environment.production.ts',
  'export const environment = ' + JSON.stringify(config) + ';\n');
