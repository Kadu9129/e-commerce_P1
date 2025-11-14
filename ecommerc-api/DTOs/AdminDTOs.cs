namespace EcommercApi.DTOs
{
    // ==================
    // PRODUTO DTOs
    // ==================
    
    public class CriarProdutoDto
    {
        public string Nome { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public decimal Preco { get; set; }
        public int Estoque { get; set; }
        public int CategoriaId { get; set; }
        public string? ImagemPrincipal { get; set; }
        public List<string>? Imagens { get; set; }
        public bool Ativo { get; set; } = true;
        public bool Destaque { get; set; } = false;
        public bool EmPromocao { get; set; } = false;
    }

    public class AtualizarProdutoDto
    {
        public string? Nome { get; set; }
        public string? Slug { get; set; }
        public string? Descricao { get; set; }
        public decimal? Preco { get; set; }
        public int? Estoque { get; set; }
        public int? CategoriaId { get; set; }
        public string? ImagemPrincipal { get; set; }
        public List<string>? Imagens { get; set; }
        public bool? Ativo { get; set; }
        public bool? Destaque { get; set; }
        public bool? EmPromocao { get; set; }
    }

    // ==================
    // CATEGORIA DTOs
    // ==================
    
    public class CriarCategoriaDto
    {
        public string Nome { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? Descricao { get; set; }
        public string? Imagem { get; set; }
        public bool Ativo { get; set; } = true;
    }

    public class AtualizarCategoriaDto
    {
        public string? Nome { get; set; }
        public string? Slug { get; set; }
        public string? Descricao { get; set; }
        public string? Imagem { get; set; }
        public bool? Ativo { get; set; }
    }

    // ==================
    // USUÁRIO DTOs
    // ==================
    
    public class AtualizarUsuarioDto
    {
        public string? Nome { get; set; }
        public string? Telefone { get; set; }
        public string? Endereco { get; set; }
        public bool? Ativo { get; set; }
        public string? Papel { get; set; }
    }

    // ==================
    // OUTROS DTOs ADMIN
    // ==================
    
    public class AlterarStatusDto
    {
        public bool Ativo { get; set; }
    }

    public class AlterarPapelDto
    {
        public string Papel { get; set; } = string.Empty;
    }

    public class AtualizarStatusPedidoDto
    {
        public string Status { get; set; } = string.Empty;
    }
}
