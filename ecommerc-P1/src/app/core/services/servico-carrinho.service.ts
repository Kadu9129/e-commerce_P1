import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Carrinho, ItemCarrinho } from '../../models/produto.model';
import { ApiResponse, RespostaApi } from '../../models/resposta-api.model';
import { ServicoAutenticacao } from './servico-autenticacao.service';
import { environment } from '../../../environments/environment';

export interface AdicionarAoCarrinhoDto {
  produtoId: number;
  quantidade: number;
}

export interface AtualizarItemCarrinhoDto {
  produtoId: number;
  quantidade: number;
}

@Injectable({
  providedIn: 'root'
})
export class ServicoCarrinho {
  private http = inject(HttpClient);
  private servicoAutenticacao = inject(ServicoAutenticacao);
  private apiUrl = `${environment.apiUrl}/carrinho`;
  
  private carrinhoSubject = new BehaviorSubject<Carrinho | null>(null);
  public carrinho$ = this.carrinhoSubject.asObservable();
  
  private itensCarrinhoSubject = new BehaviorSubject<ItemCarrinho[]>([]);
  public itensCarrinho$ = this.itensCarrinhoSubject.asObservable();

  constructor() {
    this.servicoAutenticacao.usuarioAtual$.subscribe(usuario => {
      if (usuario) {
        this.carregarCarrinho();
      } else {
        this.limparCarrinho();
      }
    });
  }

  private carregarCarrinho(): void {
    this.obterCarrinho().subscribe();
  }

  obterCarrinho(): Observable<ApiResponse<Carrinho>> {
    return this.http.get<RespostaApi<Carrinho>>(this.apiUrl).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.carrinhoSubject.next(response.dados);
          this.itensCarrinhoSubject.next(response.dados.itens);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao carregar carrinho:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao carregar carrinho',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  adicionarAoCarrinho(produtoId: number, quantidade: number = 1): Observable<ApiResponse<Carrinho>> {
    const dto: AdicionarAoCarrinhoDto = {
      produtoId: produtoId,
      quantidade: quantidade
    };

    return this.http.post<RespostaApi<Carrinho>>(`${this.apiUrl}/adicionar`, dto).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.carrinhoSubject.next(response.dados);
          this.itensCarrinhoSubject.next(response.dados.itens);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao adicionar ao carrinho:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao adicionar ao carrinho',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  atualizarItemCarrinho(produtoId: number, quantidade: number): Observable<ApiResponse<Carrinho>> {
    const dto: AtualizarItemCarrinhoDto = {
      produtoId: produtoId,
      quantidade: quantidade
    };

    return this.http.put<RespostaApi<Carrinho>>(`${this.apiUrl}/atualizar`, dto).pipe(
      tap(response => {
        if (response.sucesso && response.dados) {
          this.carrinhoSubject.next(response.dados);
          this.itensCarrinhoSubject.next(response.dados.itens);
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: response.dados,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao atualizar carrinho:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao atualizar carrinho',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  removerDoCarrinho(produtoId: number): Observable<ApiResponse<void>> {
    return this.http.delete<RespostaApi<void>>(`${this.apiUrl}/remover/${produtoId}`).pipe(
      tap(response => {
        if (response.sucesso) {
          this.carregarCarrinho();
        }
      }),
      map(response => ({
        success: response.sucesso,
        data: undefined,
        message: response.mensagem,
        errors: response.erros
      })),
      catchError(error => {
        console.error('Erro ao remover do carrinho:', error);
        throw {
          success: false,
          data: undefined,
          message: error.error?.mensagem || 'Erro ao remover do carrinho',
          errors: error.error?.erros || ['Erro de conexão com o servidor']
        };
      })
    );
  }

  limparCarrinho(): void {
    this.http.delete<RespostaApi<void>>(`${this.apiUrl}/limpar`).subscribe({
      next: () => {
        this.carrinhoSubject.next(null);
        this.itensCarrinhoSubject.next([]);
      },
      error: (error) => {
        console.error('Erro ao limpar carrinho:', error);
      }
    });
  }

  obterQuantidadeItens(): Observable<number> {
    return this.itensCarrinho$.pipe(
      map(itens => itens.reduce((count, item) => count + item.quantidade, 0))
    );
  }

  obterTotalCarrinho(): Observable<number> {
    return this.carrinho$.pipe(
      map(carrinho => carrinho?.valorTotal || 0)
    );
  }
}
