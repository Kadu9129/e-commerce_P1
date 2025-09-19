import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="product-detail-container">
      <div class="container">
        <h1>Detalhes do Produto</h1>
        <p>Em desenvolvimento...</p>
      </div>
    </div>
  `,
  styles: [`
    .product-detail-container {
      padding: 40px 0;
      min-height: calc(100vh - 70px);
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
  `]
})
export class ProductDetailComponent {
}