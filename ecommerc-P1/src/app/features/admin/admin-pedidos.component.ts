import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoAdmin } from '../../core/services/servico-admin.service';

interface Pedido {
  id: number;
  usuarioId: number;
  nomeUsuario: string;
  emailUsuario: string;
  itens: ItemPedido[];
  valorTotal: number;
  status: string;
  enderecoEntrega: string;
  dataPedido: string;
}

interface ItemPedido {
  produtoNome: string;
  quantidade: number;
  preco: number;
  subtotal: number;
}

@Component({
  selector: 'app-admin-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-pedidos">
      <div class="header">
        <h1>Gerenciar Pedidos</h1>
      </div>

      <!-- Filtros -->
      <div class="filters">
        <input type="text" [(ngModel)]="filtro.busca" (ngModelChange)="filtrarPedidos()" 
               placeholder="🔍 Buscar pedidos...">
        <select [(ngModel)]="filtro.status" (ngModelChange)="filtrarPedidos()">
          <option value="todos">Todos os Status</option>
          <option value="pendente">Pendente</option>
          <option value="confirmado">Confirmado</option>
          <option value="enviado">Enviado</option>
          <option value="entregue">Entregue</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </div>

      <!-- Lista de Pedidos -->
      <div class="pedidos-list">
        <div class="pedido-card" *ngFor="let pedido of pedidosFiltrados">
          <div class="pedido-header">
            <div class="pedido-info">
              <h3>Pedido #{{ pedido.id }}</h3>
              <p class="pedido-data">{{ pedido.dataPedido | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
            <div class="pedido-status">
              <select [(ngModel)]="pedido.status" (change)="atualizarStatus(pedido)" 
                      [class]="'status-select status-' + pedido.status">
                <option value="pendente">⏳ Pendente</option>
                <option value="confirmado">✅ Confirmado</option>
                <option value="enviado">🚚 Enviado</option>
                <option value="entregue">📦 Entregue</option>
                <option value="cancelado">❌ Cancelado</option>
              </select>
            </div>
          </div>

          <div class="pedido-body">
            <div class="cliente-info">
              <h4>Cliente</h4>
              <p><strong>{{ pedido.nomeUsuario }}</strong></p>
              <p>{{ pedido.emailUsuario }}</p>
              <p class="endereco">📍 {{ pedido.enderecoEntrega }}</p>
            </div>

            <div class="itens-info">
              <h4>Itens do Pedido</h4>
              <table class="itens-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Qtd</th>
                    <th>Preço Unit.</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of pedido.itens">
                    <td>{{ item.produtoNome }}</td>
                    <td>{{ item.quantidade }}</td>
                    <td>{{ item.preco | currency:'BRL' }}</td>
                    <td>{{ item.subtotal | currency:'BRL' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="pedido-footer">
            <div class="pedido-total">
              <strong>Total:</strong> {{ pedido.valorTotal | currency:'BRL' }}
            </div>
          </div>
        </div>

        <div *ngIf="pedidosFiltrados.length === 0" class="empty-state">
          <p>📭 Nenhum pedido encontrado</p>
        </div>
      </div>

      <!-- Estatísticas -->
      <div class="stats-footer">
        <div class="stat-item">
          <strong>Total de Pedidos:</strong> {{ pedidos.length }}
        </div>
        <div class="stat-item">
          <strong>Pendentes:</strong> {{ contarPorStatus('pendente') }}
        </div>
        <div class="stat-item">
          <strong>Confirmados:</strong> {{ contarPorStatus('confirmado') }}
        </div>
        <div class="stat-item">
          <strong>Entregues:</strong> {{ contarPorStatus('entregue') }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-pedidos {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 2rem;
    }

    .header h1 {
      font-size: 2rem;
      color: #333;
    }

    .filters {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .filters input,
    .filters select {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1rem;
    }

    .pedidos-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .pedido-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .pedido-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      background: #f8f9fa;
      border-bottom: 2px solid #dee2e6;
    }

    .pedido-info h3 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      color: #333;
    }

    .pedido-data {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    .status-select {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      font-size: 0.95rem;
    }

    .status-pendente {
      background: #ffc107;
      color: #333;
    }

    .status-confirmado {
      background: #28a745;
      color: white;
    }

    .status-enviado {
      background: #17a2b8;
      color: white;
    }

    .status-entregue {
      background: #007bff;
      color: white;
    }

    .status-cancelado {
      background: #dc3545;
      color: white;
    }

    .pedido-body {
      padding: 1.5rem;
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 2rem;
    }

    .cliente-info h4,
    .itens-info h4 {
      margin: 0 0 1rem 0;
      color: #555;
      font-size: 1.1rem;
    }

    .cliente-info p {
      margin: 0.5rem 0;
    }

    .endereco {
      color: #666;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #dee2e6;
    }

    .itens-table {
      width: 100%;
      border-collapse: collapse;
    }

    .itens-table th {
      text-align: left;
      padding: 0.5rem;
      border-bottom: 2px solid #dee2e6;
      color: #555;
      font-weight: 600;
    }

    .itens-table td {
      padding: 0.75rem 0.5rem;
      border-bottom: 1px solid #dee2e6;
    }

    .pedido-footer {
      padding: 1.5rem;
      background: #f8f9fa;
      border-top: 2px solid #dee2e6;
      display: flex;
      justify-content: flex-end;
    }

    .pedido-total {
      font-size: 1.5rem;
      color: #007bff;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #999;
      font-size: 1.2rem;
    }

    .stats-footer {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      gap: 2rem;
      justify-content: center;
    }

    .stat-item {
      font-size: 1.1rem;
    }

    .stat-item strong {
      color: #007bff;
    }

    @media (max-width: 768px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .pedido-body {
        grid-template-columns: 1fr;
      }

      .stats-footer {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class AdminPedidosComponent implements OnInit {
  pedidos: Pedido[] = [];
  pedidosFiltrados: Pedido[] = [];

  filtro = {
    busca: '',
    status: 'todos'
  };

  constructor(private servicoAdmin: ServicoAdmin) {}

  ngOnInit(): void {
    this.carregarPedidos();
  }

  carregarPedidos(): void {
    this.servicoAdmin.listarPedidos().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pedidos = response.data.map((p: any) => ({
            id: p.id,
            usuarioId: p.usuarioId,
            nomeUsuario: p.usuario?.nome || 'Desconhecido',
            emailUsuario: p.usuario?.email || '',
            itens: p.itens?.map((item: any) => ({
              produtoNome: item.produto?.nome || 'Produto',
              quantidade: item.quantidade,
              preco: item.preco,
              subtotal: item.preco * item.quantidade
            })) || [],
            valorTotal: p.valorTotal,
            status: p.status,
            enderecoEntrega: p.enderecoEntrega,
            dataPedido: p.criadoEm
          }));
          this.filtrarPedidos();
        }
      },
      error: (error) => {
        console.error('Erro ao carregar pedidos:', error);
        // Manter dados de exemplo se API falhar
        this.pedidos = this.obterPedidosExemplo();
        this.filtrarPedidos();
      }
    });
  }

  private obterPedidosExemplo(): Pedido[] {
    return [
      {
        id: 1,
        usuarioId: 1,
        nomeUsuario: 'João Silva',
        emailUsuario: 'joao@email.com',
        itens: [
          { produtoNome: 'Notebook Dell', quantidade: 1, preco: 3500.00, subtotal: 3500.00 },
          { produtoNome: 'Mouse Logitech', quantidade: 2, preco: 89.90, subtotal: 179.80 }
        ],
        valorTotal: 3679.80,
        status: 'pendente',
        enderecoEntrega: 'Rua das Flores, 123 - São Paulo, SP',
        dataPedido: new Date(2024, 10, 10, 14, 30).toISOString()
      },
      {
        id: 2,
        usuarioId: 2,
        nomeUsuario: 'Maria Santos',
        emailUsuario: 'maria@email.com',
        itens: [
          { produtoNome: 'Smartphone Samsung', quantidade: 1, preco: 2500.00, subtotal: 2500.00 }
        ],
        valorTotal: 2500.00,
        status: 'confirmado',
        enderecoEntrega: 'Av. Paulista, 1000 - São Paulo, SP',
        dataPedido: new Date(2024, 10, 9, 10, 15).toISOString()
      }
    ];
  }

  filtrarPedidos(): void {
    this.pedidosFiltrados = this.pedidos.filter(p => {
      const matchBusca = !this.filtro.busca || 
        p.nomeUsuario.toLowerCase().includes(this.filtro.busca.toLowerCase()) ||
        p.emailUsuario.toLowerCase().includes(this.filtro.busca.toLowerCase()) ||
        p.id.toString().includes(this.filtro.busca);
      
      const matchStatus = this.filtro.status === 'todos' || p.status === this.filtro.status;

      return matchBusca && matchStatus;
    });
  }

  atualizarStatus(pedido: Pedido): void {
    this.servicoAdmin.atualizarStatusPedido(pedido.id, pedido.status).subscribe({
      next: (response) => {
        if (response.success) {
          console.log('Status atualizado com sucesso');
        }
      },
      error: (error) => {
        console.error('Erro ao atualizar status:', error);
        alert('Erro ao atualizar status do pedido.');
      }
    });
  }

  contarPorStatus(status: string): number {
    return this.pedidos.filter(p => p.status === status).length;
  }
}
