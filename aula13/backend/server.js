import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
const app = express();
app.use(cors());
app.use(express.json());
const SECRET_KEY = 'minha_chave_secreta';

app.post('/login', (req, res) => {
    const { user, pass } = req.body;
    if (user == 'admin' && pass == '123') {
        const token = jwt.sign({ user }, SECRET_KEY, { expiresIn: '1m' });
        res.status(200).json({ token });
    } else {
        res.status(401).json({ message: 'Credenciais inválidas' });
    }
});

const autenticarToken = (req, res, next) => {
    const token = req.headers.authorization.split(' ')[1];
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Token inválido' });
    }
}

const clientes = [
    { id: 1, nome: 'Cliente 1', email: 'cliente1@example.com' },
    { id: 2, nome: 'Cliente 2', email: 'cliente2@example.com' },
    { id: 3, nome: 'Cliente 3', email: 'cliente3@example.com' }
];

app.get('/clientes', autenticarToken, (req, res) => {
    res.json(clientes);
});

app.listen(3001, () => {
    console.log('Servidor rodando na porta 3001');
});