import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const app = express();
app.use(express.json());

let produtos = [
  { id: 1, nome: 'Caneta', preco: 2.5 },
  { id: 2, nome: 'Caderno', preco: 15 },
];
let proximoId = 3;

// =====================================================
// Cada rota tem, logo acima dela, um comentário que
// começa com @openapi. A documentação fica ao lado do código.
// Atenção: o que vem depois de @openapi é YAML, então
// a indentação (os espaços) importa!
// =====================================================

/**
 * @openapi
 * /produtos:
 *   get:
 *     summary: Lista todos os produtos
 *     responses:
 *       200:
 *         description: OK
 */
app.get('/produtos', (req, res) => {
  res.json(produtos);
});

/**
 * @openapi
 * /produtos/{id}:
 *   get:
 *     summary: Busca um produto pelo id
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 *       404:
 *         description: Não encontrado
 */
app.get('/produtos/:id', (req, res) => {
  const produto = produtos.find(p => p.id == req.params.id);
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  res.json(produto);
});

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
app.post('/produtos', (req, res) => {
  const { nome, preco } = req.body;
  const novo = { id: proximoId++, nome, preco };
  produtos.push(novo);
  res.status(201).json(novo);
});

/**
 * @openapi
 * /produtos/{id}:
 *   put:
 *     summary: Atualiza um produto
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           example:
 *             nome: Lápis HB
 *             preco: 2
 *     responses:
 *       200:
 *         description: OK
 *       404:
 *         description: Não encontrado
 */
app.put('/produtos/:id', (req, res) => {
  const produto = produtos.find(p => p.id == req.params.id);
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  produto.nome = req.body.nome;
  produto.preco = req.body.preco;
  res.json(produto);
});

/**
 * @openapi
 * /produtos/{id}:
 *   delete:
 *     summary: Remove um produto
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Removido
 *       404:
 *         description: Não encontrado
 */
app.delete('/produtos/:id', (req, res) => {
  const existe = produtos.some(p => p.id == req.params.id);
  if (!existe) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  produtos = produtos.filter(p => p.id != req.params.id);
  res.status(204).send();
});

// =====================================================
// O swagger-jsdoc lê os comentários @openapi deste
// arquivo e monta a documentação sozinho.
// =====================================================

const documentacao = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'API de Produtos (comentários)', version: '1.0.0' },
  },
  apis: ['./server-comentarios.js'], // em quais arquivos procurar os comentários
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));

app.listen(3000, () => {
  console.log('API rodando em http://localhost:3000');
  console.log('Swagger em  http://localhost:3000/docs');
});
