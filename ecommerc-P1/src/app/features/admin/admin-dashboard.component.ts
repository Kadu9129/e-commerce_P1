import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ServicoAdmin, Estatisticas } from '../../core/services/servico-admin.service';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, AdminLayoutComponent],
  template: `
    <app-admin-layout>
      <div class="dashboard-content">
        <div class="content-header">
          <h1>Dashboard</h1>
          <p>Visão geral do sistema</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon products">📦</div>
            <div class="stat-info">
              <h3>{{ estatisticas.totalProdutos }}</h3>
              <p>Total de Produtos</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon active">✅</div>
            <div class="stat-info">
              <h3>{{ estatisticas.produtosAtivos }}</h3>
              <p>Produtos Ativos</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon featured">⭐</div>
            <div class="stat-info">
              <h3>{{ estatisticas.produtosEmDestaque }}</h3>
              <p>Em Destaque</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon categories">🏷️</div>
            <div class="stat-info">
              <h3>{{ estatisticas.totalCategorias }}</h3>
              <p>Categorias</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon users">👥</div>
            <div class="stat-info">
              <h3>{{ estatisticas.totalUsuarios }}</h3>
              <p>Total Usuários</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon users-active">✓</div>
            <div class="stat-info">
              <h3>{{ estatisticas.usuariosAtivos }}</h3>
              <p>Usuários Ativos</p>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <h2>Ações Rápidas</h2>
          <div class="actions-grid">
            <button routerLink="/admin/produtos" class="action-btn primary">
              <span class="icon">➕</span>
              <span>Novo Produto</span>
            </button>
            <button routerLink="/admin/categorias" class="action-btn secondary">
              <span class="icon">➕</span>
              <span>Nova Categoria</span>
            </button>
            <button routerLink="/admin/pedidos" class="action-btn info">
              <span class="icon">📋</span>
              <span>Ver Pedidos</span>
            </button>
            <button routerLink="/admin/usuarios" class="action-btn warning">
              <span class="icon">👥</span>
              <span>Gerenciar Usuários</span>
            </button>
          </div>
        </div>
      </div>
    </app-admin-layout>
  `,
  styles: [`
    .dashboard-content {
      max-width: 1400px;
      margin: 0 auto;
    }

    .content-header {
      margin-bottom: 2rem;
    }

    .content-header h1 {
      font-size: 2rem;
      color: #2c3e50;
      margin: 0 0 0.5rem 0;
    }

    .content-header p {
      color: #7f8c8d;
      margin: 0;
      font-size: 1rem;
    }

    /* STATS GRID */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      border-radius: 12px;
      flex-shrink: 0;
    }

    .stat-icon.products {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stat-icon.active {
      background: linear-gradient(135deg, #48c774 0%, #06a05c 100%);
    }

    .stat-icon.featured {
      background: linear-gradient(135deg, #f7b731 0%, #f79f1f 100%);
    }

    .stat-icon.categories {
      background: linear-gradient(135deg, #5f27cd 0%, #341f97 100%);
    }

    .stat-icon.users {
      background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
    }

    .stat-icon.users-active {
      background: linear-gradient(135deg, #1abc9c 0%, #16a085 100%);
    }

    .stat-info h3 {
      font-size: 2rem;
      margin: 0 0 0.25rem 0;
      color: #2c3e50;
      font-weight: 700;
    }

    .stat-info p {
      margin: 0;
      color: #7f8c8d;
      font-size: 0.9rem;
    }

    /* QUICK ACTIONS */
    .quick-actions {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .quick-actions h2 {
      margin: 0 0 1.5rem 0;
      color: #2c3e50;
      font-size: 1.5rem;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .action-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 1rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
    }

    .action-btn .icon {
      font-size: 1.25rem;
    }

    .action-btn.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .action-btn.primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .action-btn.secondary {
      background: linear-gradient(135deg, #5f27cd 0%, #341f97 100%);
    }

    .action-btn.secondary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(95, 39, 205, 0.4);
    }

    .action-btn.info {
      background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
    }

    .action-btn.info:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4);
    }

    .action-btn.warning {
      background: linear-gradient(135deg, #f7b731 0%, #f79f1f 100%);
    }

    .action-btn.warning:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(247, 183, 49, 0.4);
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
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
