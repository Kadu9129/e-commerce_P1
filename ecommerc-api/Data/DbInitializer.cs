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

            // Verificar se já existem usuários
            if (await context.Usuarios.AnyAsync())
            {
                return; // Banco já foi inicializado
            }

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

            // Salvar usuários
            await context.SaveChangesAsync();

            Console.WriteLine("✅ Usuário admin criado: admin@ecommerce.com / admin123");
            Console.WriteLine("✅ Usuário teste criado: user@teste.com / 123456");
        }
    }
}
