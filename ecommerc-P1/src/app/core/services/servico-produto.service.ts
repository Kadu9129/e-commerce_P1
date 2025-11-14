import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Produto, Categoria } from '../../models/produto.model';
import { ApiResponse, PaginatedResponse, RespostaApi, RespostaPaginada } from '../../models/resposta-api.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicoProduto {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  
  private produtosSubject = new BehaviorSubject<Produto[]>([]);
  public produtos$ = this.produtosSubject.asObservable();
  
  private categoriasSubject = new BehaviorSubject<Categoria[]>([]);
  public categorias$ = this.categoriasSubject.asObservable();

  constructor() {
    this.carregarCategorias();
  }

  private carregarCategorias(): void {
    this.obterCategorias().subscribe();
  }

  obterProdutos(filtros?: {
    category?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    pageSize?: number;
  }): Observable<ApiResponse<PaginatedResponse<Produto>>> {
    
    let params = new HttpParams();
    
    if (filtros?.category) {
      params = params.set('categoriaId', filtros.category.toString());
    }
    if (filtros?.search) {
      params = params.set('busca', filtros.search);
    }
    if (filtros?.minPrice) {
      params = params.set('precoMinimo', filtros.minPrice.toString());
    }
    if (filtros?.maxPrice) {
      params = params.set('precoMaximo', filtros.maxPrice.toString());
    }
    if (filtros?.page) {
      params = params.set('pagina', filtros.page.toString());
    }
    if (filtros?.pageSize) {
      params = params.set('tamanhoPagina', filtros.pageSize.toString());
    }

    return this.http.get<RespostaApi<RespostaPaginada<Produto>>>(`${this.apiUrl}/produtos`, { params }).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.produtosSubject.next(response.dados.resultados);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados ? {
          results: response.dados.resultados,
          count: response.dados.total,
          next: response.dados.proximo,
          previous: response.dados.anterior
        } : undefined,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar produtos:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar produtos',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  obterProdutoPorId(id: number): Observable<ApiResponse<Produto>> {
    return this.http.get<RespostaApi<Produto>>(`${this.apiUrl}/produtos/${id}`).pipe(
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar produto:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar produto',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  obterProdutoPorSlug(slug: string): Observable<ApiResponse<Produto>> {
    return this.http.get<RespostaApi<Produto>>(`${this.apiUrl}/produtos/slug/${slug}`).pipe(
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar produto:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar produto',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  obterCategorias(): Observable<ApiResponse<Categoria[]>> {
    return this.http.get<RespostaApi<Categoria[]>>(`${this.apiUrl}/categorias`).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.categoriasSubject.next(response.dados);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar categorias:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar categorias',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  obterCategoriaPorId(id: number): Observable<ApiResponse<Categoria>> {
    return this.http.get<RespostaApi<Categoria>>(`${this.apiUrl}/categorias/${id}`).pipe(
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar categoria:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar categoria',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  obterProdutosEmDestaque(): Observable<ApiResponse<Produto[]>> {
    return this.obterProdutos({ pageSize: 8 }).pipe(
      map(response => ({
        success: response.success,
        data: response.data?.results.filter(p => p.destaque),
        message: response.message,
        errors: response.errors
      }))
    );
  }

  obterProdutosEmPromocao(): Observable<ApiResponse<Produto[]>> {
    return this.obterProdutos({ pageSize: 8 }).pipe(
      map(response => ({
        success: response.success,
        data: response.data?.results.filter(p => p.emPromocao),
        message: response.message,
        errors: response.errors
      }))
    );
  }
}
