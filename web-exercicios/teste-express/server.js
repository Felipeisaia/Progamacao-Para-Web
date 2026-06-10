// 1. Importações
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

// 2. Configuração
const app = express();
app.use(express.json());
app.use(cors());

// 3. Função Principal
async function criarPix(req, res) {
    console.log("--> DADOS RECEBIDOS DO FRONTEND:", req.body);

    const { valor, pedidoId, nome, email, cpf } = req.body;

    if (!valor || !pedidoId || !nome || !email || !cpf) {
        return res.status(400).json({ error: "Todos os campos são obrigatórios." });
    }

    const valorEmCentavos = Math.round(valor * 100);

    try {
        console.log(`Iniciando transação para ${nome}...`);

        // --- CORREÇÃO 1: Nomes dos campos ajustados para o padrão do seu Gateway ---
        const payload = {
            amount: valorEmCentavos,
            description: `Pedido #${pedidoId}`,
            customer: {
                name: nome,
                email: email,
                document: {
                    type: "cpf",
                    number: cpf
                }
            },
            items: [
                {
                    title: `Pedido #${pedidoId}`, // ERA 'name', MUDOU PARA 'title'
                    quantity: 1,
                    unitPrice: valorEmCentavos,   // ERA 'unit_amount', MUDOU PARA 'unitPrice'
                    tangible: false
                }
            ]
        };

        // --- CORREÇÃO 2: URL apontando para Localhost (onde seu Gateway está rodando) ---
        // Se o seu Gateway estiver na porta 3000, use http://localhost:3000
        const GATEWAY_URL = 'https://api.hyperpaybank.com/v1/transactions'; 

        const resposta = await axios.post(GATEWAY_URL, payload, {
            headers: {
                'x-api-key': process.env.HYPEPAY_API_KEY, // Certifique-se que essa chave existe no .env deste projeto
                'Content-Type': 'application/json'
            }
        });

        console.log("✅ Sucesso PIX gerado:", resposta.data.transactionId);

        return res.json({
            qr_code: resposta.data.qr_code,
            transactionId: resposta.data.transactionId
        });

    } catch (error) {
        if (error.response) {
            console.error("❌ Erro do Gateway:", JSON.stringify(error.response.data, null, 2));
            return res.status(error.response.status).json(error.response.data);
        } else if (error.code === 'ECONNREFUSED') {
            console.error("❌ Erro de Conexão: O Gateway parece estar desligado ou na porta errada.");
            return res.status(503).json({ error: "Gateway indisponível." });
        } else {
            console.error("❌ Erro interno:", error.message);
            return res.status(500).send("Erro ao processar pagamento.");
        }
    }
}

app.post('/criar-pix', criarPix);

// --- CORREÇÃO 3: Porta Diferente ---
// Como o Gateway usa a 3000, vamos rodar este cliente na 3001
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => {
    console.log(`🚀 Servidor Cliente rodando na porta ${PORT}`);
});