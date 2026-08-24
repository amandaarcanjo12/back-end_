#  CoffeeHouse - SPA E-commerce

Um site para gerenciamento de catálogo de produtos, sistema de login, pedidos e interações (curtidas e comentários) em uma cafeteria.

##  Tecnologias Utilizadas

* **Frontend:** HTML5, CSS3, JavaScript
* **Backend:** Node.js com Express
* **Banco de Dados:** PostgreSQL 

##  Funcionalidades

* **Autenticação:** Login de usuários com validação de credenciais.
* **Catálogo de Produtos:** Listagem com suporte a paginação e filtros por categoria (Café, Lanches, Sobremesas)
* **Do Usuário:** Exibição do total de pedidos efetuados e valor acumulado gasto
* **Interações:**
  * Curtir e descurtir produtos em tempo real.
  * Adicionar avaliações/comentários aos produtos.
* **Pedidos:** Registro de novos pedidos com atualização instantânea.

## Estrutura
COFFEE_HOUSE/
├── backend/
│   ├── data/           # Dados do banco/arquivos estáticos de dados
│   ├── db.js           # Conexão e configuração do banco de dados
│   ├── package.json    # Dependências do backend
│   └── server.js       # Servidor principal da API
├── public/
│   ├── img/            # Imagens e ícones da aplicação
│   ├── app.js          # Scripts e interatividade do frontend
│   ├── index.html      # Página principal
│   └── styles.css      # Estilização do projeto
├── .gitignore          # Arquivos ignorados pelo Git
├── package-lock.json
└── README.md
