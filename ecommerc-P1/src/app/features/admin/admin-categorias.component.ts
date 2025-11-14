import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicoProduto } from '../../core/services/servico-produto.service';
import { ServicoAdmin } from '../../core/services/servico-admin.service';
import { Categoria } from '../../models/produto.model';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-admin-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminLayoutComponent],
  template: `
    <app-admin-layout>
      <div class="admin-categorias">
        <div class="header">
          <h1>Gerenciar Categorias</h1>
          <button class="btn-primary" (click)="mostrarFormulario()">
            ➕ Nova Categoria
          </button>
        </div>

        <!-- Formulário de Categoria -->
        <div class="form-container" *ngIf="exibirFormulario">
          <h2>{{ categoriaEditando ? 'Editar Categoria' : 'Nova Categoria' }}</h2>
          <form (ngSubmit)="salvarCategoria()">
            <div class="form-row">
              <div class="form-group">
                <label>Nome *</label>
                <input type="text" [(ngModel)]="categoriaForm.nome" name="nome" required>
              </div>
              <div class="form-group">
                <label>Slug *</label>
                <input type="text" [(ngModel)]="categoriaForm.slug" name="slug" required>
              </div>
            </div>

            <div class="form-group">
              <label>Descrição</label>
              <textarea [(ngModel)]="categoriaForm.descricao" name="descricao" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label>Imagem (URL)</label>
              <input type="text" [(ngModel)]="categoriaForm.imagem" name="imagem">
            </div>

            <div class="checkbox-group">
              <label>
                <input type="checkbox" [(ngModel)]="categoriaForm.ativo" name="ativo">
                Categoria Ativa
              </label>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="cancelarEdicao()">Cancelar</button>
              <button type="submit" class="btn-primary">Salvar</button>
            </div>
          </form>
        </div>

        <!-- Grid de Categorias -->
        <div class="categorias-grid">
          <div class="categoria-card" *ngFor="let categoria of categorias">
            <div class="categoria-image">
              <img [src]="categoria.imagem || 'assets/images/placeholder.jpg'" 
                   [alt]="categoria.nome">
            </div>
            <div class="categoria-info">
              <h3>{{ categoria.nome }}</h3>
              <p>{{ categoria.descricao || 'Sem descrição' }}</p>
              <span class="categoria-slug">{{ categoria.slug }}</span>
              <span [class]="categoria.ativo ? 'badge-success' : 'badge-danger'">
                {{ categoria.ativo ? 'Ativa' : 'Inativa' }}
              </span>
            </div>
            <div class="categoria-actions">
              <button class="btn-edit" (click)="editarCategoria(categoria)">✏️ Editar</button>
              <button class="btn-toggle" (click)="toggleStatus(categoria)">
                {{ categoria.ativo ? '🔒 Desativar' : '✅ Ativar' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </app-admin-layout>
  `,
  styles: [`
    .admin-categorias {
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .header h1 {
      font-size: 2rem;
      color: #2c3e50;
      margin: 0;
    }

    .form-container {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .form-container h2 {
      margin: 0 0 1.5rem 0;
      color: #2c3e50;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: #555;
    }

    .form-group input,
    .form-group textarea {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }

    .form-group input:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #667eea;
    }

    .checkbox-group {
      margin: 1rem 0;
    }

    .checkbox-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }

    .categorias-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 2rem;
    }

    .categoria-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: all 0.3s;
    }

    .categoria-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .categoria-image {
      width: 100%;
      height: 200px;
      overflow: hidden;
    }

    .categoria-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .categoria-info {
      padding: 1.5rem;
    }

    .categoria-info h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      color: #2c3e50;
    }

    .categoria-info p {
      color: #666;
      margin: 0 0 1rem 0;
      line-height: 1.5;
    }

    .categoria-slug {
      display: inline-block;
      background: #f8f9fa;
      padding: 0.25rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      color: #666;
      margin-right: 0.5rem;
    }

    .badge-success {
      background: #28a745;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .badge-danger {
      background: #dc3545;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .categoria-actions {
      padding: 1rem 1.5rem;
      background: #f8f9fa;
      display: flex;
      gap: 0.5rem;
      justify-content: space-between;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 500;
      transition: all 0.3s;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 500;
      transition: all 0.3s;
    }

    .btn-secondary:hover {
      background: #5a6268;
    }

    .btn-edit {
      background: #ffc107;
      color: #333;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      flex: 1;
      transition: all 0.3s;
    }

    .btn-edit:hover {
      background: #e0a800;
    }

    .btn-toggle {
      background: #17a2b8;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      flex: 1;
      transition: all 0.3s;
    }

    .btn-toggle:hover {
      background: #138496;
    }

    @media (max-width: 768px) {
      .categorias-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminCategoriasComponent implements OnInit {
  categorias: Categoria[] = [];
  exibirFormulario = false;
  categoriaEditando: Categoria | null = null;

  categoriaForm: any = {
    nome: '',
    slug: '',
    descricao: '',
    imagem: '',
    ativo: true
  };

  constructor(
    private servicoProduto: ServicoProduto,
    private servicoAdmin: ServicoAdmin
  ) {}

  ngOnInit(): void {
    this.carregarCategorias();
  }

  carregarCategorias(): void {
    // Carregar categorias do localStorage (criadas pelo admin)
    this.servicoAdmin.listarCategoriasAdmin().subscribe(responseAdmin => {
      const categoriasAdmin = responseAdmin.success && responseAdmin.data ? responseAdmin.data : [];
      
      // Também carregar categorias normais para exibir
      this.servicoProduto.obterCategorias().subscribe(response => {
        const categoriasNormais = response.success && response.data ? response.data : [];
        
        // Combinar ambos, dando prioridade aos do admin
        const idsAdmin = categoriasAdmin.map(c => c.id);
        const categoriasUnicas = categoriasNormais.filter(c => !idsAdmin.includes(c.id));
        
        this.categorias = [...categoriasAdmin, ...categoriasUnicas];
      }, () => {
        // Se falhar ao carregar categorias normais, usar apenas as do admin
        this.categorias = categoriasAdmin;
      });
    });
  }

  mostrarFormulario(): void {
    this.exibirFormulario = true;
    this.categoriaEditando = null;
    this.resetarFormulario();
  }

  editarCategoria(categoria: Categoria): void {
    this.exibirFormulario = true;
    this.categoriaEditando = categoria;
    this.categoriaForm = { ...categoria };
  }

  salvarCategoria(): void {
    const nome = this.categoriaForm.nome?.trim();
    const slug = this.categoriaForm.slug?.trim();

    if (!nome || !slug) {
      alert('Por favor, preencha os campos obrigatórios: Nome e Slug');
      return;
    }

    const categoriaData = {
      nome: nome,
      slug: slug,
      descricao: this.categoriaForm.descricao?.trim() || '',
      imagem: this.categoriaForm.imagem?.trim() || '',
      ativo: Boolean(this.categoriaForm.ativo)
    };

    if (this.categoriaEditando) {
      this.servicoAdmin.atualizarCategoria(this.categoriaEditando.id, categoriaData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Categoria atualizada com sucesso!');
            this.cancelarEdicao();
            this.carregarCategorias();
          }
        },
        error: (error) => {
          console.error('Erro ao atualizar categoria:', error);
          alert('Erro ao atualizar categoria. Verifique o console.');
        }
      });
    } else {
      this.servicoAdmin.criarCategoria(categoriaData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Categoria criada com sucesso!');
            this.cancelarEdicao();
            this.carregarCategorias();
          }
        },
        error: (error) => {
          console.error('Erro ao criar categoria:', error);
          alert('Erro ao criar categoria. Verifique o console.');
        }
      });
    }
  }

  toggleStatus(categoria: Categoria): void {
    this.servicoAdmin.atualizarCategoria(categoria.id, { ativo: !categoria.ativo }).subscribe({
      next: (response) => {
        if (response.success) {
          this.carregarCategorias();
        }
      },
      error: (error) => {
        console.error('Erro ao alterar status:', error);
        alert('Erro ao alterar status da categoria.');
      }
    });
  }

  cancelarEdicao(): void {
    this.exibirFormulario = false;
    this.categoriaEditando = null;
    this.resetarFormulario();
  }

  resetarFormulario(): void {
    this.categoriaForm = {
      nome: '',
      slug: '',
      descricao: '',
      imagem: '',
      ativo: true
    };
  }
}
