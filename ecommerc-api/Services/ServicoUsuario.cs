using Microsoft.EntityFrameworkCore;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public interface IServicoUsuario
    {
        Task<IEnumerable<Usuario>> ObterTodosUsuariosAsync();
        Task<RespostaApi<Usuario>> AtualizarUsuarioAsync(int id, AtualizarUsuarioDto dto);
        Task<RespostaApi<Usuario>> AlterarStatusAsync(int id, bool ativo);
        Task<RespostaApi<Usuario>> AlterarPapelAsync(int id, string papel);
    }

    public class ServicoUsuario : IServicoUsuario
    {
        private readonly AppDbContext _context;

        public ServicoUsuario(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Usuario>> ObterTodosUsuariosAsync()
        {
            return await _context.Usuarios.ToListAsync();
        }

        public async Task<RespostaApi<Usuario>> AtualizarUsuarioAsync(int id, AtualizarUsuarioDto dto)
        {
            try
            {
                var usuario = await _context.Usuarios.FindAsync(id);
                
                if (usuario == null)
                {
                    return new RespostaApi<Usuario>
                    {
                        Sucesso = false,
                        Mensagem = "Usuário não encontrado"
                    };
                }

                // Atualizar apenas campos fornecidos
                if (dto.Nome != null) usuario.Nome = dto.Nome;
                if (dto.Telefone != null) usuario.Telefone = dto.Telefone;
                if (dto.Endereco != null) usuario.Endereco = dto.Endereco;
                if (dto.Ativo.HasValue) usuario.Ativo = dto.Ativo.Value;
                if (dto.Papel != null) usuario.Papel = dto.Papel;
                
                usuario.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return new RespostaApi<Usuario>
                {
                    Sucesso = true,
                    Mensagem = "Usuário atualizado com sucesso",
                    Dados = usuario
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Usuario>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao atualizar usuário",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Usuario>> AlterarStatusAsync(int id, bool ativo)
        {
            try
            {
                var usuario = await _context.Usuarios.FindAsync(id);
                
                if (usuario == null)
                {
                    return new RespostaApi<Usuario>
                    {
                        Sucesso = false,
                        Mensagem = "Usuário não encontrado"
                    };
                }

                usuario.Ativo = ativo;
                usuario.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return new RespostaApi<Usuario>
                {
                    Sucesso = true,
                    Mensagem = $"Usuário {(ativo ? "ativado" : "desativado")} com sucesso",
                    Dados = usuario
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Usuario>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao alterar status do usuário",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<Usuario>> AlterarPapelAsync(int id, string papel)
        {
            try
            {
                var usuario = await _context.Usuarios.FindAsync(id);
                
                if (usuario == null)
                {
                    return new RespostaApi<Usuario>
                    {
                        Sucesso = false,
                        Mensagem = "Usuário não encontrado"
                    };
                }

                // Validar papel
                if (papel != "admin" && papel != "user" && papel != "usuario")
                {
                    return new RespostaApi<Usuario>
                    {
                        Sucesso = false,
                        Mensagem = "Papel inválido. Use 'admin', 'user' ou 'usuario'"
                    };
                }

                usuario.Papel = papel;
                usuario.AtualizadoEm = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return new RespostaApi<Usuario>
                {
                    Sucesso = true,
                    Mensagem = $"Papel do usuário alterado para {papel} com sucesso",
                    Dados = usuario
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<Usuario>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao alterar papel do usuário",
                    Erros = new List<string> { ex.Message }
                };
            }
        }
    }
}
