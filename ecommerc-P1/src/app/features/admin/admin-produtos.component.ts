import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ServicoProduto } from '../../core/services/servico-produto.service';
import { ServicoAdmin } from '../../core/services/servico-admin.service';
import { Produto, Categoria } from '../../models/produto.model';

@Component({
  selector: 'app-admin-produtos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="admin-produtos">
      <div class="header">
        <h1>Gerenciar Produtos</h1>
        <button class="btn-primary" (click)="mostrarFormulario()">
          ➕ Novo Produto
        </button>
      </div>

      <!-- Formulário de Produto -->
      <div class="form-container" *ngIf="exibirFormulario">
        <h2>{{ produtoEditando ? 'Editar Produto' : 'Novo Produto' }}</h2>
        <form (ngSubmit)="salvarProduto()">
          <div class="form-row">
            <div class="form-group">
              <label>Nome *</label>
              <input type="text" [(ngModel)]="produtoForm.nome" name="nome" required>
            </div>
            <div class="form-group">
              <label>Slug *</label>
              <input type="text" [(ngModel)]="produtoForm.slug" name="slug" required>
            </div>
          </div>

          <div class="form-group">
            <label>Descrição *</label>
            <textarea [(ngModel)]="produtoForm.descricao" name="descricao" rows="4" required></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Preço (R$) *</label>
              <input type="number" [(ngModel)]="produtoForm.preco" name="preco" step="0.01" required>
            </div>
            <div class="form-group">
              <label>Estoque *</label>
              <input type="number" [(ngModel)]="produtoForm.estoque" name="estoque" required>
            </div>
            <div class="form-group">
              <label>Categoria *</label>
              <select [(ngModel)]="produtoForm.categoriaId" name="categoriaId" required>
                <option [value]="null">Selecione...</option>
                <option *ngFor="let cat of categorias" [value]="cat.id">{{ cat.nome }}</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Imagem Principal (URL)</label>
              <input type="text" [(ngModel)]="produtoForm.imagemPrincipal" name="imagemPrincipal">
            </div>
          </div>

          <div class="form-row checkbox-group">
            <label>
              <input type="checkbox" [(ngModel)]="produtoForm.ativo" name="ativo">
              Produto Ativo
            </label>
            <label>
              <input type="checkbox" [(ngModel)]="produtoForm.destaque" name="destaque">
              Produto em Destaque
            </label>
            <label>
              <input type="checkbox" [(ngModel)]="produtoForm.emPromocao" name="emPromocao">
              Em Promoção
            </label>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="cancelarEdicao()">Cancelar</button>
            <button type="submit" class="btn-primary">Salvar</button>
          </div>
        </form>
      </div>

      <!-- Filtros -->
      <div class="filters">
        <input type="text" [(ngModel)]="filtro.busca" (ngModelChange)="filtrarProdutos()" 
               placeholder="🔍 Buscar produtos...">
        <select [(ngModel)]="filtro.categoria" (ngModelChange)="filtrarProdutos()">
          <option [value]="null">Todas as Categorias</option>
          <option *ngFor="let cat of categorias" [value]="cat.id">{{ cat.nome }}</option>
        </select>
        <select [(ngModel)]="filtro.status" (ngModelChange)="filtrarProdutos()">
          <option value="todos">Todos os Status</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
        </select>
      </div>

      <!-- Tabela de Produtos -->
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Imagem</th>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Estoque</th>
              <th>Status</th>
              <th>Destaque</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let produto of produtosFiltrados">
              <td>
                <img [src]="produto.imagemPrincipal || 'assets/images/placeholder.jpg'" 
                     alt="{{ produto.nome }}" class="produto-img">
              </td>
              <td>{{ produto.nome }}</td>
              <td>{{ obterNomeCategoria(produto.categoriaId) }}</td>
              <td>{{ produto.preco | currency:'BRL' }}</td>
              <td>
                <span [class.estoque-baixo]="produto.estoque < 10">
                  {{ produto.estoque }}
                </span>
              </td>
              <td>
                <span [class]="produto.ativo ? 'badge-success' : 'badge-danger'">
                  {{ produto.ativo ? 'Ativo' : 'Inativo' }}
                </span>
              </td>
              <td>
                <span *ngIf="produto.destaque" class="badge-info">⭐ Destaque</span>
              </td>
              <td class="actions">
                <button class="btn-edit" (click)="editarProduto(produto)">✏️</button>
                <button class="btn-delete" (click)="deletarProduto(produto.id)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .admin-produtos {
      padding: 2rem;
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
      color: #333;
    }

    .form-container {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .form-container h2 {
      margin-bottom: 1.5rem;
      color: #333;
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
    .form-group select,
    .form-group textarea {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1rem;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #007bff;
    }

    .checkbox-group {
      display: flex;
      gap: 2rem;
      align-items: center;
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

    .filters {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .filters input,
    .filters select {
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 1rem;
    }

    .table-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    thead {
      background: #f8f9fa;
    }

    th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #555;
      border-bottom: 2px solid #dee2e6;
    }

    td {
      padding: 1rem;
      border-bottom: 1px solid #dee2e6;
    }

    .produto-img {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 6px;
    }

    .estoque-baixo {
      color: #dc3545;
      font-weight: bold;
    }

    .badge-success {
      background: #28a745;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .badge-danger {
      background: #dc3545;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .badge-info {
      background: #17a2b8;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-primary {
      background: #007bff;
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 1rem;
      transition: background 0.2s;
    }

    .btn-primary:hover {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 1rem;
    }

    .btn-secondary:hover {
      background: #5a6268;
    }

    .btn-edit {
      background: #ffc107;
      border: none;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 1rem;
    }

    .btn-delete {
      background: #dc3545;
      border: none;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 1rem;
    }

    @media (max-width: 768px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .table-container {
        overflow-x: auto;
      }
    }
  `]
})
export class AdminProdutosComponent implements OnInit {
  produtos: Produto[] = [];
  produtosFiltrados: Produto[] = [];
  categorias: Categoria[] = [];
  exibirFormulario = false;
  produtoEditando: Produto | null = null;

  produtoForm: Partial<Produto> = {
    nome: '',
    slug: '',
    descricao: '',
    preco: 0,
    estoque: 0,
    categoriaId: undefined,
    imagemPrincipal: '',
    ativo: true,
    destaque: false,
    emPromocao: false
  };

  filtro = {
    busca: '',
    categoria: null as number | null,
    status: 'todos'
  };

  constructor(
    private servicoProduto: ServicoProduto,
    private servicoAdmin: ServicoAdmin
  ) {}

  ngOnInit(): void {
    this.carregarProdutos();
    this.carregarCategorias();
  }

  carregarProdutos(): void {
    this.servicoProduto.obterProdutos().subscribe(response => {
      if (response.success && response.data) {
        this.produtos = response.data.results || [];
        this.filtrarProdutos();
      }
    });
  }

  carregarCategorias(): void {
    this.servicoProduto.obterCategorias().subscribe(response => {
      if (response.success && response.data) {
        this.categorias = response.data;
      }
    });
  }

  filtrarProdutos(): void {
    this.produtosFiltrados = this.produtos.filter(p => {
      const matchBusca = !this.filtro.busca || 
        p.nome.toLowerCase().includes(this.filtro.busca.toLowerCase()) ||
        p.descricao.toLowerCase().includes(this.filtro.busca.toLowerCase());
      
      const matchCategoria = !this.filtro.categoria || p.categoriaId === this.filtro.categoria;
      
      const matchStatus = this.filtro.status === 'todos' ||
        (this.filtro.status === 'ativo' && p.ativo) ||
        (this.filtro.status === 'inativo' && !p.ativo);

      return matchBusca && matchCategoria && matchStatus;
    });
  }

  mostrarFormulario(): void {
    this.exibirFormulario = true;
    this.produtoEditando = null;
    this.resetarFormulario();
  }

  editarProduto(produto: Produto): void {
    this.exibirFormulario = true;
    this.produtoEditando = produto;
    this.produtoForm = { ...produto };
  }

  salvarProduto(): void {
    const produtoData = {
      nome: this.produtoForm.nome || '',
      slug: this.produtoForm.slug || '',
      descricao: this.produtoForm.descricao || '',
      preco: this.produtoForm.preco || 0,
      estoque: this.produtoForm.estoque || 0,
      categoriaId: this.produtoForm.categoriaId || 0,
      imagemPrincipal: this.produtoForm.imagemPrincipal,
      imagens: this.produtoForm.imagens ? [this.produtoForm.imagemPrincipal || ''] : undefined,
      ativo: this.produtoForm.ativo || false,
      destaque: this.produtoForm.destaque || false,
      emPromocao: this.produtoForm.emPromocao || false
    };

    if (this.produtoEditando) {
      // Atualizar produto existente
      this.servicoAdmin.atualizarProduto(this.produtoEditando.id, produtoData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Produto atualizado com sucesso!');
            this.cancelarEdicao();
            this.carregarProdutos();
          }
        },
        error: (error) => {
          console.error('Erro ao atualizar produto:', error);
          alert('Erro ao atualizar produto. Verifique o console.');
        }
      });
    } else {
      // Criar novo produto
      this.servicoAdmin.criarProduto(produtoData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Produto criado com sucesso!');
            this.cancelarEdicao();
            this.carregarProdutos();
          }
        },
        error: (error) => {
          console.error('Erro ao criar produto:', error);
          alert('Erro ao criar produto. Verifique o console.');
        }
      });
    }
  }

  deletarProduto(id: number): void {
    if (confirm('Tem certeza que deseja deletar este produto?')) {
      this.servicoAdmin.deletarProduto(id).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Produto deletado com sucesso!');
            this.carregarProdutos();
          }
        },
        error: (error) => {
          console.error('Erro ao deletar produto:', error);
          alert('Erro ao deletar produto. Verifique o console.');
        }
      });
    }
  }

  cancelarEdicao(): void {
    this.exibirFormulario = false;
    this.produtoEditando = null;
    this.resetarFormulario();
  }

  resetarFormulario(): void {
    this.produtoForm = {
      nome: '',
      slug: '',
      descricao: '',
      preco: 0,
      estoque: 0,
      categoriaId: undefined,
      imagemPrincipal: '',
      ativo: true,
      destaque: false,
      emPromocao: false
    };
  }

  obterNomeCategoria(categoriaId: number | null): string {
    if (!categoriaId) return 'Sem categoria';
    const categoria = this.categorias.find(c => c.id === categoriaId);
    return categoria ? categoria.nome : 'Desconhecida';
  }
}
