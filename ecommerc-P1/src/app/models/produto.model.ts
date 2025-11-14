export interface Produto {
  id: number;
  nome: string;
  slug: string;
  descricao: string;
  descricaoCurta: string;
  preco: number;
  precoOriginal?: number;
  categoriaId: number;
  categoria?: Categoria;
  marca: string;
  estoque: number;
  imagens: string[];
  imagemPrincipal: string;
  ativo: boolean;
  destaque: boolean;
  emPromocao: boolean;
  avaliacao: number;
  numeroAvaliacoes: number;
  tags: string[];
  especificacoes: { [key: string]: string };
  criadoEm: string;
  atualizadoEm: string;
}

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  descricao: string;
  imagem?: string;
  ativo: boolean;
}

export interface ItemCarrinho {
  id: number;
  produtoId: number;
  nomeProduto: string;
  imagemProduto: string;
  quantidade: number;
  preco: number;
  precoTotal: number;
  // Para compatibilidade com o template
  produto?: Produto;
}

export interface Carrinho {
  id: number;
  usuarioId: number;
  itens: ItemCarrinho[];
  valorTotal: number;
}

export interface ItemPedido {
  id: number;
  produto: Produto;
  quantidade: number;
  preco: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  usuario: number;
  itens: ItemPedido[];
  valorTotal: number;
  status: StatusPedido;
  enderecoEntrega: string;
  criadoEm: string;
  atualizadoEm: string;
}

export enum StatusPedido {
  PENDENTE = 'pendente',
  CONFIRMADO = 'confirmado',
  ENVIADO = 'enviado',
  ENTREGUE = 'entregue',
  CANCELADO = 'cancelado'
}
