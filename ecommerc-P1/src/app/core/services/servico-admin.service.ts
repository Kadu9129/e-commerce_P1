import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Produto, Categoria } from '../../models/produto.model';
import { Usuario } from '../../models/usuario.model';
import { ApiResponse } from '../../models/resposta-api.model';

export interface Estatisticas {
  totalProdutos: number;
  produtosAtivos: number;
  produtosInativos: number;
  produtosEmDestaque: number;
  totalCategorias: number;
  totalUsuarios: number;
  usuariosAtivos: number;
}

export interface ProdutoForm {
  nome: string;
  slug: string;
  descricao: string;
  preco: number;
  estoque: number;
  categoriaId: number;
  imagemPrincipal?: string;
  imagens?: string[];
  ativo: boolean;
  destaque: boolean;
  emPromocao: boolean;
}

interface CategoriaForm {
  nome: string;
  slug: string;
  descricao?: string;
  imagem?: string;
  ativo: boolean;
}

interface UsuarioUpdate {
  nome?: string;
  telefone?: string;
  endereco?: string;
  ativo?: boolean;
  papel?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ServicoAdmin {
  private baseUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  // ===================
  // DASHBOARD
  // ===================

  obterEstatisticas(): Observable<ApiResponse<Estatisticas>> {
    return this.http.get<ApiResponse<Estatisticas>>(`${this.baseUrl}/dashboard/estatisticas`);
  }

  // ===================
  // PRODUTOS
  // ===================

  criarProduto(produto: ProdutoForm): Observable<ApiResponse<Produto>> {
    return this.http.post<ApiResponse<Produto>>(`${this.baseUrl}/produtos`, produto);
  }

  atualizarProduto(id: number, produto: Partial<ProdutoForm>): Observable<ApiResponse<Produto>> {
    return this.http.put<ApiResponse<Produto>>(`${this.baseUrl}/produtos/${id}`, produto);
  }

  deletarProduto(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/produtos/${id}`);
  }

  // ===================
  // CATEGORIAS
  // ===================

  criarCategoria(categoria: CategoriaForm): Observable<ApiResponse<Categoria>> {
    return this.http.post<ApiResponse<Categoria>>(`${this.baseUrl}/categorias`, categoria);
  }

  atualizarCategoria(id: number, categoria: Partial<CategoriaForm>): Observable<ApiResponse<Categoria>> {
    return this.http.put<ApiResponse<Categoria>>(`${this.baseUrl}/categorias/${id}`, categoria);
  }

  deletarCategoria(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/categorias/${id}`);
  }

  // ===================
  // USUÁRIOS
  // ===================

  listarUsuarios(filtros?: {
    busca?: string;
    papel?: string;
    ativo?: boolean;
  }): Observable<ApiResponse<Usuario[]>> {
    let params = new HttpParams();
    
    if (filtros?.busca) {
      params = params.set('busca', filtros.busca);
    }
    if (filtros?.papel) {
      params = params.set('papel', filtros.papel);
    }
    if (filtros?.ativo !== undefined) {
      params = params.set('ativo', filtros.ativo.toString());
    }

    return this.http.get<ApiResponse<Usuario[]>>(`${this.baseUrl}/usuarios`, { params });
  }

  atualizarUsuario(id: number, usuario: UsuarioUpdate): Observable<ApiResponse<Usuario>> {
    return this.http.put<ApiResponse<Usuario>>(`${this.baseUrl}/usuarios/${id}`, usuario);
  }

  alterarStatusUsuario(id: number, ativo: boolean): Observable<ApiResponse<Usuario>> {
    return this.http.patch<ApiResponse<Usuario>>(
      `${this.baseUrl}/usuarios/${id}/status`,
      { ativo }
    );
  }

  alterarPapelUsuario(id: number, papel: string): Observable<ApiResponse<Usuario>> {
    return this.http.patch<ApiResponse<Usuario>>(
      `${this.baseUrl}/usuarios/${id}/papel`,
      { papel }
    );
  }

  // ===================
  // PEDIDOS
  // ===================

  listarPedidos(filtros?: {
    busca?: string;
    status?: string;
  }): Observable<ApiResponse<any[]>> {
    let params = new HttpParams();
    
    if (filtros?.busca) {
      params = params.set('busca', filtros.busca);
    }
    if (filtros?.status) {
      params = params.set('status', filtros.status);
    }

    return this.http.get<ApiResponse<any[]>>(`${this.baseUrl}/pedidos`, { params });
  }

  atualizarStatusPedido(id: number, status: string): Observable<ApiResponse<any>> {
    return this.http.patch<ApiResponse<any>>(
      `${this.baseUrl}/pedidos/${id}/status`,
      { status }
    );
  }
}
