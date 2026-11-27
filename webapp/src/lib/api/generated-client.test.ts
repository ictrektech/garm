import { afterEach, describe, expect, it, vi } from 'vitest';
import { GeneratedGarmApiClient } from './generated-client';

// The pool form hides its target picker for callers without admin rights. That
// decision needs the HTTP status, which the thrown error has to carry.
describe('requestJSON error status', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('carries the status of a 401 answer', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: false,
				status: 401,
				text: async () => JSON.stringify({ error: 'Not Authorized', details: '' })
			})
		);
		const client = new GeneratedGarmApiClient('http://garm.test');

		const error = await client.listProviderTargets('vscheduler').catch((err: unknown) => err);

		expect(error).toBeInstanceOf(Error);
		expect((error as Error).message).toBe('Not Authorized');
		expect((error as Error & { status?: number }).status).toBe(401);
	});
});
