import { MockShowNotesApi } from './mockClient';
import type { ShowNotesApi } from './types';

export type { ProjectSummary, ShowNotesApi } from './types';
export { MockShowNotesApi } from './mockClient';

/**
 * Builds the API client used by the workbench page.
 *
 * The order ships with mock data first (the requirement allows interface stubs),
 * so the only implementation today is the in-memory mock. To connect the real
 * service, return an object that implements ShowNotesApi and talks to the
 * platform gateway; no component or test needs to change.
 */
export function createShowNotesApi(): ShowNotesApi {
  return new MockShowNotesApi();
}

export const showNotesApi: ShowNotesApi = createShowNotesApi();
