import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express'

const app = express();
app.use(cors());
app.use(express.json());
const produtos = [
    { id: 1, nome: 'Produto 1', preco: 10.0 },
    { id: 2, nome: 'Produto 2', preco: 20.0 },
    { id: 3, nome: 'Produto 3', preco: 30.0 }
];

app.get('/produtos', (req, res) => {
    res.json(produtos);
});

app.get('/produtos/:id', (req, res) => {
    const produto = produtos.find((item) => item.id === Number(req.params.id));
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    res.json(produto);
});

app.post('/produtos', (req, res) => {
    const { nome, preco } = req.body;
    if (!nome || typeof preco !== 'number') {
        return res.status(400).json({ erro: 'Informe nome e preço numérico' });
    }

    const produto = {
        id: produtos.length ? Math.max(...produtos.map((item) => item.id)) + 1 : 1,
        nome,
        preco
    };
    produtos.push(produto);
    res.status(201).json(produto);
});

app.put('/produtos/:id', (req, res) => {
    const produto = produtos.find((item) => item.id === Number(req.params.id));
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });

    const { nome, preco } = req.body;
    if (!nome || typeof preco !== 'number') {
        return res.status(400).json({ erro: 'Informe nome e preço numérico' });
    }

    produto.nome = nome;
    produto.preco = preco;
    res.json(produto);
});

app.delete('/produtos/:id', (req, res) => {
    const indice = produtos.findIndex((item) => item.id === Number(req.params.id));
    if (indice === -1) return res.status(404).json({ erro: 'Produto não encontrado' });

    produtos.splice(indice, 1);
    res.status(204).end();
});

const documentacao = {
    openapi: '3.0.0',
    info: {
        title: 'API do GEPROD - Gerenciamento de Produtos',
        version: '1.0.0',
        description: 'API para gerenciamento de produtos'
    },
    servers: [
        {
            url: 'http://localhost:3000',
            description: 'Servidor local'
        }
    ],
    paths: {
        '/produtos': {
            get: {
                summary: 'Lista todos os produtos',
                description: 'Retorna uma lista com todos os produtos cadastrados',
                responses: {
                    '200': {
                        description: 'Lista de produtos',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            id: { type: 'number' },
                                            nome: { type: 'string' },
                                            preco: { type: 'number' }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            post: {
                summary: 'Adiciona um novo produto',
                description: 'Adiciona um novo produto à lista de produtos',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    nome: { type: 'string' },
                                    preco: { type: 'number' }
                                },
                                required: ['nome', 'preco']
                            }
                        }
                    }
                },
                responses: {
                    '201': {
                        description: 'Produto criado com sucesso',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: { type: 'number' },
                                        nome: { type: 'string' },
                                        preco: { type: 'number' }
                                    }
                                }
                            }
                        }
                    },
                    '400': {
                        description: 'Requisição inválida',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        erro: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        '/produtos/{id}': {
            get: {
                summary: 'Busca um produto pelo ID',
                description: 'Retorna um produto específico pelo seu ID',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'number'
                        },
                        description: 'ID do produto a ser buscado'
                    }
                ],
                responses: {
                    '200': {
                        description: 'Produto encontrado',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: { type: 'number' },
                                        nome: { type: 'string' },
                                        preco: { type: 'number' }
                                    }
                                }
                            }
                        }
                    },
                    '404': {
                        description: 'Produto não encontrado',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        erro: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            put: {
                summary: 'Edita os produtos',
                description: 'Atualização de nome e preço dos produtos',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'number'
                        },
                        description: 'ID do produto a ser buscado'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    nome: { type: 'string' },
                                    preco: { type: 'number' }
                                },
                                required: ['nome', 'preco']
                            }
                        }
                    }
                },
                responses: {
                    '201': {
                        description: 'Produto alterado com sucesso',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        id: { type: 'number' },
                                        nome: { type: 'string' },
                                        preco: { type: 'number' }
                                    }
                                }
                            }
                        }
                    },
                    '400': {
                        description: 'Requisição inválida',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        erro: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            delete: {
                summary: 'Deleta um produto pelo ID',
                description: 'Remove um produto específico pelo seu ID',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: {
                            type: 'number'
                        },
                        description: 'ID do produto a ser removido'
                    }
                ],
                responses: {
                    '204': {
                        description: 'Produto removido com sucesso'
                    },
                    '404': {
                        description: 'Produto não encontrado',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        erro: { type: 'string' }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});