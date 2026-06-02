import type { ProdutoDados } from "../interface/Produto.ts";
import "./Card.css";

interface CartaoProdutoProps {
    produto: ProdutoDados;
}

export function CartaoProduto({ produto }: CartaoProdutoProps) {
    return (
        <div
            className="cartao"
            data-disponivel={String(produto.disponibilidade)}
        >
            <img
                src={produto.imagem}
                alt={`Imagem de ${produto.nome}`}
            />

            <div className="cartao-conteudo">
                <h2>{produto.nome}</h2>
                <p>{produto.descricao}</p>
                <p><strong>Categoria:</strong> {produto.categoria}</p>
                <p><strong>Valor:</strong> R$ {produto.preco.toFixed(2).replace(".", ",")}</p>
                <p>
                    <strong>Status:</strong>{" "}
                    {produto.disponibilidade ? "Disponível" : "Indisponível"}
                </p>
            </div>
        </div>
    );
}