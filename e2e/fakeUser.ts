import { faker } from '@faker-js/faker';

/** A new account's details, within the app's username and password rules. */
export function fakeUser() {
    // lowercase because the server lowercases usernames and emails
    const username = `u${faker.string.alphanumeric({ length: 10, casing: 'lower' })}`;
    return {
        username,
        email: `${username}@example.com`,
        password: faker.internet.password({ length: 16 }),
    };
}
