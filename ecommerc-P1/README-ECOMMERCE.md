# E-commerce Angular

Uma aplicação moderna de e-commerce desenvolvida com Angular 19+ e TypeScript, criada com as melhores práticas de desenvolvimento frontend.

## 🚀 Tecnologias Utilizadas

- **Angular 19+** - Framework principal
- **TypeScript** - Linguagem de programação
- **Standalone Components** - Arquitetura moderna do Angular
- **Reactive Forms** - Formulários reativos
- **HTTP Client** - Comunicação com APIs
- **CSS3** - Estilização moderna com gradientes e animações

## 🏗️ Arquitetura do Projeto

```
src/
├── app/
│   ├── core/                 # Serviços essenciais
│   │   ├── services/         # Serviços de autenticação, produtos e carrinho
│   │   ├── guards/           # Guards de rota (futuro)
│   │   └── interceptors/     # Interceptors HTTP (futuro)
│   ├── features/             # Módulos por funcionalidade
│   │   ├── auth/             # Login e registro
│   │   ├── cart/             # Carrinho de compras
│   │   ├── home/             # Página inicial
│   │   └── products/         # Catálogo de produtos
│   ├── models/               # Interfaces TypeScript
│   ├── shared/               # Componentes compartilhados
│   │   └── components/       # Header, footer, etc.
│   └── utils/                # Utilitários
└── assets/                   # Recursos estáticos
```

## 📋 Funcionalidades Implementadas

### ✅ Autenticação
- **Login de usuário** com validação
- **Registro de usuário** com validação
- **Gerenciamento de sessão** com JWT
- **Logout** automático

### ✅ Catálogo de Produtos
- **Listagem de produtos** com paginação
- **Filtros por categoria** e preço
- **Busca por nome** de produto
- **Visualização em grid** responsivo

### ✅ Carrinho de Compras
- **Adicionar produtos** ao carrinho
- **Gerenciar quantidades** dos itens
- **Remover produtos** do carrinho
- **Cálculo automático** do total

### ✅ Navegação
- **Header dinâmico** com menu do usuário
- **Contador do carrinho** em tempo real
- **Roteamento** entre páginas
- **Design responsivo** para mobile

## 🎨 Design e UX

- **Interface moderna** com gradientes e animações
- **Design responsivo** para todos os dispositivos
- **Feedback visual** em todas as interações
- **Estados de loading** e tratamento de erros
- **Cores consistentes** e tipografia elegante

## 🛠️ Como Executar

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Executar em desenvolvimento:**
   ```bash
   ng serve
   # ou
   npm start
   ```

3. **Abrir no navegador:**
   ```
   http://localhost:4200
   ```

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
ng serve                 # Servidor de desenvolvimento
ng build                 # Build para produção
ng test                  # Executar testes
ng lint                  # Verificar código

# Criar componentes
ng generate component nome-do-componente
ng generate service nome-do-servico
ng generate guard nome-do-guard
```

## 📡 Integração com Backend

O projeto está preparado para integração com APIs REST. Os serviços estão configurados para:

- **Base URL configurável** nos environments
- **Interceptors HTTP** para autenticação
- **Tratamento de erros** padronizado
- **Tipagem completa** das respostas da API

### Configuração da API:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api' // URL do seu backend
};
```

## 🎯 Próximos Passos

### 🔜 Funcionalidades Pendentes:
- **Página de detalhes** do produto
- **Histórico de pedidos** do usuário
- **Perfil do usuário** editável
- **Checkout** e pagamento
- **Sistema de avaliações** de produtos

### 🔒 Segurança:
- **Guards de autenticação** para rotas protegidas
- **Interceptors** para tokens JWT
- **Validação** de formulários mais robusta
- **Sanitização** de dados de entrada

### 🚀 Performance:
- **Lazy loading** de módulos
- **OnPush change detection** strategy
- **Otimização de imagens**
- **Caching** de requisições

## 📱 Responsividade

O projeto foi desenvolvido com **mobile-first** approach:

- **Breakpoints:** 768px, 1024px, 1200px
- **Grid system** flexível
- **Componentes adaptativos**
- **Navegação mobile** otimizada

## 🎨 Personalização

### Cores Principais:
- **Primary:** `#667eea` (azul)
- **Secondary:** `#764ba2` (roxo)
- **Success:** `#27ae60` (verde)
- **Danger:** `#e74c3c` (vermelho)

### Fontes:
- **Principal:** Segoe UI, sans-serif
- **Tamanhos:** 12px, 14px, 16px, 18px, 24px, 32px

## 🤝 Contribuição

Para contribuir com o projeto:

1. **Fork** o repositório
2. **Crie uma branch** para sua feature
3. **Commit** suas mudanças
4. **Push** para a branch
5. **Abra um Pull Request**

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

**Desenvolvido com ❤️ usando Angular e TypeScript**