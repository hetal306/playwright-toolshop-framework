// Only the fields the tests read. Product ids are not typed on purpose: the public site uses
// ULID strings, other Toolshop builds use numbers.
export interface Status {
  version: string;
  app_name: string;
}

export interface Product {
  name: string;
  price: number;
}

export interface ProductPage {
  current_page: number;
  per_page: number;
  total: number;
  data: Product[];
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  email: string;
  first_name: string;
  last_name: string;
}

/** Laravel validation errors: field name → messages. */
export type ValidationErrors = Record<string, string[]>;
