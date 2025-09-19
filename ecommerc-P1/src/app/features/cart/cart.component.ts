import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { CartItem } from '@models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-container">
      <div class="container">
        <h1>Meu Carrinho</h1>
        
        <div class="cart-content" *ngIf="cartItems.length > 0; else emptyCart">
          <div class="cart-items">
            <div class="cart-item" *ngFor="let item of cartItems">
              <div class="item-image">
                <img [src]="item.product.mainImage" [alt]="item.product.name">
              </div>
              
              <div class="item-details">
                <h3>{{ item.product.name }}</h3>
                <p class="item-price">R$ {{ item.product.price | number:'1.2-2' }}</p>
              </div>
              
              <div class="item-quantity">
                <button (click)="updateQuantity(item, item.quantity - 1)" [disabled]="item.quantity <= 1">-</button>
                <span>{{ item.quantity }}</span>
                <button (click)="updateQuantity(item, item.quantity + 1)">+</button>
              </div>
              
              <div class="item-total">
                <p>R$ {{ item.totalPrice | number:'1.2-2' }}</p>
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
    </div>
  `,
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);

  cartItems: CartItem[] = [];

  ngOnInit() {
    this.cartService.cartItems$.subscribe((items: CartItem[]) => {
      this.cartItems = items;
    });
  }

  updateQuantity(item: CartItem, newQuantity: number) {
    if (newQuantity > 0) {
      this.cartService.updateQuantity(item.product.id, newQuantity).subscribe();
    }
  }

  removeItem(item: CartItem) {
    this.cartService.removeFromCart(item.product.id).subscribe();
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + item.totalPrice, 0);
  }
}