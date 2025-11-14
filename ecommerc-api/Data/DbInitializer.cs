using Microsoft.EntityFrameworkCore;
using EcommercApi.Models;
using BCrypt.Net;

namespace EcommercApi.Data
{
    public static class DbInitializer
    {
        public static async Task Initialize(AppDbContext context)
        {
            // Aplicar migrations pendentes
            await context.Database.MigrateAsync();

            // 1. Primeiro criar usuários
            if (!await context.Usuarios.AnyAsync())
            {
                await SeedUsuarios(context);
            }

            // 2. Depois criar categorias (necessárias para produtos)
            if (!await context.Categorias.AnyAsync())
            {
                await SeedCategorias(context);
            }

            // 3. Por último criar produtos (dependem de categorias)
            if (!await context.Produtos.AnyAsync())
            {
                await SeedProdutos(context);
            }
        }

        private static async Task SeedUsuarios(AppDbContext context)
        {
            // Criar usuário admin padrão
            var adminUser = new Usuario
            {
                Email = "admin@ecommerce.com",
                SenhaHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Nome = "Administrador do Sistema",
                Telefone = "(11) 99999-9999",
                Endereco = "Rua Admin, 123 - Centro",
                Papel = "admin",
                Ativo = true,
                CriadoEm = DateTime.UtcNow,
                AtualizadoEm = DateTime.UtcNow
            };

            context.Usuarios.Add(adminUser);

            // Criar usuário comum de teste
            var testUser = new Usuario
            {
                Email = "user@teste.com",
                SenhaHash = BCrypt.Net.BCrypt.HashPassword("123456"),
                Nome = "João Silva",
                Telefone = "(11) 88888-8888",
                Endereco = "Rua Teste, 456 - Bairro",
                Papel = "user",
                Ativo = true,
                CriadoEm = DateTime.UtcNow,
                AtualizadoEm = DateTime.UtcNow
            };

            context.Usuarios.Add(testUser);

            await context.SaveChangesAsync();

            Console.WriteLine("✅ Usuário admin criado: admin@ecommerce.com / admin123");
            Console.WriteLine("✅ Usuário teste criado: user@teste.com / 123456");
        }

        private static async Task SeedCategorias(AppDbContext context)
        {
            var categorias = new[]
            {
                new Categoria
                {
                    Nome = "Eletrônicos",
                    Slug = "eletronicos",
                    Descricao = "Smartphones, tablets, computadores e acessórios",
                    Imagem = "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                },
                new Categoria
                {
                    Nome = "Roupas",
                    Slug = "roupas",
                    Descricao = "Moda masculina, feminina e infantil",
                    Imagem = "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=500",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                },
                new Categoria
                {
                    Nome = "Livros",
                    Slug = "livros",
                    Descricao = "Ficção, não-ficção, educação e mais",
                    Imagem = "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                },
                new Categoria
                {
                    Nome = "Casa e Decoração",
                    Slug = "casa-decoracao",
                    Descricao = "Móveis, decoração e utilidades domésticas",
                    Imagem = "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=500",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                },
                new Categoria
                {
                    Nome = "Esportes",
                    Slug = "esportes",
                    Descricao = "Equipamentos esportivos e fitness",
                    Imagem = "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                }
            };

            context.Categorias.AddRange(categorias);
            await context.SaveChangesAsync();

            Console.WriteLine($"✅ {categorias.Length} categorias criadas");
        }

        private static async Task SeedProdutos(AppDbContext context)
        {
            var categorias = await context.Categorias.ToListAsync();
            
            if (categorias.Count == 0)
            {
                Console.WriteLine("⚠️ Nenhuma categoria encontrada. Pulando criação de produtos.");
                return;
            }

            var catEletronicos = categorias.FirstOrDefault(c => c.Slug == "eletronicos");
            var catRoupas = categorias.FirstOrDefault(c => c.Slug == "roupas");
            var catLivros = categorias.FirstOrDefault(c => c.Slug == "livros");
            var catCasa = categorias.FirstOrDefault(c => c.Slug == "casa-decoracao");
            var catEsportes = categorias.FirstOrDefault(c => c.Slug == "esportes");

            var produtos = new List<Produto>();

            // Eletrônicos
            if (catEletronicos != null)
            {
                produtos.AddRange(new[]
                {
                    new Produto
                    {
                        Nome = "Smartphone Samsung Galaxy S23",
                        Slug = "smartphone-samsung-galaxy-s23",
                        Descricao = "Smartphone Samsung Galaxy S23 256GB, 8GB RAM, Câmera Tripla 50MP",
                        Preco = 3499.99m,
                        Estoque = 25,
                        CategoriaId = catEletronicos.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500",
                        Ativo = true,
                        Destaque = true,
                        EmPromocao = false,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    },
                    new Produto
                    {
                        Nome = "Notebook Dell Inspiron 15",
                        Slug = "notebook-dell-inspiron-15",
                        Descricao = "Notebook Dell Inspiron 15, Intel Core i5, 8GB RAM, SSD 256GB",
                        Preco = 2899.90m,
                        Estoque = 15,
                        CategoriaId = catEletronicos.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500",
                        Ativo = true,
                        Destaque = true,
                        EmPromocao = true,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    }
                });
            }

            // Roupas
            if (catRoupas != null)
            {
                produtos.AddRange(new[]
                {
                    new Produto
                    {
                        Nome = "Camiseta Básica Premium",
                        Slug = "camiseta-basica-premium",
                        Descricao = "Camiseta 100% algodão, disponível em várias cores",
                        Preco = 79.90m,
                        Estoque = 100,
                        CategoriaId = catRoupas.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
                        Ativo = true,
                        Destaque = false,
                        EmPromocao = false,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    },
                    new Produto
                    {
                        Nome = "Jeans Slim Fit",
                        Slug = "jeans-slim-fit",
                        Descricao = "Calça jeans slim fit, modelagem moderna e confortável",
                        Preco = 189.90m,
                        Estoque = 50,
                        CategoriaId = catRoupas.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
                        Ativo = true,
                        Destaque = false,
                        EmPromocao = true,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    }
                });
            }

            // Livros
            if (catLivros != null)
            {
                produtos.Add(new Produto
                {
                    Nome = "Clean Code - Robert C. Martin",
                    Slug = "clean-code-robert-martin",
                    Descricao = "Um guia essencial sobre boas práticas de programação",
                    Preco = 89.90m,
                    Estoque = 30,
                    CategoriaId = catLivros.Id,
                    ImagemPrincipal = "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500",
                    Ativo = true,
                    Destaque = true,
                    EmPromocao = false,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                });
            }

            // Casa e Decoração
            if (catCasa != null)
            {
                produtos.Add(new Produto
                {
                    Nome = "Luminária de Mesa LED",
                    Slug = "luminaria-mesa-led",
                    Descricao = "Luminária de mesa com controle de intensidade e temperatura de cor",
                    Preco = 129.90m,
                    Estoque = 40,
                    CategoriaId = catCasa.Id,
                    ImagemPrincipal = "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",
                    Ativo = true,
                    Destaque = false,
                    EmPromocao = false,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                });
            }

            // Esportes
            if (catEsportes != null)
            {
                produtos.AddRange(new[]
                {
                    new Produto
                    {
                        Nome = "Tapete de Yoga Premium",
                        Slug = "tapete-yoga-premium",
                        Descricao = "Tapete de yoga antiderrapante, 5mm de espessura",
                        Preco = 149.90m,
                        Estoque = 35,
                        CategoriaId = catEsportes.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500",
                        Ativo = true,
                        Destaque = true,
                        EmPromocao = false,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    },
                    new Produto
                    {
                        Nome = "Garrafa Térmica 1L",
                        Slug = "garrafa-termica-1l",
                        Descricao = "Garrafa térmica de aço inoxidável, mantém temperatura por 12h",
                        Preco = 79.90m,
                        Estoque = 60,
                        CategoriaId = catEsportes.Id,
                        ImagemPrincipal = "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500",
                        Ativo = true,
                        Destaque = false,
                        EmPromocao = true,
                        CriadoEm = DateTime.UtcNow,
                        AtualizadoEm = DateTime.UtcNow
                    }
                });
            }

            if (produtos.Count > 0)
            {
                context.Produtos.AddRange(produtos);
                await context.SaveChangesAsync();
                Console.WriteLine($"✅ {produtos.Count} produtos criados");
            }
            else
            {
                Console.WriteLine("⚠️ Nenhum produto foi criado");
            }
        }
    }
}