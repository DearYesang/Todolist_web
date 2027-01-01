import { describe, expect, it } from 'vitest';
import { auth } from './index.js';

// The real better-auth instance. The tests run without DATABASE_URL, so it
// sits on Drizzle's mock and only what it answers before a query is tested.

/** @returns {any} */
function getPasskeyRegistrationOptions() {
	const plugin = /** @type {any} */ (auth.options.plugins.find((candidate) => candidate.id === 'passkey'));
	return plugin.options.registration;
}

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

describe('passkey registration without a context', () => {
	it('adds the passkey to the signed-in user', async () => {
		const { afterVerification } = getPasskeyRegistrationOptions();

		await expect(afterVerification({ ctx: {}, user: { id: 'user-1' }, context: null })).resolves.toEqual({
			userId: 'user-1'
		});
	});

	it('is refused when nobody is signed in', async () => {
		const { resolveUser } = getPasskeyRegistrationOptions();

		await expect(resolveUser({ ctx: {}, context: null })).rejects.toMatchObject({
			body: { code: 'INVALID_PASSKEY_REGISTRATION_EMAIL' }
		});
	});
});
