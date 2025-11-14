using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EcommercApi.Models
{
    public class Usuario
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string SenhaHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string Nome { get; set; } = string.Empty;

        [MaxLength(50)]
        public string? Telefone { get; set; }

        public string? Endereco { get; set; }

        public bool Ativo { get; set; } = true;

        [Required]
        [MaxLength(20)]
        public string Papel { get; set; } = "usuario"; // usuario ou admin

        public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

        public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;

        // Navegação
        public virtual ICollection<Pedido> Pedidos { get; set; } = new List<Pedido>();
        public virtual Carrinho? Carrinho { get; set; }
    }
}
