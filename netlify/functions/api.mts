import type { Config } from '@netlify/functions';
import { handleApiRequest } from '../../server/handler';

export default async (request: Request): Promise<Response> => handleApiRequest(request);

export const config: Config = {
  path: '/api/*',
};
