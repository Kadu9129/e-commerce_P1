namespace EcommercApi.DTOs
{
    public class RespostaApi<T>
    {
        public bool Sucesso { get; set; }
        public string Mensagem { get; set; } = string.Empty;
        public T? Dados { get; set; }
        public List<string>? Erros { get; set; }
    }

    public class RespostaPaginada<T>
    {
        public List<T> Resultados { get; set; } = new List<T>();
        public int Total { get; set; }
        public string? Proximo { get; set; }
        public string? Anterior { get; set; }
    }
}
