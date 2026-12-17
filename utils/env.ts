/** Toolshop UI. CI sets BASE_URL to Toolshop in Docker. */
export const baseUrl = process.env.BASE_URL ?? 'https://practicesoftwaretesting.com';

/** Toolshop API. CI sets API_URL to Toolshop in Docker. */
export const apiUrl = process.env.API_URL ?? 'https://api.practicesoftwaretesting.com';
