import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User, UserRegister } from '../../models/user.model';
import { Product, Category } from '../../models/product.model';

interface UsersData {
  users: User[];
  nextId: number;
}

interface ProductsData {
  products: Product[];
  nextId: number;
}

interface CategoriesData {
  categories: Category[];
}

interface OrdersData {
  carts: any[];
  orders: any[];
  nextCartId: number;
  nextOrderId: number;
}

@Injectable({
  providedIn: 'root'
})
export class LocalDataService {
  private baseUrl = 'assets/data';
  
  // Cache em memória para os dados
  private usersCache$ = new BehaviorSubject<UsersData | null>(null);
  private productsCache$ = new BehaviorSubject<ProductsData | null>(null);
  private categoriesCache$ = new BehaviorSubject<CategoriesData | null>(null);
  private ordersCache$ = new BehaviorSubject<OrdersData | null>(null);

  constructor(private http: HttpClient) {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // Carregar dados iniciais
    this.loadUsers().subscribe();
    this.loadProducts().subscribe();
    this.loadCategories().subscribe();
    this.loadOrders().subscribe();
  }

  // ===================
  // USUÁRIOS
  // ===================
  
  loadUsers(): Observable<UsersData> {
    if (this.usersCache$.value) {
      return of(this.usersCache$.value);
    }

    return this.http.get<UsersData>(`${this.baseUrl}/users.json`).pipe(
      map(data => {
        this.usersCache$.next(data);
        return data;
      }),
      catchError(error => {
        console.error('Erro ao carregar usuários:', error);
        const emptyData: UsersData = { users: [], nextId: 1 };
        this.usersCache$.next(emptyData);
        return of(emptyData);
      })
    );
  }

  getUsers(): Observable<User[]> {
    return this.loadUsers().pipe(map(data => data.users));
  }

  getUserById(id: number): Observable<User | null> {
    return this.getUsers().pipe(
      map(users => users.find(user => user.id === id) || null)
    );
  }

  getUserByEmail(email: string): Observable<User | null> {
    return this.getUsers().pipe(
      map(users => users.find(user => user.email === email) || null)
    );
  }

  createUser(userData: UserRegister): Observable<User> {
    return this.loadUsers().pipe(
      map(data => {
        const newUser: User = {
          id: data.nextId,
          email: userData.email,
          password: userData.password, // Em produção, hash a senha
          name: userData.name,
          phone: userData.phone || '',
          address: userData.address || '',
          isActive: true,
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const updatedData: UsersData = {
          users: [...data.users, newUser],
          nextId: data.nextId + 1
        };

        this.usersCache$.next(updatedData);
        this.saveToLocalStorage('users', updatedData);
        
        return newUser;
      })
    );
  }

  updateUser(id: number, updates: Partial<User>): Observable<User> {
    return this.loadUsers().pipe(
      map(data => {
        const userIndex = data.users.findIndex(user => user.id === id);
        if (userIndex === -1) {
          throw new Error('Usuário não encontrado');
        }

        const updatedUser = {
          ...data.users[userIndex],
          ...updates,
          updatedAt: new Date().toISOString()
        };

        const updatedUsers = [...data.users];
        updatedUsers[userIndex] = updatedUser;

        const updatedData: UsersData = {
          ...data,
          users: updatedUsers
        };

        this.usersCache$.next(updatedData);
        this.saveToLocalStorage('users', updatedData);
        
        return updatedUser;
      })
    );
  }

  // ===================
  // PRODUTOS
  // ===================
  
  loadProducts(): Observable<ProductsData> {
    if (this.productsCache$.value) {
      return of(this.productsCache$.value);
    }

    return this.http.get<ProductsData>(`${this.baseUrl}/products.json`).pipe(
      map(data => {
        this.productsCache$.next(data);
        return data;
      }),
      catchError(error => {
        console.error('Erro ao carregar produtos:', error);
        const emptyData: ProductsData = { products: [], nextId: 1 };
        this.productsCache$.next(emptyData);
        return of(emptyData);
      })
    );
  }

  getProducts(filters?: any): Observable<Product[]> {
    return this.loadProducts().pipe(
      map(data => {
        let products = data.products.filter(p => p.isActive);

        if (filters) {
          if (filters.category) {
            products = products.filter(p => p.categoryId === filters.category);
          }
          if (filters.search) {
            const search = filters.search.toLowerCase();
            products = products.filter(p => 
              p.name.toLowerCase().includes(search) || 
              p.description.toLowerCase().includes(search)
            );
          }
          if (filters.minPrice) {
            products = products.filter(p => p.price >= filters.minPrice);
          }
          if (filters.maxPrice) {
            products = products.filter(p => p.price <= filters.maxPrice);
          }
          if (filters.featured !== undefined) {
            products = products.filter(p => p.isFeatured === filters.featured);
          }
        }

        return products;
      })
    );
  }

  getProductById(id: number): Observable<Product | null> {
    return this.loadProducts().pipe(
      map(data => data.products.find(product => product.id === id) || null)
    );
  }

  getProductBySlug(slug: string): Observable<Product | null> {
    return this.loadProducts().pipe(
      map(data => data.products.find(product => product.slug === slug) || null)
    );
  }

  getFeaturedProducts(limit?: number): Observable<Product[]> {
    return this.getProducts({ featured: true }).pipe(
      map(products => limit ? products.slice(0, limit) : products)
    );
  }

  getProductsByCategory(categoryId: number): Observable<Product[]> {
    return this.getProducts({ category: categoryId });
  }

  // ===================
  // CATEGORIAS
  // ===================
  
  loadCategories(): Observable<CategoriesData> {
    if (this.categoriesCache$.value) {
      return of(this.categoriesCache$.value);
    }

    return this.http.get<CategoriesData>(`${this.baseUrl}/categories.json`).pipe(
      map(data => {
        this.categoriesCache$.next(data);
        return data;
      }),
      catchError(error => {
        console.error('Erro ao carregar categorias:', error);
        const emptyData: CategoriesData = { categories: [] };
        this.categoriesCache$.next(emptyData);
        return of(emptyData);
      })
    );
  }

  getCategories(): Observable<Category[]> {
    return this.loadCategories().pipe(
      map(data => data.categories.filter(c => c.isActive))
    );
  }

  getCategoryById(id: number): Observable<Category | null> {
    return this.loadCategories().pipe(
      map(data => data.categories.find(category => category.id === id) || null)
    );
  }

  // ===================
  // PEDIDOS E CARRINHO
  // ===================
  
  loadOrders(): Observable<OrdersData> {
    if (this.ordersCache$.value) {
      return of(this.ordersCache$.value);
    }

    return this.http.get<OrdersData>(`${this.baseUrl}/orders.json`).pipe(
      map(data => {
        this.ordersCache$.next(data);
        return data;
      }),
      catchError(error => {
        console.error('Erro ao carregar pedidos:', error);
        const emptyData: OrdersData = { 
          carts: [], 
          orders: [], 
          nextCartId: 1, 
          nextOrderId: 1 
        };
        this.ordersCache$.next(emptyData);
        return of(emptyData);
      })
    );
  }

  // ===================
  // UTILITÁRIOS
  // ===================
  
  private saveToLocalStorage(key: string, data: any): void {
    try {
      localStorage.setItem(`ecommerce_${key}`, JSON.stringify(data));
    } catch (error) {
      console.error(`Erro ao salvar ${key} no localStorage:`, error);
    }
  }

  private getFromLocalStorage(key: string): any {
    try {
      const data = localStorage.getItem(`ecommerce_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Erro ao carregar ${key} do localStorage:`, error);
      return null;
    }
  }

  // Método para simular delay de rede (opcional)
  private simulateNetworkDelay<T>(data: T, delay: number = 500): Observable<T> {
    return new Observable(observer => {
      setTimeout(() => {
        observer.next(data);
        observer.complete();
      }, delay);
    });
  }

  // Limpar cache (útil para testes)
  clearCache(): void {
    this.usersCache$.next(null);
    this.productsCache$.next(null);
    this.categoriesCache$.next(null);
    this.ordersCache$.next(null);
  }

  // Recarregar todos os dados
  reloadData(): Observable<boolean> {
    this.clearCache();
    
    return new Observable(observer => {
      Promise.all([
        this.loadUsers().toPromise(),
        this.loadProducts().toPromise(),
        this.loadCategories().toPromise(),
        this.loadOrders().toPromise()
      ]).then(() => {
        observer.next(true);
        observer.complete();
      }).catch(error => {
        observer.error(error);
      });
    });
  }
}