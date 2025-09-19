import { Injectable, inject } from '@angular/core';
import { Observable, BehaviorSubject, map, delay, of } from 'rxjs';
import { Product, Category } from '../../models/product.model';
import { ApiResponse, PaginatedResponse } from '../../models/api.model';
import { LocalDataService } from './local-data.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private localDataService = inject(LocalDataService);
  
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();
  
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor() {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // Carregar produtos e categorias iniciais
    this.localDataService.getProducts().subscribe(products => {
      this.productsSubject.next(products);
    });
    
    this.localDataService.getCategories().subscribe(categories => {
      this.categoriesSubject.next(categories);
    });
  }

  // Obter todos os produtos com filtros opcionais
  getProducts(filters?: {
    category?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    pageSize?: number;
  }): Observable<ApiResponse<PaginatedResponse<Product>>> {
    
    return this.localDataService.getProducts(filters).pipe(
      delay(300), // Simular delay de rede
      map(products => {
        // Implementar paginação
        const page = filters?.page || 1;
        const pageSize = filters?.pageSize || 12;
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        
        const paginatedProducts = products.slice(startIndex, endIndex);
        
        const response: ApiResponse<PaginatedResponse<Product>> = {
          success: true,
          data: {
            results: paginatedProducts,
            count: products.length,
            next: endIndex < products.length ? `page=${page + 1}` : undefined,
            previous: page > 1 ? `page=${page - 1}` : undefined
          },
          message: 'Produtos carregados com sucesso'
        };

        // Atualizar subject para os componentes que escutam
        this.productsSubject.next(products);
        
        return response;
      })
    );
  }

  // Obter produto por ID
  getProductById(id: number): Observable<ApiResponse<Product>> {
    return this.localDataService.getProductById(id).pipe(
      delay(200),
      map(product => {
        const response: ApiResponse<Product> = {
          success: !!product,
          data: product || undefined,
          message: product ? 'Produto encontrado' : 'Produto não encontrado'
        };
        return response;
      })
    );
  }

  // Obter produto por slug
  getProductBySlug(slug: string): Observable<ApiResponse<Product>> {
    return this.localDataService.getProductBySlug(slug).pipe(
      delay(200),
      map(product => {
        const response: ApiResponse<Product> = {
          success: !!product,
          data: product || undefined,
          message: product ? 'Produto encontrado' : 'Produto não encontrado'
        };
        return response;
      })
    );
  }

  // Obter todas as categorias
  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.localDataService.getCategories().pipe(
      delay(200),
      map(categories => {
        // Atualizar subject
        this.categoriesSubject.next(categories);
        
        const response: ApiResponse<Category[]> = {
          success: true,
          data: categories,
          message: 'Categorias carregadas com sucesso'
        };
        return response;
      })
    );
  }

  // Obter categoria por ID
  getCategoryById(id: number): Observable<ApiResponse<Category>> {
    return this.localDataService.getCategoryById(id).pipe(
      delay(200),
      map(category => {
        const response: ApiResponse<Category> = {
          success: !!category,
          data: category || undefined,
          message: category ? 'Categoria encontrada' : 'Categoria não encontrada'
        };
        return response;
      })
    );
  }

  // Buscar produtos por texto
  searchProducts(query: string): Observable<ApiResponse<Product[]>> {
    const filters = { search: query };
    
    return this.localDataService.getProducts(filters).pipe(
      delay(300),
      map(products => {
        const response: ApiResponse<Product[]> = {
          success: true,
          data: products,
          message: `${products.length} produtos encontrados`
        };
        return response;
      })
    );
  }

  // Obter produtos em destaque
  getFeaturedProducts(limit?: number): Observable<ApiResponse<Product[]>> {
    return this.localDataService.getFeaturedProducts(limit).pipe(
      delay(200),
      map(products => {
        const response: ApiResponse<Product[]> = {
          success: true,
          data: products,
          message: 'Produtos em destaque carregados'
        };
        return response;
      })
    );
  }

  // Obter produtos por categoria
  getProductsByCategory(categoryId: number): Observable<ApiResponse<Product[]>> {
    return this.localDataService.getProductsByCategory(categoryId).pipe(
      delay(200),
      map(products => {
        const response: ApiResponse<Product[]> = {
          success: true,
          data: products,
          message: `${products.length} produtos da categoria encontrados`
        };
        return response;
      })
    );
  }

  // Obter produtos relacionados (baseado na categoria)
  getRelatedProducts(productId: number, limit: number = 4): Observable<ApiResponse<Product[]>> {
    return this.getProductById(productId).pipe(
      map(productResponse => {
        if (!productResponse.success || !productResponse.data) {
          return {
            success: false,
            data: [],
            message: 'Produto não encontrado'
          };
        }

        const product = productResponse.data;
        
        // Buscar produtos da mesma categoria, excluindo o produto atual
        return this.localDataService.getProductsByCategory(product.categoryId).pipe(
          map(products => {
            const relatedProducts = products
              .filter(p => p.id !== productId)
              .slice(0, limit);

            return {
              success: true,
              data: relatedProducts,
              message: `${relatedProducts.length} produtos relacionados encontrados`
            };
          })
        );
      }),
      // Flatten the nested observable
      map(obs => obs)
    ) as Observable<ApiResponse<Product[]>>;
  }

  // Atualizar cache de produtos
  refreshProducts(): Observable<boolean> {
    return this.localDataService.reloadData().pipe(
      map(() => {
        this.loadInitialData();
        return true;
      })
    );
  }

  // Obter estatísticas dos produtos
  getProductStats(): Observable<{
    total: number;
    active: number;
    featured: number;
    onSale: number;
    categories: number;
  }> {
    return this.localDataService.getProducts().pipe(
      map(products => {
        const stats = {
          total: products.length,
          active: products.filter(p => p.isActive).length,
          featured: products.filter(p => p.isFeatured).length,
          onSale: products.filter(p => p.isOnSale).length,
          categories: [...new Set(products.map(p => p.categoryId))].length
        };
        return stats;
      })
    );
  }

  // Método para filtrar produtos em tempo real (para autocomplete, etc.)
  filterProducts(filters: {
    name?: string;
    category?: number;
    priceRange?: [number, number];
    inStock?: boolean;
  }): Observable<Product[]> {
    return this.productsSubject.pipe(
      map(products => {
        let filtered = products.filter(p => p.isActive);

        if (filters.name) {
          const searchTerm = filters.name.toLowerCase();
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
          );
        }

        if (filters.category) {
          filtered = filtered.filter(p => p.categoryId === filters.category);
        }

        if (filters.priceRange) {
          const [min, max] = filters.priceRange;
          filtered = filtered.filter(p => p.price >= min && p.price <= max);
        }

        if (filters.inStock) {
          filtered = filtered.filter(p => p.stock > 0);
        }

        return filtered;
      })
    );
  }
}