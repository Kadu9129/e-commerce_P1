import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ServicoCarrinho, ServicoPedido } from '@core/services';
import { ItemCarrinho } from '@models/produto.model';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="container">
        <h1>Finalizar Compra</h1>

        <div class="checkout-content" *ngIf="cartItems.length > 0; else emptyCart">
          <!-- Resumo do Pedido -->
          <div class="order-summary">
            <h2>Resumo do Pedido</h2>
            
            <div class="cart-items">
              <div class="cart-item" *ngFor="let item of cartItems">
                <img [src]="item.imagemProduto" [alt]="item.nomeProduto">
                <div class="item-info">
                  <h3>{{ item.nomeProduto }}</h3>
                  <p>Quantidade: {{ item.quantidade }}</p>
                  <p class="price">R$ {{ item.precoTotal | number:'1.2-2' }}</p>
                </div>
              </div>
            </div>

            <div class="totals">
              <div class="total-line">
                <span>Subtotal:</span>
                <span>R$ {{ getCartTotal() | number:'1.2-2' }}</span>
              </div>
              <div class="total-line">
                <span>Frete:</span>
                <span>Grátis</span>
              </div>
              <div class="total-line total">
                <span>Total:</span>
                <span>R$ {{ getCartTotal() | number:'1.2-2' }}</span>
              </div>
            </div>
          </div>

          <!-- Formulário de Checkout -->
          <div class="checkout-form">
            <h2>Dados de Entrega</h2>

            <form (ngSubmit)="finalizarCompra()">
              <div class="form-group">
                <label for="endereco">Endereço de Entrega *</label>
                <textarea
                  id="endereco"
                  [(ngModel)]="endereco"
                  name="endereco"
                  rows="3"
                  placeholder="Rua, número, complemento, bairro, cidade - estado, CEP"
                  required
                ></textarea>
              </div>

              <div class="form-group">
                <label>Forma de Pagamento *</label>
                <div class="payment-options">
                  <label class="payment-option">
                    <input
                      type="radio"
                      name="pagamento"
                      value="Cartão de Crédito"
                      [(ngModel)]="formaPagamento"
                      required
                    >
                    <span>💳 Cartão de Crédito</span>
                  </label>
                  <label class="payment-option">
                    <input
                      type="radio"
                      name="pagamento"
                      value="Cartão de Débito"
                      [(ngModel)]="formaPagamento"
                    >
                    <span>💳 Cartão de Débito</span>
                  </label>
                  <label class="payment-option">
                    <input
                      type="radio"
                      name="pagamento"
                      value="PIX"
                      [(ngModel)]="formaPagamento"
                    >
                    <span>📱 PIX</span>
                  </label>
                  <label class="payment-option">
                    <input
                      type="radio"
                      name="pagamento"
                      value="Boleto"
                      [(ngModel)]="formaPagamento"
                    >
                    <span>📄 Boleto</span>
                  </label>
                </div>
              </div>

              <div class="error-message" *ngIf="errorMessage">
                {{ errorMessage }}
              </div>

              <div class="success-message" *ngIf="successMessage">
                {{ successMessage }}
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" routerLink="/cart">
                  Voltar ao Carrinho
                </button>
                <button type="submit" class="btn-primary" [disabled]="isProcessing">
                  {{ isProcessing ? 'Processando...' : 'Finalizar Pedido' }}
                </button>
              </div>
            </form>
          </div>
        </div>

        <ng-template #emptyCart>
          <div class="empty-cart">
            <div class="empty-icon">🛒</div>
            <h2>Seu carrinho está vazio</h2>
            <p>Adicione produtos ao carrinho para finalizar a compra</p>
            <a routerLink="/products" class="continue-shopping">Ver Produtos</a>
          </div>
        </ng-template>
      </div>
    </app-customer-layout>
  `,
  styles: [`
    .checkout-container {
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

    .checkout-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .order-summary,
    .checkout-form {
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    h2 {
      margin-bottom: 20px;
      color: #333;
      font-size: 1.5rem;
    }

    .cart-items {
      margin-bottom: 20px;
    }

    .cart-item {
      display: flex;
      gap: 15px;
      padding: 15px 0;
      border-bottom: 1px solid #eee;
    }

    .cart-item:last-child {
      border-bottom: none;
    }

    .cart-item img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
    }

    .item-info h3 {
      font-size: 1rem;
      margin-bottom: 5px;
      color: #333;
    }

    .item-info p {
      margin: 5px 0;
      color: #666;
      font-size: 0.9rem;
    }

    .item-info .price {
      color: #e74c3c;
      font-weight: bold;
      font-size: 1rem;
    }

    .totals {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 2px solid #eee;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 1rem;
    }

    .total-line.total {
      font-size: 1.3rem;
      font-weight: bold;
      color: #e74c3c;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 2px solid #eee;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
    }

    textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-family: inherit;
      font-size: 1rem;
      resize: vertical;
    }

    textarea:focus {
      outline: none;
      border-color: #3498db;
    }

    .payment-options {
      display: grid;
      gap: 10px;
    }

    .payment-option {
      display: flex;
      align-items: center;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .payment-option:hover {
      border-color: #3498db;
      background: #f8f9fa;
    }

    .payment-option input[type="radio"] {
      margin-right: 10px;
    }

    .payment-option input[type="radio"]:checked + span {
      color: #3498db;
      font-weight: bold;
    }

    .payment-option:has(input:checked) {
      border-color: #3498db;
      background: #e3f2fd;
    }

    .error-message {
      background: #fee;
      color: #c33;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 15px;
      border-left: 4px solid #c33;
    }

    .success-message {
      background: #efe;
      color: #3c3;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 15px;
      border-left: 4px solid #3c3;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      margin-top: 30px;
    }

    .btn-primary,
    .btn-secondary {
      flex: 1;
      padding: 15px 30px;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-primary {
      background: #3498db;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #2980b9;
    }

    .btn-primary:disabled {
      background: #95a5a6;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #ecf0f1;
      color: #333;
    }

    .btn-secondary:hover {
      background: #bdc3c7;
    }

    .empty-cart {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 8px;
    }

    .empty-icon {
      font-size: 5rem;
      margin-bottom: 20px;
    }

    .empty-cart h2 {
      margin-bottom: 15px;
      color: #333;
    }

    .empty-cart p {
      color: #666;
      margin-bottom: 30px;
    }

    .continue-shopping {
      display: inline-block;
      padding: 12px 30px;
      background: #3498db;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      transition: background 0.3s;
    }

    .continue-shopping:hover {
      background: #2980b9;
    }

    @media (max-width: 768px) {
      .checkout-content {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  private servicoCarrinho = inject(ServicoCarrinho);
  private servicoPedido = inject(ServicoPedido);
  private router = inject(Router);

  cartItems: ItemCarrinho[] = [];
  endereco: string = '';
  formaPagamento: string = 'Cartão de Crédito';
  isProcessing: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  ngOnInit() {
    this.servicoCarrinho.itensCarrinho$.subscribe((items: ItemCarrinho[]) => {
      this.cartItems = items;
    });
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + item.precoTotal, 0);
  }

  finalizarCompra() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.endereco.trim()) {
      this.errorMessage = 'Por favor, informe o endereço de entrega.';
      return;
    }

    if (!this.formaPagamento) {
      this.errorMessage = 'Por favor, selecione uma forma de pagamento.';
      return;
    }

    if (this.cartItems.length === 0) {
      this.errorMessage = 'Seu carrinho está vazio.';
      return;
    }

    this.isProcessing = true;

    const pedidoDto = {
      enderecoEntrega: this.endereco,
      formaPagamento: this.formaPagamento
    };

    this.servicoPedido.criarPedido(pedidoDto).subscribe({
      next: (response) => {
        if (response.sucesso) {
          this.successMessage = 'Pedido realizado com sucesso! Redirecionando...';
          this.servicoCarrinho.limparCarrinho();
          
          setTimeout(() => {
            this.router.navigate(['/orders']);
          }, 2000);
        } else {
          this.errorMessage = response.mensagem || 'Erro ao criar pedido.';
          this.isProcessing = false;
        }
      },
      error: (error) => {
        console.error('Erro ao criar pedido:', error);
        this.errorMessage = error.error?.mensagem || 'Erro ao processar pedido. Tente novamente.';
        this.isProcessing = false;
      }
    });
  }
}
