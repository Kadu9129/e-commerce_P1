// Interfaces para respostas da API
export interface RespostaApi<T> {
  sucesso: boolean;
  dados?: T;
  mensagem?: string;
  erros?: string[];
}

export interface RespostaPaginada<T> {
  resultados: T[];
  total: number;
  proximo?: string;
  anterior?: string;
}

// Aliases para compatibilidade com código TypeScript/Angular
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
}
