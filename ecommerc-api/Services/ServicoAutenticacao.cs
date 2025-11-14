using Microsoft.EntityFrameworkCore;
using BCrypt.Net;
using EcommercApi.Data;
using EcommercApi.Models;
using EcommercApi.DTOs;

namespace EcommercApi.Services
{
    public interface IServicoAutenticacao
    {
        Task<RespostaApi<RespostaAutenticacaoDto>> RegistrarAsync(RegistroDto registroDto);
        Task<RespostaApi<RespostaAutenticacaoDto>> LoginAsync(LoginDto loginDto);
        Task<RespostaApi<UsuarioDto>> ObterUsuarioPorIdAsync(int usuarioId);
    }

    public class ServicoAutenticacao : IServicoAutenticacao
    {
        private readonly AppDbContext _context;
        private readonly IServicoJwt _servicoJwt;

        public ServicoAutenticacao(AppDbContext context, IServicoJwt servicoJwt)
        {
            _context = context;
            _servicoJwt = servicoJwt;
        }

        public async Task<RespostaApi<RespostaAutenticacaoDto>> RegistrarAsync(RegistroDto registroDto)
        {
            try
            {
                // Verificar se email já existe
                if (await _context.Usuarios.AnyAsync(u => u.Email == registroDto.Email))
                {
                    return new RespostaApi<RespostaAutenticacaoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Email já está em uso"
                    };
                }

                // Criar novo usuário
                var usuario = new Usuario
                {
                    Email = registroDto.Email,
                    SenhaHash = BCrypt.Net.BCrypt.HashPassword(registroDto.Senha),
                    Nome = registroDto.Nome,
                    Telefone = registroDto.Telefone,
                    Endereco = registroDto.Endereco,
                    Papel = "usuario",
                    Ativo = true,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                };

                _context.Usuarios.Add(usuario);
                await _context.SaveChangesAsync();

                // Criar carrinho para o usuário
                var carrinho = new Carrinho
                {
                    UsuarioId = usuario.Id,
                    CriadoEm = DateTime.UtcNow,
                    AtualizadoEm = DateTime.UtcNow
                };
                _context.Carrinhos.Add(carrinho);
                await _context.SaveChangesAsync();

                // Gerar token
                var token = _servicoJwt.GerarToken(usuario);

                var usuarioDto = MapearUsuarioParaDto(usuario);

                return new RespostaApi<RespostaAutenticacaoDto>
                {
                    Sucesso = true,
                    Mensagem = "Usuário registrado com sucesso",
                    Dados = new RespostaAutenticacaoDto
                    {
                        Usuario = usuarioDto,
                        Token = token
                    }
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<RespostaAutenticacaoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao registrar usuário",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<RespostaAutenticacaoDto>> LoginAsync(LoginDto loginDto)
        {
            try
            {
                var usuario = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == loginDto.Email);

                if (usuario == null)
                {
                    return new RespostaApi<RespostaAutenticacaoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Credenciais inválidas"
                    };
                }

                if (!usuario.Ativo)
                {
                    return new RespostaApi<RespostaAutenticacaoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Usuário inativo"
                    };
                }

                if (!BCrypt.Net.BCrypt.Verify(loginDto.Senha, usuario.SenhaHash))
                {
                    return new RespostaApi<RespostaAutenticacaoDto>
                    {
                        Sucesso = false,
                        Mensagem = "Credenciais inválidas"
                    };
                }

                var token = _servicoJwt.GerarToken(usuario);
                var usuarioDto = MapearUsuarioParaDto(usuario);

                return new RespostaApi<RespostaAutenticacaoDto>
                {
                    Sucesso = true,
                    Mensagem = "Login realizado com sucesso",
                    Dados = new RespostaAutenticacaoDto
                    {
                        Usuario = usuarioDto,
                        Token = token
                    }
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<RespostaAutenticacaoDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao fazer login",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        public async Task<RespostaApi<UsuarioDto>> ObterUsuarioPorIdAsync(int usuarioId)
        {
            try
            {
                var usuario = await _context.Usuarios.FindAsync(usuarioId);

                if (usuario == null)
                {
                    return new RespostaApi<UsuarioDto>
                    {
                        Sucesso = false,
                        Mensagem = "Usuário não encontrado"
                    };
                }

                return new RespostaApi<UsuarioDto>
                {
                    Sucesso = true,
                    Dados = MapearUsuarioParaDto(usuario)
                };
            }
            catch (Exception ex)
            {
                return new RespostaApi<UsuarioDto>
                {
                    Sucesso = false,
                    Mensagem = "Erro ao buscar usuário",
                    Erros = new List<string> { ex.Message }
                };
            }
        }

        private UsuarioDto MapearUsuarioParaDto(Usuario usuario)
        {
            return new UsuarioDto
            {
                Id = usuario.Id,
                Email = usuario.Email,
                Nome = usuario.Nome,
                Telefone = usuario.Telefone,
                Endereco = usuario.Endereco,
                Ativo = usuario.Ativo,
                Papel = usuario.Papel,
                CriadoEm = usuario.CriadoEm
            };
        }
    }
}
