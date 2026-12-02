# Aula 14 — Documentando uma API com Swagger

O **Swagger** cria uma página que mostra as rotas da sua API
e deixa você **testar cada uma direto no navegador**, sem Postman e sem frontend.

## Arquivos

```
aula14_exemplo/
├── package.json            → dependências
├── server.js               → jeito 1: documentação num objeto JavaScript
├── server-comentarios.js   → jeito 2: documentação em comentários acima de cada rota
└── server-auto.js          → jeito 3: documentação gerada automaticamente
```

Os três arquivos têm a mesma API. Muda só **quem** escreve a documentação e **onde** ela fica.

---

# Jeito 1: documentação num objeto (`server.js`)

## Passo a passo

### 1. Instalar

```bash
npm init -y
npm install express swagger-ui-express
```

No `package.json`, adicione `"type": "module"` para poder usar `import`.

> Clonou este repositório? Basta rodar `npm install` dentro da pasta.

### 2. Criar a API

A parte **1** do `server.js` é um CRUD comum de produtos (os dados ficam num array):

| Método | Rota            | O que faz |
|--------|-----------------|-----------|
| GET    | `/produtos`     | lista     |
| GET    | `/produtos/:id` | busca um  |
| POST   | `/produtos`     | cadastra  |
| PUT    | `/produtos/:id` | atualiza  |
| DELETE | `/produtos/:id` | remove    |

### 3. Descrever as rotas

A parte **2** é um objeto que descreve as rotas. Cada rota segue a mesma receita:

```js
'/produtos': {                       // a URL
  post: {                            // o método
    summary: 'Cadastra um produto',  // o texto que aparece na tela
    requestBody: {                   // (só POST e PUT) um exemplo do JSON enviado
      content: { 'application/json': { example: { nome: 'Lápis', preco: 1.75 } } },
    },
    responses: { 201: { description: 'Criado' } },  // o que a rota responde
  },
},
```

Nas rotas com `:id`, duas diferenças:
- no Swagger se escreve `{id}`, e não `:id`;
- é preciso avisar que existe esse parâmetro (`parameters`).

### 4. Ligar o Swagger

A parte **3** é uma linha:

```js
app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));
```

Ela quer dizer: "na rota `/docs`, mostre a documentação".

### 5. Rodar e testar

```bash
npm start
```

Abra **http://localhost:3000/docs**. Em seguida:

1. Abra **GET /produtos**, clique em **Try it out** e depois em **Execute**.
2. Faça o mesmo em **POST /produtos** e rode o GET de novo: o produto novo aparece na lista.
3. Teste o **PUT**, o **DELETE** e o **GET /produtos/{id}**, preenchendo o `id`.

---

# Jeito 2: documentação em comentários (`server-comentarios.js`)

No jeito 1, a documentação fica longe das rotas. No jeito 2, ela fica **num comentário logo acima de cada rota**.
Quem altera a rota já vê a documentação ali do lado.

### 1. Instalar mais uma biblioteca

```bash
npm install swagger-jsdoc
```

O **swagger-jsdoc** lê os comentários e monta a documentação.

### 2. Escrever o comentário acima da rota

O comentário começa com `/**` e tem a marca `@openapi`:

```js
/**
 * @openapi
 * /produtos:
 *   post:
 *     summary: Cadastra um produto
 *     requestBody:
 *       content:
 *         application/json:
 *           example:
 *             nome: Lápis
 *             preco: 1.75
 *     responses:
 *       201:
 *         description: Criado
 */
app.post('/produtos', (req, res) => { ... });
```

Compare com o jeito 1: é **a mesma receita** (URL → método → summary → requestBody → responses),
só que escrita em **YAML** em vez de JavaScript:
- não tem `{ }`, nem aspas, nem vírgulas;
- quem diz o que está "dentro" do quê é a **indentação**.

> ⚠️ Cuidado com os espaços! Com um espaço a mais ou a menos, a rota some da tela, mas o servidor continua rodando.
> Se uma rota não aparecer no `/docs`, olhe o **terminal**: lá aparece um `YAMLSyntaxError` dizendo o arquivo e a linha do problema.

### 3. Ligar o Swagger

```js
const documentacao = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'API de Produtos (comentários)', version: '1.0.0' },
  },
  apis: ['./server-comentarios.js'], // em quais arquivos procurar os comentários
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));
```

O `info` continua no código. Só as rotas vão para os comentários.

### 4. Rodar

```bash
npm run start:comentarios
```

Abra **http://localhost:3000/docs**: a tela é igual à do jeito 1.

> Rode um servidor de cada vez, porque todos usam a porta 3000.
> Rode os comandos de dentro da pasta `aula14_exemplo`, já que o caminho em `apis` é relativo a ela.

---

# Jeito 3: documentação automática (`server-auto.js`)

E se ninguém precisasse escrever a documentação? O **swagger-autogen** **lê o código** das rotas
e descobre sozinho o que cada uma faz.

### 1. Instalar

```bash
npm install swagger-autogen
```

### 2. Escrever a API normalmente

As rotas do `server-auto.js` são as mesmas de sempre, **sem nenhum comentário e sem nenhum objeto de documentação**.

### 3. Mandar o swagger-autogen gerar a documentação

```js
const resultado = await swaggerAutogen({ openapi: '3.0.0' })(
  './swagger-output.json',   // onde salvar a documentação gerada
  ['./server-auto.js'],      // quais arquivos ler para achar as rotas
  { info: { title: 'API de Produtos (automática)', version: '1.0.0' } },
);

app.use('/docs', swaggerUi.serve, swaggerUi.setup(resultado.data));
```

Toda vez que o servidor sobe, ele relê as rotas e gera tudo de novo.

### 4. Rodar

```bash
npm run start:auto
```

No terminal aparece `Swagger-autogen: Success ✔`. Abra **http://localhost:3000/docs**.

### 5. O que ele descobriu sozinho?

Abra o arquivo **`swagger-output.json`**, que foi criado na pasta. Ele é igualzinho ao objeto que
escrevemos à mão no jeito 1, só que ninguém escreveu:

| No código                              | Na documentação                        |
|----------------------------------------|----------------------------------------|
| `app.get('/produtos/:id', ...)`        | rota `GET /produtos/{id}` com o parâmetro `id` |
| `const { nome, preco } = req.body`     | um `requestBody` com os campos `nome` e `preco` |
| `res.status(201)`, `res.status(404)`   | as respostas `201` e `404`             |

### 6. O que ele NÃO descobre

- **O texto de cada rota** (`summary`): a tela mostra só o método e a URL.
- **Exemplos de verdade**: os campos aparecem com o valor `"any"`, porque ele não sabe que `preco` é um número.
- **O tipo do `id`**: vira `string`, e não `integer`.

Dá para completar isso com comentários especiais **dentro** da rota, por exemplo:

```js
app.get('/produtos', (req, res) => {
  // #swagger.summary = 'Lista todos os produtos'
  res.json(produtos);
});
```

Mas aí... voltamos a escrever documentação à mão. 🙂

## Qual jeito usar?

|                   | Jeito 1: objeto             | Jeito 2: comentários           | Jeito 3: automático                  |
|-------------------|-----------------------------|--------------------------------|--------------------------------------|
| Quem escreve      | você                        | você                           | o swagger-autogen                    |
| Onde fica a doc   | num bloco separado          | acima de cada rota             | gerada no `swagger-output.json`      |
| Linguagem         | JavaScript                  | YAML                           | nenhuma                              |
| Quando erra       | o Node mostra o erro        | a rota some; aviso no terminal | —                                    |
| Detalhes (textos, exemplos) | completos         | completos                      | genéricos (`"any"`, sem `summary`)   |
| Manter atualizado | mais fácil esquecer         | mais difícil esquecer          | sempre atualizado                    |

Resumo: o automático é ótimo para **começar** a documentação de uma API que já existe. Para ficar boa,
ela ainda precisa de alguém explicando o que cada rota faz.

## Exercício

Adicione o campo `quantidade` ao produto:
1. na API (no POST e no PUT);
2. na documentação (nos `example` do POST e do PUT).

Faça no `server.js` e no `server-comentarios.js` e teste pelo `/docs`.

Depois faça só o item 1 no `server-auto.js` e salve o arquivo (o `--watch` reinicia o servidor): o campo `quantidade`
aparece **sozinho** na documentação. Por quê?
