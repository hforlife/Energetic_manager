/**
 * Enveloppe standard d'une ressource unique renvoyée par l'API Laravel
 * (via un API Resource) : { data: {...} }
 */
export interface ApiSingleResponse<T> {
  data: T;
}

/**
 * Enveloppe standard d'une collection non paginée
 */
export interface ApiCollectionResponse<T> {
  data: T[];
}

/**
 * Enveloppe standard d'une collection paginée (Laravel paginate())
 */
export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    per_page: number;
    to: number | null;
    total: number;
  };
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

/**
 * Paramètres de requête communs pour les listes (pagination, recherche, tri)
 */
export interface ListQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  [key: string]: string | number | undefined;
}