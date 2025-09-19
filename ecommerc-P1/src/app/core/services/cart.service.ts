import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of, map } from 'rxjs';
import { Cart, CartItem, Product } from '../../models/product.model';
import { ApiResponse } from '../../models/api.model';
import { AuthService } from './auth.service';
import { LocalDataService } from './local-data.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private authService = inject(AuthService);
  private localDataService = inject(LocalDataService);
  
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();
  
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  private cartKey = 'e-commerce-cart';

  constructor() {
    this.initializeCart();
    
    // Carregar carrinho quando usuário logar/deslogar
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.loadCart();
      } else {
        this.clearCart();
      }
    });
  }

  private initializeCart(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.loadCart();
    }
  }

  // Carregar carrinho do localStorage
  private loadCart(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    const cartKey = `${this.cartKey}_${currentUser.id}`;
    const savedCart = localStorage.getItem(cartKey);
    
    if (savedCart) {
      try {
        const cart: Cart = JSON.parse(savedCart);
        this.cartSubject.next(cart);
        this.cartItemsSubject.next(cart.items);
      } catch (error) {
        console.error('Erro ao carregar carrinho do localStorage:', error);
        this.createEmptyCart();
      }
    } else {
      this.createEmptyCart();
    }
  }

  // Salvar carrinho no localStorage
  private saveCart(cart: Cart): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    const cartKey = `${this.cartKey}_${currentUser.id}`;
    
    try {
      localStorage.setItem(cartKey, JSON.stringify(cart));
      this.cartSubject.next(cart);
      this.cartItemsSubject.next(cart.items);
    } catch (error) {
      console.error('Erro ao salvar carrinho no localStorage:', error);
    }
  }

  // Criar carrinho vazio
  private createEmptyCart(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    const emptyCart: Cart = {
      id: Date.now(), // ID simples baseado no timestamp
      user: currentUser.id,
      items: [],
      totalAmount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.saveCart(emptyCart);
  }

  // Obter carrinho atual
  getCart(): Observable<ApiResponse<Cart>> {
    const cart = this.cartSubject.value;
    
    return of({
      success: true,
      data: cart || undefined,
      message: cart ? 'Carrinho carregado' : 'Carrinho vazio'
    });
  }

  // Adicionar item ao carrinho
  addToCart(product: Product, quantity: number = 1): Observable<ApiResponse<CartItem>> {
    const currentCart = this.cartSubject.value;
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      return of({
        success: false,
        message: 'Usuário não autenticado',
        errors: ['Faça login para adicionar produtos ao carrinho']
      });
    }

    if (!currentCart) {
      this.createEmptyCart();
      return this.addToCart(product, quantity); // Retry após criar carrinho
    }

    // Verificar se o produto já está no carrinho
    const existingItemIndex = currentCart.items.findIndex(item => item.product.id === product.id);
    
    let updatedItems: CartItem[];
    let cartItem: CartItem;

    if (existingItemIndex >= 0) {
      // Atualizar quantidade do item existente
      updatedItems = [...currentCart.items];
      updatedItems[existingItemIndex].quantity += quantity;
      updatedItems[existingItemIndex].totalPrice = updatedItems[existingItemIndex].quantity * product.price;
      cartItem = updatedItems[existingItemIndex];
    } else {
      // Adicionar novo item
      cartItem = {
        id: Date.now(),
        product: product,
        quantity: quantity,
        totalPrice: product.price * quantity
      };
      updatedItems = [...currentCart.items, cartItem];
    }

    // Calcular total do carrinho
    const totalAmount = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const updatedCart: Cart = {
      ...currentCart,
      items: updatedItems,
      totalAmount: totalAmount,
      updatedAt: new Date()
    };

    this.saveCart(updatedCart);

    return of({
      success: true,
      data: cartItem,
      message: 'Produto adicionado ao carrinho'
    });
  }

  // Remover item do carrinho
  removeFromCart(productId: number): Observable<ApiResponse<boolean>> {
    const currentCart = this.cartSubject.value;
    
    if (!currentCart) {
      return of({
        success: false,
        message: 'Carrinho não encontrado'
      });
    }

    const updatedItems = currentCart.items.filter(item => item.product.id !== productId);
    const totalAmount = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const updatedCart: Cart = {
      ...currentCart,
      items: updatedItems,
      totalAmount: totalAmount,
      updatedAt: new Date()
    };

    this.saveCart(updatedCart);

    return of({
      success: true,
      data: true,
      message: 'Produto removido do carrinho'
    });
  }

  // Atualizar quantidade de um item
  updateQuantity(productId: number, quantity: number): Observable<ApiResponse<CartItem>> {
    const currentCart = this.cartSubject.value;
    
    if (!currentCart) {
      return of({
        success: false,
        message: 'Carrinho não encontrado'
      });
    }

    if (quantity <= 0) {
      return this.removeFromCart(productId).pipe(
        map(() => ({
          success: true,
          message: 'Produto removido do carrinho'
        }))
      );
    }

    const itemIndex = currentCart.items.findIndex(item => item.product.id === productId);
    
    if (itemIndex === -1) {
      return of({
        success: false,
        message: 'Produto não encontrado no carrinho'
      });
    }

    const updatedItems = [...currentCart.items];
    updatedItems[itemIndex].quantity = quantity;
    updatedItems[itemIndex].totalPrice = quantity * updatedItems[itemIndex].product.price;

    const totalAmount = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    const updatedCart: Cart = {
      ...currentCart,
      items: updatedItems,
      totalAmount: totalAmount,
      updatedAt: new Date()
    };

    this.saveCart(updatedCart);

    return of({
      success: true,
      data: updatedItems[itemIndex],
      message: 'Quantidade atualizada'
    });
  }

  // Limpar carrinho
  clearCart(): Observable<ApiResponse<boolean>> {
    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser) {
      const cartKey = `${this.cartKey}_${currentUser.id}`;
      localStorage.removeItem(cartKey);
    }
    
    this.cartSubject.next(null);
    this.cartItemsSubject.next([]);

    return of({
      success: true,
      data: true,
      message: 'Carrinho limpo'
    });
  }

  // Obter quantidade total de itens no carrinho
  getTotalItems(): Observable<number> {
    return this.cartItems$.pipe(
      map(items => items.reduce((total, item) => total + item.quantity, 0))
    );
  }

  // Obter valor total do carrinho
  getTotalAmount(): Observable<number> {
    return this.cart$.pipe(
      map(cart => cart?.totalAmount || 0)
    );
  }

  // Verificar se um produto está no carrinho
  isInCart(productId: number): Observable<boolean> {
    return this.cartItems$.pipe(
      map(items => items.some(item => item.product.id === productId))
    );
  }

  // Obter quantidade de um produto específico no carrinho
  getProductQuantity(productId: number): Observable<number> {
    return this.cartItems$.pipe(
      map(items => {
        const item = items.find(item => item.product.id === productId);
        return item ? item.quantity : 0;
      })
    );
  }

  // Simular processo de checkout
  checkout(shippingAddress: string): Observable<ApiResponse<any>> {
    const currentCart = this.cartSubject.value;
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentCart || !currentUser) {
      return of({
        success: false,
        message: 'Carrinho ou usuário não encontrado'
      });
    }

    if (currentCart.items.length === 0) {
      return of({
        success: false,
        message: 'Carrinho vazio'
      });
    }

    // Simular criação de pedido
    const order = {
      id: Date.now(),
      user: currentUser.id,
      items: currentCart.items,
      totalAmount: currentCart.totalAmount,
      status: 'pending',
      shippingAddress: shippingAddress,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Limpar carrinho após checkout
    this.clearCart();

    return of({
      success: true,
      data: order,
      message: 'Pedido criado com sucesso'
    });
  }

  // Sincronizar carrinho com backend (quando implementado)
  syncCart(): Observable<ApiResponse<Cart>> {
    // Por enquanto retorna o carrinho local
    // Futuramente implementar sincronização com API
    return this.getCart();
  }

  // Mergir carrinho guest com carrinho do usuário logado
  mergeGuestCart(guestCart: CartItem[]): Observable<ApiResponse<boolean>> {
    if (!guestCart || guestCart.length === 0) {
      return of({
        success: true,
        data: true,
        message: 'Nenhum item para mesclar'
      });
    }

    // Adicionar cada item do carrinho guest
    let mergeOperations: Observable<ApiResponse<CartItem>>[] = [];
    
    guestCart.forEach(guestItem => {
      mergeOperations.push(
        this.addToCart(guestItem.product, guestItem.quantity)
      );
    });

    // Aguardar todas as operações de merge
    return of({
      success: true,
      data: true,
      message: `${guestCart.length} itens mesclados ao carrinho`
    });
  }
}