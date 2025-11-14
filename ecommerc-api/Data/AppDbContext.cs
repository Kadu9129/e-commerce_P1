using Microsoft.EntityFrameworkCore;
using EcommercApi.Models;

namespace EcommercApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Categoria> Categorias { get; set; }
        public DbSet<Produto> Produtos { get; set; }
        public DbSet<Carrinho> Carrinhos { get; set; }
        public DbSet<ItemCarrinho> ItensCarrinho { get; set; }
        public DbSet<Pedido> Pedidos { get; set; }
        public DbSet<ItemPedido> ItensPedido { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configurações de Usuario
            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.HasIndex(e => e.Email).IsUnique();
                entity.HasOne(e => e.Carrinho)
                    .WithOne(e => e.Usuario)
                    .HasForeignKey<Carrinho>(e => e.UsuarioId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configurações de Categoria
            modelBuilder.Entity<Categoria>(entity =>
            {
                entity.HasIndex(e => e.Slug).IsUnique();
                entity.HasIndex(e => e.Nome).IsUnique();
            });

            // Configurações de Produto
            modelBuilder.Entity<Produto>(entity =>
            {
                entity.HasIndex(e => e.Slug).IsUnique();
                entity.HasOne(e => e.Categoria)
                    .WithMany(e => e.Produtos)
                    .HasForeignKey(e => e.CategoriaId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configurações de Carrinho e ItemCarrinho
            modelBuilder.Entity<ItemCarrinho>(entity =>
            {
                entity.HasOne(e => e.Carrinho)
                    .WithMany(e => e.Itens)
                    .HasForeignKey(e => e.CarrinhoId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Produto)
                    .WithMany(e => e.ItensCarrinho)
                    .HasForeignKey(e => e.ProdutoId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configurações de Pedido e ItemPedido
            modelBuilder.Entity<Pedido>(entity =>
            {
                entity.HasOne(e => e.Usuario)
                    .WithMany(e => e.Pedidos)
                    .HasForeignKey(e => e.UsuarioId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<ItemPedido>(entity =>
            {
                entity.HasOne(e => e.Pedido)
                    .WithMany(e => e.Itens)
                    .HasForeignKey(e => e.PedidoId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Produto)
                    .WithMany(e => e.ItensPedido)
                    .HasForeignKey(e => e.ProdutoId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
