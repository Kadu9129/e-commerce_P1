import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="categories-container">
      <div class="container">
        <h1>Categorias</h1>
        <p>Em desenvolvimento...</p>
      </div>
    </div>
    </app-customer-layout>
  `,
  styles: [`
    .categories-container {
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
export class CategoriesComponent {
}