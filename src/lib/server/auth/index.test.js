import { describe, expect, it } from 'vitest';
import { auth } from './index.js';

// The real better-auth instance. The tests run without DATABASE_URL, so it
// sits on Drizzle's mock and only what it answers before a query is tested.

describe('routes the app does not use', () => {
	it.each(['/sign-in/social', '/link-social'])('does not serve %s', async (path) => {
		const response = await auth.handler(
			new Request(`http://localhost:5173/api/auth${path}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json', origin: 'http://localhost:5173' },
				body: JSON.stringify({})
			})
		);

		expect(response.status).toBe(404);
	});
});
