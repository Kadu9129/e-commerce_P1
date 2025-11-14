using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EcommercApi.Models
{
    public class Produto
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

        [Required]
        [MaxLength(500)]
        public string DescricaoCurta { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Preco { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal? PrecoOriginal { get; set; }

        [Required]
        public int CategoriaId { get; set; }

        [Required]
        [MaxLength(255)]
        public string Marca { get; set; } = string.Empty;

        public int Estoque { get; set; } = 0;

        [Required]
        public string Imagens { get; set; } = "[]"; // JSON array

        [Required]
        [MaxLength(500)]
        public string ImagemPrincipal { get; set; } = string.Empty;

        public bool Ativo { get; set; } = true;

        public bool Destaque { get; set; } = false;

        public bool EmPromocao { get; set; } = false;

        [Column(TypeName = "decimal(2,1)")]
        public decimal Avaliacao { get; set; } = 0;

        public int NumeroAvaliacoes { get; set; } = 0;

        [Required]
        public string Tags { get; set; } = "[]"; // JSON array

        [Required]
        public string Especificacoes { get; set; } = "{}"; // JSON object

        public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

        public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;

        // Navegação
        [ForeignKey("CategoriaId")]
        public virtual Categoria Categoria { get; set; } = null!;

        public virtual ICollection<ItemCarrinho> ItensCarrinho { get; set; } = new List<ItemCarrinho>();
        public virtual ICollection<ItemPedido> ItensPedido { get; set; } = new List<ItemPedido>();
    }
}
