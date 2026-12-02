import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerAutogen from 'swagger-autogen';

const app = express();
app.use(express.json());

// =====================================================
// 1) A API: as mesmas rotas, SEM nenhuma documentação escrita
// =====================================================

let produtos = [
  { id: 1, nome: 'Caneta', preco: 2.5 },
  { id: 2, nome: 'Caderno', preco: 15 },
];
let proximoId = 3;

app.get('/produtos', (req, res) => {
  res.json(produtos);
});

app.get('/produtos/:id', (req, res) => {
  const produto = produtos.find(p => p.id == req.params.id);
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  res.json(produto);
});

app.post('/produtos', (req, res) => {
  const { nome, preco } = req.body;
  const novo = { id: proximoId++, nome, preco };
  produtos.push(novo);
  res.status(201).json(novo);
});

app.put('/produtos/:id', (req, res) => {
  const produto = produtos.find(p => p.id == req.params.id);
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  produto.nome = req.body.nome;
  produto.preco = req.body.preco;
  res.json(produto);
});

app.delete('/produtos/:id', (req, res) => {
  const existe = produtos.some(p => p.id == req.params.id);
  if (!existe) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  produtos = produtos.filter(p => p.id != req.params.id);
  res.status(204).send();
});

// =====================================================
// 2) O swagger-autogen LÊ este arquivo, descobre as rotas
//    sozinho e salva a documentação em swagger-output.json
// =====================================================

const resultado = await swaggerAutogen({ openapi: '3.0.0' })(
  './swagger-output.json',        // onde salvar a documentação gerada
  ['./server-auto.js'],           // quais arquivos ler para achar as rotas
  { info: { title: 'API de Produtos (automática)', version: '1.0.0' } },
);

// =====================================================
// 3) Publicar a documentação gerada na rota /docs
// =====================================================

app.use('/docs', swaggerUi.serve, swaggerUi.setup(resultado.data));

app.listen(3000, () => {
  console.log('API rodando em http://localhost:3000');
  console.log('Swagger em  http://localhost:3000/docs');
});
