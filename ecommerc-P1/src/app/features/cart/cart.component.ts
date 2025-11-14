import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServicoCarrinho } from '@core/services';
import { ItemCarrinho } from '@models/produto.model';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="container">
        <h1>Meu Carrinho</h1>
        
        <div class="cart-content" *ngIf="cartItems.length > 0; else emptyCart">
          <div class="cart-items">
            <div class="cart-item" *ngFor="let item of cartItems">
              <div class="item-image">
                <img [src]="item.imagemProduto" [alt]="item.nomeProduto">
              </div>
              
              <div class="item-details">
                <h3>{{ item.nomeProduto }}</h3>
                <p class="item-price">R$ {{ item.preco | number:'1.2-2' }}</p>
              </div>
              
              <div class="item-quantity">
                <button (click)="updateQuantity(item, item.quantidade - 1)" [disabled]="item.quantidade <= 1">-</button>
                <span>{{ item.quantidade }}</span>
                <button (click)="updateQuantity(item, item.quantidade + 1)">+</button>
              </div>
              
              <div class="item-total">
                <p>R$ {{ item.precoTotal | number:'1.2-2' }}</p>
              </div>
              
              <div class="item-actions">
                <button class="remove-btn" (click)="removeItem(item)">🗑️</button>
              </div>
            </div>
          </div>
          
          <div class="cart-summary">
            <h3>Resumo do Pedido</h3>
            <div class="summary-line">
              <span>Subtotal:</span>
              <span>R$ {{ getCartTotal() | number:'1.2-2' }}</span>
            </div>
            <div class="summary-line">
              <span>Frete:</span>
              <span>Grátis</span>
            </div>
            <div class="summary-line total">
              <span>Total:</span>
              <span>R$ {{ getCartTotal() | number:'1.2-2' }}</span>
            </div>
            
            <button class="checkout-btn" routerLink="/checkout">
              Finalizar Compra
            </button>
          </div>
        </div>
        
        <ng-template #emptyCart>
          <div class="empty-cart">
            <div class="empty-icon">🛒</div>
            <h2>Seu carrinho está vazio</h2>
            <p>Adicione produtos ao seu carrinho para continuar comprando</p>
            <a routerLink="/products" class="continue-shopping">Continuar Comprando</a>
          </div>
        </ng-template>
      </div>
    </app-customer-layout>
  `,
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  private servicoCarrinho = inject(ServicoCarrinho);

  cartItems: ItemCarrinho[] = [];

  ngOnInit() {
    this.servicoCarrinho.itensCarrinho$.subscribe((items: ItemCarrinho[]) => {
      this.cartItems = items;
    });
  }

  updateQuantity(item: ItemCarrinho, newQuantity: number) {
    if (newQuantity > 0) {
      this.servicoCarrinho.atualizarItemCarrinho(item.produtoId, newQuantity).subscribe();
    }
  }

  removeItem(item: ItemCarrinho) {
    this.servicoCarrinho.removerDoCarrinho(item.produtoId).subscribe();
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + item.precoTotal, 0);
  }
}