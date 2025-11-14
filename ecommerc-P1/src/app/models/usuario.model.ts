export interface Usuario {
  id: number;
  email: string;
  senha?: string;
  nome: string;
  telefone?: string;
  endereco?: string;
  ativo: boolean;
  papel: 'user' | 'admin' | 'usuario';
  criadoEm: string;
  atualizadoEm: string;
}

export interface LoginUsuario {
  email: string;
  senha: string;
}

export interface RegistroUsuario {
  email: string;
  senha: string;
  nome: string;
  telefone?: string;
  endereco?: string;
}

export interface RespostaAutenticacao {
  usuario: Usuario;
  token: string;
  refreshToken?: string;
}
