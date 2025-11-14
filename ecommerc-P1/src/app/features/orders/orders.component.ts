import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServicoPedido, Pedido } from '@core/services';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="container">
        <h1>Meus Pedidos</h1>

        <div class="loading" *ngIf="isLoading">
          <p>Carregando pedidos...</p>
        </div>

        <div class="error-message" *ngIf="errorMessage">
          {{ errorMessage }}
        </div>

        <div class="orders-list" *ngIf="!isLoading && pedidos.length > 0">
          <div class="order-card" *ngFor="let pedido of pedidos">
            <div class="order-header">
              <div class="order-info">
                <h3>Pedido #{{ pedido.id }}</h3>
                <p class="order-date">{{ formatDate(pedido.criadoEm) }}</p>
              </div>
              <div class="order-status" [class]="'status-' + pedido.status.toLowerCase()">
                {{ getStatusText(pedido.status) }}
              </div>
            </div>

            <div class="order-items">
              <div class="order-item" *ngFor="let item of pedido.itens">
                <img 
                  [src]="item.imagemProduto || 'assets/images/placeholder.png'" 
                  [alt]="item.nomeProduto"
                  class="item-image"
                >
                <div class="item-details">
                  <h4>{{ item.nomeProduto }}</h4>
                  <p>Quantidade: {{ item.quantidade }}</p>
                  <p class="item-price">R$ {{ item.precoTotal | number:'1.2-2' }}</p>
                </div>
              </div>
            </div>

            <div class="order-footer">
              <div class="order-delivery">
                <strong>Endereço:</strong> {{ pedido.enderecoEntrega }}
              </div>
              <div class="order-payment">
                <strong>Pagamento:</strong> {{ pedido.formaPagamento }}
              </div>
              <div class="order-total">
                <strong>Total:</strong> R$ {{ pedido.valorTotal | number:'1.2-2' }}
              </div>
            </div>
          </div>
        </div>

        <div class="empty-orders" *ngIf="!isLoading && pedidos.length === 0 && !errorMessage">
          <div class="empty-icon">📦</div>
          <h2>Você ainda não fez nenhum pedido</h2>
          <p>Navegue pela nossa loja e faça seu primeiro pedido!</p>
          <a routerLink="/products" class="btn-primary">Ver Produtos</a>
        </div>
      </div>
    </app-customer-layout>
  `,
  styles: [`
    .orders-container {
      padding: 40px 0;
      min-height: calc(100vh - 70px);
      background: #f5f5f5;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    h1 {
      margin-bottom: 30px;
      color: #333;
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .error-message {
      background: #fee;
      color: #c33;
      padding: 15px;
      border-radius: 4px;
      margin-bottom: 20px;
      border-left: 4px solid #c33;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .order-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }

    .order-info h3 {
      margin: 0 0 5px 0;
      color: #333;
      font-size: 1.2rem;
    }

    .order-date {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    .order-status {
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 0.9rem;
      text-transform: uppercase;
    }

    .status-pendente {
      background: #fff3cd;
      color: #856404;
    }

    .status-processando {
      background: #cfe2ff;
      color: #084298;
    }

    .status-enviado {
      background: #d1ecf1;
      color: #0c5460;
    }

    .status-entregue {
      background: #d4edda;
      color: #155724;
    }

    .status-cancelado {
      background: #f8d7da;
      color: #721c24;
    }

    .order-items {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .order-item {
      display: flex;
      gap: 15px;
      padding-bottom: 15px;
      border-bottom: 1px solid #eee;
    }

    .order-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .item-image {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
    }

    .item-details h4 {
      margin: 0 0 8px 0;
      color: #333;
      font-size: 1rem;
    }

    .item-details p {
      margin: 4px 0;
      color: #666;
      font-size: 0.9rem;
    }

    .item-price {
      color: #e74c3c;
      font-weight: bold;
    }

    .order-footer {
      padding: 20px;
      background: #f8f9fa;
      border-top: 1px solid #dee2e6;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 20px;
    }

    .order-footer > div {
      color: #666;
      font-size: 0.9rem;
    }

    .order-footer strong {
      display: block;
      color: #333;
      margin-bottom: 5px;
    }

    .order-total {
      text-align: right;
      font-size: 1.1rem;
      color: #e74c3c;
    }

    .empty-orders {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 8px;
    }

    .empty-icon {
      font-size: 5rem;
      margin-bottom: 20px;
    }

    .empty-orders h2 {
      margin-bottom: 15px;
      color: #333;
    }

    .empty-orders p {
      color: #666;
      margin-bottom: 30px;
    }

    .btn-primary {
      display: inline-block;
      padding: 12px 30px;
      background: #3498db;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      transition: background 0.3s;
    }

    .btn-primary:hover {
      background: #2980b9;
    }

    @media (max-width: 768px) {
      .order-footer {
        grid-template-columns: 1fr;
        gap: 15px;
      }

      .order-total {
        text-align: left;
      }

      .order-header {
        flex-direction: column;
        gap: 15px;
        align-items: flex-start;
      }
    }
  `]
})
export class OrdersComponent implements OnInit {
  private servicoPedido = inject(ServicoPedido);

  pedidos: Pedido[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';

  ngOnInit() {
    this.carregarPedidos();
  }

  carregarPedidos() {
    this.isLoading = true;
    this.errorMessage = '';

    this.servicoPedido.obterPedidos().subscribe({
      next: (pedidos) => {
        this.pedidos = pedidos;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar pedidos:', error);
        this.errorMessage = 'Erro ao carregar seus pedidos. Tente novamente mais tarde.';
        this.isLoading = false;
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'Pendente',
      'confirmed': 'Confirmado',
      'processing': 'Processando',
      'shipped': 'Enviado',
      'delivered': 'Entregue',
      'cancelled': 'Cancelado'
    };
    return statusMap[status.toLowerCase()] || status;
  }
}
