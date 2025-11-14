import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServicoProduto } from '@core/services';
import { Produto, Categoria } from '@models/produto.model';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <!-- Banner Principal -->
      <section class="hero-banner">
        <div class="hero-content">
          <h1>Bem-vindo ao E-Shop</h1>
          <p>Encontre os melhores produtos com os melhores preços</p>
          <a routerLink="/products" class="cta-button">Ver Produtos</a>
        </div>
      </section>

      <!-- Categorias -->
      <section class="categories-section">
        <div class="container">
          <h2>Categorias</h2>
          <div class="categories-grid" *ngIf="categories.length > 0">
            <div 
              class="category-card" 
              *ngFor="let category of categories"
              [routerLink]="['/products']"
              [queryParams]="{ category: category.id }"
            >
              <div class="category-image">
                <img [src]="category.imagem || '/assets/images/default-category.jpg'" [alt]="category.nome">
              </div>
              <h3>{{ category.nome }}</h3>
              <p>{{ category.descricao }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Produtos em Destaque -->
      <section class="featured-products">
        <div class="container">
          <h2>Produtos em Destaque</h2>
          <div class="products-grid" *ngIf="featuredProducts.length > 0">
            <div class="product-card" *ngFor="let product of featuredProducts">
              <div class="product-image">
                <img [src]="product.imagemPrincipal" [alt]="product.nome">
                <div class="product-overlay">
                  <a [routerLink]="['/products', product.id]" class="view-product">Ver Produto</a>
                </div>
              </div>
              <div class="product-info">
                <h3>{{ product.nome }}</h3>
                <p class="product-price">R$ {{ product.preco | number:'1.2-2' }}</p>
              </div>
            </div>
          </div>
          
          <div class="view-all">
            <a routerLink="/products" class="view-all-btn">Ver Todos os Produtos</a>
          </div>
        </div>
      </section>

      <!-- Sobre -->
      <section class="about-section">
        <div class="container">
          <div class="about-content">
            <h2>Por que escolher o E-Shop?</h2>
            <div class="features-grid">
              <div class="feature">
                <div class="feature-icon">🚚</div>
                <h3>Entrega Rápida</h3>
                <p>Entregamos seus produtos com rapidez e segurança</p>
              </div>
              <div class="feature">
                <div class="feature-icon">💳</div>
                <h3>Pagamento Seguro</h3>
                <p>Seus dados estão protegidos em todas as transações</p>
              </div>
              <div class="feature">
                <div class="feature-icon">🎯</div>
                <h3>Qualidade Garantida</h3>
                <p>Produtos selecionados com os mais altos padrões de qualidade</p>
              </div>
              <div class="feature">
                <div class="feature-icon">📞</div>
                <h3>Suporte 24/7</h3>
                <p>Estamos sempre disponíveis para ajudar você</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </app-customer-layout>
  `,
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  private servicoProduto = inject(ServicoProduto);

  categories: Categoria[] = [];
  featuredProducts: Produto[] = [];

  ngOnInit() {
    this.loadCategories();
    this.loadFeaturedProducts();
  }

  loadCategories() {
    this.servicoProduto.obterCategorias().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = (response.data || []).slice(0, 6); // Mostrar apenas 6 categorias
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar categorias:', error);
      }
    });
  }

  loadFeaturedProducts() {
    this.servicoProduto.obterProdutosEmDestaque().subscribe({
      next: (response) => {
        if (response.success) {
          this.featuredProducts = (response.data || []).slice(0, 8); // Mostrar apenas 8 produtos
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar produtos em destaque:', error);
        // Fallback: carregar produtos normais
        this.loadRegularProducts();
      }
    });
  }

  loadRegularProducts() {
    this.servicoProduto.obterProdutos({ pageSize: 8 }).subscribe({
      next: (response) => {
        if (response.success) {
          this.featuredProducts = response.data?.results || [];
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar produtos:', error);
      }
    });
  }
}