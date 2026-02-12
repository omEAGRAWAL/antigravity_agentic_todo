import { writable } from 'svelte/store';

const storedToken = localStorage.getItem('token');
export const token = writable(storedToken);
export const user = writable(null);

token.subscribe(value => {
    if (value) {
        localStorage.setItem('token', value);
    } else {
        localStorage.removeItem('token');
    }
});
