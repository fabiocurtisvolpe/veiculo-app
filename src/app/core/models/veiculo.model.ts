export interface Veiculo {
  id?: number;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  cor: string;
  precoEmReais?: number;
  precoUsd?: number;
  ativo?: boolean;
  descricao?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface VeiculoPage {
  content: Veiculo[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface VeiculoFilter {
  marca?: string;
  ano?: number;
  cor?: string;
  minPreco?: number;
  maxPreco?: number;
  page?: number;
  size?: number;
  sort?: string;
}

export interface RelatorioPorMarca {
  marca: string;
  quantidade: number;
}

export interface TokenResponse {
  token: string;
  token_type: string;
  expires_in: number;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
}
