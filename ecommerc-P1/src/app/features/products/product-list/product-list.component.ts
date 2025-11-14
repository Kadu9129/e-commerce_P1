import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServicoProduto, ServicoCarrinho } from '@core/services';
import { Produto, Categoria } from '@models/produto.model';
import { CustomerLayoutComponent } from '../../../shared/components/customer-layout.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="container">
        <!-- Filtros -->
        <div class="filters">
          <div class="filter-section">
            <h3>Filtros</h3>
            
            <div class="filter-group">
              <label>Categoria:</label>
              <select [(ngModel)]="selectedCategory" (change)="onFilterChange()">
                <option value="">Todas as categorias</option>
                <option *ngFor="let category of categories" [value]="category.id">
                  {{ category.nome }}
                </option>
              </select>
            </div>

            <div class="filter-group">
              <label>Preço mínimo:</label>
              <input 
                type="number" 
                [(ngModel)]="minPrice" 
                (change)="onFilterChange()"
                placeholder="R$ 0,00"
              >
            </div>

            <div class="filter-group">
              <label>Preço máximo:</label>
              <input 
                type="number" 
                [(ngModel)]="maxPrice" 
                (change)="onFilterChange()"
                placeholder="R$ 1000,00"
              >
            </div>

            <button class="clear-filters" (click)="clearFilters()">
              Limpar Filtros
            </button>
          </div>
        </div>

        <!-- Lista de Produtos -->
        <div class="products-section">
          <div class="products-header">
            <h2>Produtos</h2>
            <div class="sort-options">
              <label>Ordenar por:</label>
              <select [(ngModel)]="sortBy" (change)="onSortChange()">
                <option value="name">Nome</option>
                <option value="price_asc">Menor Preço</option>
                <option value="price_desc">Maior Preço</option>
                <option value="newest">Mais Recentes</option>
              </select>
            </div>
          </div>

          <div class="loading" *ngIf="isLoading">
            <p>Carregando produtos...</p>
          </div>

          <div class="products-grid" *ngIf="!isLoading">
            <div class="product-card" *ngFor="let product of products">
              <div class="product-image">
                <img [src]="product.imagemPrincipal" [alt]="product.nome" />
                <div class="product-overlay">
                  <button 
                    class="quick-view-btn"
                    [routerLink]="['/products', product.id]"
                  >
                    Ver Detalhes
                  </button>
                </div>
              </div>
              
              <div class="product-info">
                <h3 class="product-name">{{ product.nome }}</h3>
                <p class="product-description">{{ product.descricao | slice:0:100 }}...</p>
                <div class="product-price">
                  R$ {{ product.preco | number:'1.2-2' }}
                </div>
                
                <div class="product-actions">
                  <button 
                    class="add-to-cart-btn"
                    (click)="addToCart(product)"
                    [disabled]="product.estoque === 0"
                  >
                    {{ product.estoque === 0 ? 'Esgotado' : 'Adicionar ao Carrinho' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="no-products" *ngIf="!isLoading && products.length === 0">
            <p>Nenhum produto encontrado.</p>
          </div>

          <!-- Paginação -->
          <div class="pagination" *ngIf="totalPages > 1">
            <button 
              (click)="goToPage(currentPage - 1)"
              [disabled]="currentPage === 1"
              class="page-btn"
            >
              Anterior
            </button>
            
            <span class="page-info">
              Página {{ currentPage }} de {{ totalPages }}
            </span>
            
            <button 
              (click)="goToPage(currentPage + 1)"
              [disabled]="currentPage === totalPages"
              class="page-btn"
            >
              Próxima
            </button>
          </div>
        </div>
      </div>
    </app-customer-layout>
  `,
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  private servicoProduto = inject(ServicoProduto);
  private servicoCarrinho = inject(ServicoCarrinho);
  private route = inject(ActivatedRoute);

  products: Produto[] = [];
  categories: Categoria[] = [];
  isLoading = false;
  
  // Filtros
  selectedCategory = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  searchQuery = '';
  sortBy = 'name';
  
  // Paginação
  currentPage = 1;
  totalPages = 1;
  pageSize = 12;

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
    
    // Observar parâmetros da URL para busca
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
        this.loadProducts();
      }
    });
  }

  loadCategories() {
    this.servicoProduto.obterCategorias().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories = response.data || [];
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar categorias:', error);
      }
    });
  }

  loadProducts() {
    this.isLoading = true;
    
    const filters = {
      category: this.selectedCategory ? Number(this.selectedCategory) : undefined,
      search: this.searchQuery || undefined,
      minPrice: this.minPrice || undefined,
      maxPrice: this.maxPrice || undefined,
      page: this.currentPage,
      pageSize: this.pageSize
    };

    this.servicoProduto.obterProdutos(filters).subscribe({
      next: (response) => {
        if (response.success) {
          this.products = response.data?.results || [];
          this.totalPages = Math.ceil((response.data?.count || 0) / this.pageSize) || 1;
        }
        this.isLoading = false;
      },
      error: (error: unknown) => {
        console.error('Erro ao carregar produtos:', error);
        this.isLoading = false;
      }
    });
  }

  onFilterChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange() {
    // Implementar ordenação conforme necessário
    this.loadProducts();
  }

  clearFilters() {
    this.selectedCategory = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadProducts();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadProducts();
    }
  }

  addToCart(product: Produto) {
    this.servicoCarrinho.adicionarAoCarrinho(product.id, 1).subscribe({
      next: (response) => {
        if (response.success) {
          // Feedback visual de sucesso
          console.log('Produto adicionado ao carrinho!');
        }
      },
      error: (error: unknown) => {
        console.error('Erro ao adicionar ao carrinho:', error);
      }
    });
  }
}