namespace EcommercApi.DTOs
{
    public class RegistroDto
    {
        public string Email { get; set; } = string.Empty;
        public string Senha { get; set; } = string.Empty;
        public string Nome { get; set; } = string.Empty;
        public string? Telefone { get; set; }
        public string? Endereco { get; set; }
    }

    public class LoginDto
    {
        public string Email { get; set; } = string.Empty;
        public string Senha { get; set; } = string.Empty;
    }

    public class RespostaAutenticacaoDto
    {
        public UsuarioDto Usuario { get; set; } = null!;
        public string Token { get; set; } = string.Empty;
    }

    public class UsuarioDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Nome { get; set; } = string.Empty;
        public string? Telefone { get; set; }
        public string? Endereco { get; set; }
        public bool Ativo { get; set; }
        public string Papel { get; set; } = string.Empty;
        public DateTime CriadoEm { get; set; }
    }
}
