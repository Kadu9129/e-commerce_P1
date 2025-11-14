import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoAdmin } from '../../core/services/servico-admin.service';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-admin-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminLayoutComponent],
  template: `
    <app-admin-layout>
      <div class="admin-pedidos">
        <div class="header">
          <h1>Gerenciar Pedidos</h1>
          <button class="btn-refresh" (click)="carregarPedidos()">🔄 Recarregar</button>
        </div>

        <!-- Filtros -->
        <div class="filters">
          <input type="text" [(ngModel)]="filtro.busca" (ngModelChange)="filtrarPedidos()" 
                 placeholder="🔍 Buscar por ID, nome ou email...">
          <select [(ngModel)]="filtro.status" (ngModelChange)="filtrarPedidos()">
            <option value="todos">Todos os Status</option>
            <option value="Pendente">Pendente</option>
            <option value="Confirmado">Confirmado</option>
            <option value="EmProcessamento">Em Processamento</option>
            <option value="EmTransito">Em Trânsito</option>
            <option value="Entregue">Entregue</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>

        <!-- Tabela de Pedidos -->
        <div class="table-container">
          <table *ngIf="pedidosFiltrados.length > 0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Email</th>
                <th>Total</th>
                <th>Status</th>
                <th>Pagamento</th>
                <th>Data</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let pedido of pedidosFiltrados">
                <td>#{{ pedido.id }}</td>
                <td>{{ pedido.usuario?.nome || 'N/A' }}</td>
                <td>{{ pedido.usuario?.email || 'N/A' }}</td>
                <td>{{ pedido.valorTotal | currency:'BRL' }}</td>
                <td>
                  <span [class]="getStatusClass(pedido.status)">
                    {{ getStatusLabel(pedido.status) }}
                  </span>
                </td>
                <td>
                  <span [class]="getFormaPagamentoClass(pedido.formaPagamento)">
                    {{ getFormaPagamentoLabel(pedido.formaPagamento) }}
                  </span>
                </td>
                <td>{{ pedido.criadoEm | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>
                  <select [(ngModel)]="pedido.status" (ngModelChange)="atualizarStatus(pedido.id, pedido.status)">
                    <option value="Pendente">Pendente</option>
                    <option value="Confirmado">Confirmado</option>
                    <option value="EmProcessamento">Em Processamento</option>
                    <option value="EmTransito">Em Trânsito</option>
                    <option value="Entregue">Entregue</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
          <div *ngIf="pedidosFiltrados.length === 0" class="empty-state">
            <p>📭 Nenhum pedido encontrado</p>
          </div>
        </div>

        <!-- Estatísticas -->
        <div class="stats-container">
          <div class="stat-item">
            <strong>{{ pedidos.length }}</strong>
            <p>Total de Pedidos</p>
          </div>
          <div class="stat-item">
            <strong>{{ contarPorStatus('Pendente') }}</strong>
            <p>Pendentes</p>
          </div>
          <div class="stat-item">
            <strong>{{ contarPorStatus('EmTransito') }}</strong>
            <p>Em Trânsito</p>
          </div>
          <div class="stat-item">
            <strong>{{ contarPorStatus('Entregue') }}</strong>
            <p>Entregues</p>
          </div>
          <div class="stat-item">
            <strong>{{ calcularTotalVendas() | currency:'BRL' }}</strong>
            <p>Total em Vendas</p>
          </div>
        </div>
      </div>
    </app-admin-layout>
  `,
  styles: [`
    .admin-pedidos {
      max-width: 1600px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .header h1 {
      font-size: 2rem;
      color: #2c3e50;
      margin: 0;
    }

    .btn-refresh {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-refresh:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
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
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    .filters input:focus,
    .filters select:focus {
      outline: none;
      border-color: #667eea;
    }

    .table-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      margin-bottom: 2rem;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 900px;
    }

    thead {
      background: #f8f9fa;
    }

    th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #555;
      border-bottom: 2px solid #dee2e6;
      white-space: nowrap;
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid #dee2e6;
    }

    td select {
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 0.9rem;
      cursor: pointer;
    }

    .badge-pendente {
      background: #ffc107;
      color: #000;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-confirmado {
      background: #17a2b8;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-emprocessamento {
      background: #007bff;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-emtransito {
      background: #6f42c1;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-entregue {
      background: #28a745;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-cancelado {
      background: #dc3545;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-cartao {
      background: #007bff;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-boleto {
      background: #fd7e14;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-pix {
      background: #00bfa5;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #7f8c8d;
    }

    .empty-state p {
      font-size: 1.2rem;
      margin: 0;
    }

    .stats-container {
      background: white;
      padding: 1.5rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      display: flex;
      justify-content: space-around;
      flex-wrap: wrap;
      gap: 2rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-item strong {
      display: block;
      font-size: 2rem;
      color: #667eea;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .stat-item p {
      margin: 0;
      color: #7f8c8d;
      font-size: 0.95rem;
    }

    @media (max-width: 768px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .stats-container {
        flex-direction: column;
      }

      .header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
    }
  `]
})
export class AdminPedidosComponent implements OnInit {
  pedidos: any[] = [];
  pedidosFiltrados: any[] = [];

  filtro = {
    busca: '',
    status: 'todos'
  };

  constructor(private servicoAdmin: ServicoAdmin) {}

  ngOnInit(): void {
    this.carregarPedidos();
  }

  carregarPedidos(): void {
    console.log('🔄 Carregando pedidos da API...');
    this.servicoAdmin.listarPedidos().subscribe({
      next: (response) => {
        console.log('✅ Resposta da API:', response);
        if (response.success && response.data) {
          this.pedidos = response.data;
          this.filtrarPedidos();
          console.log('✅ Pedidos carregados:', this.pedidos.length);
        }
      },
      error: (erro) => {
        console.error('❌ Erro ao carregar pedidos:', erro);
        this.pedidos = [];
        this.filtrarPedidos();
      }
    });
  }

  filtrarPedidos(): void {
    this.pedidosFiltrados = this.pedidos.filter(p => {
      const matchBusca = !this.filtro.busca || 
        p.id?.toString().includes(this.filtro.busca) ||
        p.usuario?.nome?.toLowerCase().includes(this.filtro.busca.toLowerCase()) ||
        p.usuario?.email?.toLowerCase().includes(this.filtro.busca.toLowerCase());
      
      const matchStatus = this.filtro.status === 'todos' || p.status === this.filtro.status;

      return matchBusca && matchStatus;
    });
  }

  atualizarStatus(id: number, novoStatus: string): void {
    console.log(`Atualizando pedido ${id} para status ${novoStatus}`);
    this.servicoAdmin.atualizarStatusPedido(id, novoStatus).subscribe({
      next: (response) => {
        if (response.success) {
          console.log('✅ Status atualizado com sucesso');
          this.carregarPedidos();
        }
      },
      error: (erro) => {
        console.error('❌ Erro ao atualizar status:', erro);
      }
    });
  }

  getStatusClass(status: string): string {
    const statusLower = status?.toLowerCase();
    const statusMap: { [key: string]: string } = {
      'pendente': 'badge-pendente',
      'confirmado': 'badge-confirmado',
      'confirmed': 'badge-confirmado',
      'emprocessamento': 'badge-emprocessamento',
      'emtransito': 'badge-emtransito',
      'enviado': 'badge-emtransito',
      'entregue': 'badge-entregue',
      'cancelado': 'badge-cancelado'
    };
    return statusMap[statusLower] || 'badge-pendente';
  }

  getStatusLabel(status: string): string {
    const statusLower = status?.toLowerCase();
    const labelMap: { [key: string]: string } = {
      'pendente': 'Pendente',
      'confirmado': 'Confirmado',
      'confirmed': 'Confirmado',
      'emprocessamento': 'Em Processamento',
      'emtransito': 'Em Trânsito',
      'enviado': 'Em Trânsito',
      'entregue': 'Entregue',
      'cancelado': 'Cancelado'
    };
    return labelMap[statusLower] || status;
  }

  getFormaPagamentoClass(forma: string): string {
    const formaMap: { [key: string]: string } = {
      'CartaoCredito': 'badge-cartao',
      'Boleto': 'badge-boleto',
      'Pix': 'badge-pix'
    };
    return formaMap[forma] || 'badge-cartao';
  }

  getFormaPagamentoLabel(forma: string): string {
    const labelMap: { [key: string]: string } = {
      'CartaoCredito': 'Cartão',
      'Boleto': 'Boleto',
      'Pix': 'PIX'
    };
    return labelMap[forma] || forma;
  }

  contarPorStatus(status: string): number {
    return this.pedidos.filter(p => p.status === status).length;
  }

  calcularTotalVendas(): number {
    return this.pedidos
      .filter(p => p.status !== 'Cancelado' && p.status !== 'cancelado')
      .reduce((total, p) => total + (p.valorTotal || 0), 0);
  }
}
