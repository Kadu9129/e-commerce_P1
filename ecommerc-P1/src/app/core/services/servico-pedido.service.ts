import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { RespostaApi } from '../../models/resposta-api.model';

// Interfaces para Pedidos
export interface ItemPedido {
  id: number;
  produtoId: number;
  produtoNome: string;
  produtoImagem?: string;
  quantidade: number;
  precoUnitario: number;
  precoTotal: number;
}

export interface Pedido {
  id: number;
  usuarioId: number;
  dataPedido: string;
  status: 'Pendente' | 'Processando' | 'Enviado' | 'Entregue' | 'Cancelado';
  valorTotal: number;
  enderecoEntrega: string;
  formaPagamento: string;
  itens: ItemPedido[];
}

export interface CriarPedidoDto {
  enderecoEntrega: string;
  formaPagamento: string;
}

@Injectable({
  providedIn: 'root'
})
export class ServicoPedido {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/pedidos`;

  /**
   * Listar todos os pedidos do usuário autenticado
   */
  obterPedidos(): Observable<Pedido[]> {
    return this.http.get<RespostaApi<Pedido[]>>(this.apiUrl).pipe(
      map(response => {
        if (response.sucesso && response.dados) {
          return response.dados;
        }
        return [];
      }),
      catchError(error => {
        console.error('Erro ao obter pedidos:', error);
        throw error;
      })
    );
  }

  /**
   * Obter detalhes de um pedido específico
   */
  obterPedidoPorId(id: number): Observable<Pedido | null> {
    return this.http.get<RespostaApi<Pedido>>(`${this.apiUrl}/${id}`).pipe(
      map(response => {
        if (response.sucesso && response.dados) {
          return response.dados;
        }
        return null;
      }),
      catchError(error => {
        console.error('Erro ao obter pedido:', error);
        throw error;
      })
    );
  }

  /**
   * Criar novo pedido a partir do carrinho
   */
  criarPedido(dto: CriarPedidoDto): Observable<RespostaApi<Pedido>> {
    return this.http.post<RespostaApi<Pedido>>(this.apiUrl, dto).pipe(
      catchError(error => {
        console.error('Erro ao criar pedido:', error);
        throw error;
      })
    );
  }
}
