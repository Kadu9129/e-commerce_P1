import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ServicoAdmin, Estatisticas } from '../../core/services/servico-admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-dashboard">
      <div class="admin-header">
        <h1>Painel Administrativo</h1>
        <p>Bem-vindo ao painel de gerenciamento do E-commerce</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📦</div>
          <div class="stat-info">
            <h3>{{ estatisticas.totalProdutos }}</h3>
            <p>Total de Produtos</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <h3>{{ estatisticas.produtosAtivos }}</h3>
            <p>Produtos Ativos</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">⭐</div>
          <div class="stat-info">
            <h3>{{ estatisticas.produtosEmDestaque }}</h3>
            <p>Em Destaque</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">🏷️</div>
          <div class="stat-info">
            <h3>{{ estatisticas.totalCategorias }}</h3>
            <p>Categorias</p>
          </div>
        </div>
      </div>

      <div class="admin-menu">
        <h2>Gerenciamento</h2>
        <div class="menu-grid">
          <a routerLink="/admin/produtos" class="menu-card">
            <div class="menu-icon">📦</div>
            <h3>Produtos</h3>
            <p>Gerenciar produtos, preços e estoque</p>
          </a>

          <a routerLink="/admin/categorias" class="menu-card">
            <div class="menu-icon">🏷️</div>
            <h3>Categorias</h3>
            <p>Gerenciar categorias de produtos</p>
          </a>

          <a routerLink="/admin/usuarios" class="menu-card">
            <div class="menu-icon">👥</div>
            <h3>Usuários</h3>
            <p>Gerenciar usuários e permissões</p>
          </a>

          <a routerLink="/admin/pedidos" class="menu-card">
            <div class="menu-icon">📋</div>
            <h3>Pedidos</h3>
            <p>Gerenciar pedidos e status de entrega</p>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .admin-header {
      margin-bottom: 3rem;
    }

    .admin-header h1 {
      font-size: 2.5rem;
      color: #333;
      margin-bottom: 0.5rem;
    }

    .admin-header p {
      color: #666;
      font-size: 1.1rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 1.5rem;
      transition: transform 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .stat-icon {
      font-size: 3rem;
    }

    .stat-info h3 {
      font-size: 2.5rem;
      color: #007bff;
      margin: 0 0 0.5rem 0;
    }

    .stat-info p {
      color: #666;
      margin: 0;
      font-size: 0.95rem;
    }

    .admin-menu h2 {
      font-size: 1.8rem;
      color: #333;
      margin-bottom: 1.5rem;
    }

    .menu-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
    }

    .menu-card {
      background: white;
      border-radius: 12px;
      padding: 2.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      text-decoration: none;
      color: inherit;
      transition: all 0.3s;
      border: 2px solid transparent;
    }

    .menu-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.15);
      border-color: #007bff;
    }

    .menu-icon {
      font-size: 3.5rem;
      margin-bottom: 1rem;
    }

    .menu-card h3 {
      font-size: 1.5rem;
      color: #333;
      margin: 0 0 0.5rem 0;
    }

    .menu-card p {
      color: #666;
      margin: 0;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .admin-dashboard {
        padding: 1rem;
      }

      .stats-grid,
      .menu-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  estatisticas: Estatisticas = {
    totalProdutos: 0,
    totalCategorias: 0,
    totalUsuarios: 0,
    produtosAtivos: 0,
    produtosInativos: 0,
    produtosEmDestaque: 0,
    usuariosAtivos: 0
  };

  constructor(
    private servicoAdmin: ServicoAdmin
  ) {}

  ngOnInit(): void {
    this.carregarEstatisticas();
  }

  private carregarEstatisticas(): void {
    this.servicoAdmin.obterEstatisticas().subscribe(response => {
      if (response.success && response.data) {
        this.estatisticas = response.data;
      }
    });
  }
}
