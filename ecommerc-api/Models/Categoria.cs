using System.ComponentModel.DataAnnotations;

namespace EcommercApi.Models
{
    public class Categoria
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(255)]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string Slug { get; set; } = string.Empty;

        [Required]
        public string Descricao { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Imagem { get; set; }

        public bool Ativo { get; set; } = true;

        public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

        public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;

        // Navegação
        public virtual ICollection<Produto> Produtos { get; set; } = new List<Produto>();
    }
}
