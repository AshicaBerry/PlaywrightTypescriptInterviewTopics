import { APIRequestContext, APIResponse, test as base } from '@playwright/test';

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseURL: string,
  ) {}

  get(path: string): Promise<APIResponse> {
    return this.request.get(`${this.baseURL}${path}`);
  }

  post(path: string, data: unknown): Promise<APIResponse> {
    return this.request.post(`${this.baseURL}${path}`, { data });
  }
}

export const test = base.extend<{ api: ApiClient }>({
  api: async ({ request, baseURL }, use) => {
    await use(new ApiClient(request, baseURL ?? 'http://127.0.0.1:4173'));
  },
});

export { expect } from '@playwright/test';
