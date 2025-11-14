import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'products',
    loadComponent: () => import('./features/products/product-list/product-list.component').then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./features/products/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },
  {
    path: 'cart',
    loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'orders',
    loadComponent: () => import('./features/orders/orders.component').then(m => m.OrdersComponent)
  },
  {
    path: 'categories',
    loadComponent: () => import('./features/categories/categories.component').then(m => m.CategoriesComponent)
  },
  // Rotas de Admin - Protegidas com adminGuard
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'produtos',
        loadComponent: () => import('./features/admin/admin-produtos.component').then(m => m.AdminProdutosComponent)
      },
      {
        path: 'categorias',
        loadComponent: () => import('./features/admin/admin-categorias.component').then(m => m.AdminCategoriasComponent)
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./features/admin/admin-usuarios.component').then(m => m.AdminUsuariosComponent)
      },
      {
        path: 'pedidos',
        loadComponent: () => import('./features/admin/admin-pedidos.component').then(m => m.AdminPedidosComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
