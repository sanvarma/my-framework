import { type APIRequestContext } from '@playwright/test';

export abstract class BaseApiService {
  constructor(protected readonly request: APIRequestContext) {}
}
