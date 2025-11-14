// Barrel exports para services
export { ServicoAutenticacao } from './servico-autenticacao.service';
export { ServicoCarrinho } from './servico-carrinho.service';
export { ServicoProduto } from './servico-produto.service';
export { ServicoPedido, type Pedido, type ItemPedido, type CriarPedidoDto } from './servico-pedido.service';
export { ServicoAdmin } from './servico-admin.service';
export { LocalDataService } from './local-data.service';

// Aliases para compatibilidade com código existente
export { ServicoAutenticacao as AuthService } from './servico-autenticacao.service';
export { ServicoCarrinho as CartService } from './servico-carrinho.service';
export { ServicoProduto as ProductService } from './servico-produto.service';
export { ServicoPedido as OrderService } from './servico-pedido.service';
