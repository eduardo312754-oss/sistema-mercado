"use client";

import { useState, useRef, useEffect } from "react";
import { api } from "~/trpc/react";
import { Trash2, Plus, Minus, Check, X } from "lucide-react";
import Link from "next/link";

type ItemCarrinho = {
  id: string; // UUID só pro React
  produtoId: number; // Int no teu banco
  codigo: string;
  nome: string;
  preco: number;
  quantidade: number;
  estoqueDisponivel: number;
};

export default function PdvPage() {
  const [codigo, setCodigo] = useState("");
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [valorPago, setValorPago] = useState("");
  const [desconto, setDesconto] = useState("");
  const [finalizando, setFinalizando] = useState(false);
  const [erro, setErro] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const buscarProduto = api.venda.buscarProdutoPorCodigo.useQuery(
    { codigo },
    { enabled: false, retry: false }
  );

  const criarVenda = api.venda.criar.useMutation({
    onSuccess: () => {
      alert("VENDA FINALIZADA!");
      setCarrinho([]);
      setValorPago("");
      setDesconto("");
      setErro("");
      setFinalizando(false);
      inputRef.current?.focus();
    },
    onError: (err) => {
      setErro(err.message);
      setFinalizando(false);
    }
  });

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const adicionarProduto = async () => {
    if (!codigo.trim()) return;
    setErro("");

    const result = await buscarProduto.refetch();
    if (result.data) {
      const p = result.data;
      const existe = carrinho.find(i => i.produtoId === p.id);

      if (existe) {
        if (existe.quantidade + 1 > p.quantidade) {
          setErro(`Estoque máximo: ${p.quantidade}`);
          return;
        }
        setCarrinho(carrinho.map(i => i.produtoId === p.id? {...i, quantidade: i.quantidade + 1 } : i));
      } else {
        setCarrinho([...carrinho, {
          id: crypto.randomUUID(),
          produtoId: p.id,
          codigo: p.codigo,
          nome: p.nome,
          preco: p.preco,
          quantidade: 1,
          estoqueDisponivel: p.quantidade // Teu campo é quantidade
        }]);
      }
      setCodigo("");
    } else if (result.error) {
      setErro(result.error.message);
    }
    inputRef.current?.focus();
  };

  const alterarQtd = (id: string, delta: number) => {
    setCarrinho(carrinho.map(i => {
      if (i.id === id) {
        const nova = i.quantidade + delta;
        if (nova <= 0 || nova > i.estoqueDisponivel) {
          if (nova > i.estoqueDisponivel) setErro(`Estoque máximo: ${i.estoqueDisponivel}`);
          return i;
        }
        return {...i, quantidade: nova };
      }
      return i;
    }).filter(i => i.quantidade > 0));
  };

  const remover = (id: string) => setCarrinho(carrinho.filter(i => i.id!== id));

  const totalBruto = carrinho.reduce((acc, i) => acc + i.preco * i.quantidade, 0);
  const desc = parseFloat(desconto) || 0;
  const total = Math.max(0, totalBruto - desc);
  const pago = parseFloat(valorPago) || 0;
  const troco = pago - total;

  const finalizar = () => {
    setErro("");
    if (carrinho.length === 0) return setErro("Carrinho vazio");
    if (pago < total) return setErro("Valor pago insuficiente");

    setFinalizando(true);
    criarVenda.mutate({
      itens: carrinho.map(i => ({
        produtoId: i.produtoId,
        quantidade: i.quantidade,
        precoUnit: i.preco // precoUnit no teu schema
      })),
      valorPago: pago,
      desconto: desc,
      formaPagamento: "DINHEIRO",
    });
  };

  const cancelarVenda = () => {
    setCarrinho([]);
    setValorPago("");
    setDesconto("");
    setErro("");
    setCodigo("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      adicionarProduto();
    }
    if (e.key === "F2") {
      e.preventDefault();
      finalizar();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4" onKeyDown={handleKeyDown}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-3xl font-bold text-emerald-400 hover:text-emerald-300">
              Nazario Tech PDV
            </Link>
            <button
              onClick={cancelarVenda}
              className="bg-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-700 flex items-center gap-2"
            >
              <X size={18} /> CANCELAR F4
            </button>
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <label className="block text-sm mb-2">Código de Barras [Enter]</label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Bipe o produto e aperte Enter"
                className="flex-1 bg-gray-700 px-4 py-3 rounded-lg text-xl"
                autoFocus
              />
              <button
                onClick={adicionarProduto}
                disabled={buscarProduto.isFetching}
                className="bg-emerald-600 px-6 py-3 rounded-lg font-bold hover:bg-emerald-700 disabled:bg-gray-600"
              >
                {buscarProduto.isFetching? "..." : "ADD"}
              </button>
            </div>
            {erro && <p className="text-red-400 mt-2 text-sm">{erro}</p>}
          </div>

          <div className="bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-bold mb-3">Itens: {carrinho.length}</h2>
            {carrinho.length === 0? (
              <p className="text-gray-400 text-center py-12">Nenhum produto no carrinho</p>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {carrinho.map(item => (
                  <div key={item.id} className="bg-gray-700 p-3 rounded-lg flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-bold text-lg">{item.nome}</p>
                      <p className="text-sm text-gray-400">{item.codigo} | Estoque: {item.estoqueDisponivel}</p>
                      <p className="text-emerald-400 font-bold">R$ {item.preco.toFixed(2)} x {item.quantidade} = R$ {(item.preco * item.quantidade).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => alterarQtd(item.id, -1)} className="bg-gray-600 p-2 rounded hover:bg-gray-500"><Minus size={16} /></button>
                      <span className="text-xl font-bold w-10 text-center">{item.quantidade}</span>
                      <button onClick={() => alterarQtd(item.id, 1)} className="bg-gray-600 p-2 rounded hover:bg-gray-500"><Plus size={16} /></button>
                      <button onClick={() => remover(item.id)} className="bg-red-600 p-2 rounded hover:bg-red-700 ml-2"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg h-fit space-y-4">
          <h2 className="text-2xl font-bold">Pagamento</h2>
          <div className="flex justify-between text-lg">
            <span>Subtotal:</span>
            <span>R$ {totalBruto.toFixed(2)}</span>
          </div>
          <div>
            <label className="block text-sm mb-1">Desconto R$</label>
            <input
              type="number"
              step="0.01"
              value={desconto}
              onChange={(e) => setDesconto(e.target.value)}
              className="w-full bg-gray-700 px-3 py-2 rounded text-lg"
              placeholder="0.00"
            />
          </div>
          <div className="border-t border-gray-700 pt-3">
            <div className="flex justify-between text-3xl font-bold text-emerald-400">
              <span>TOTAL:</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1">Valor Recebido R$</label>
            <input
              type="number"
              step="0.01"
              value={valorPago}
              onChange={(e) => setValorPago(e.target.value)}
              className="w-full bg-gray-700 px-3 py-3 rounded text-2xl font-bold"
              placeholder="0.00"
            />
          </div>
          {pago > 0 && (
            <div className={`flex justify-between text-2xl font-bold ${troco >= 0? 'text-blue-400' : 'text-red-400'}`}>
              <span>TROCO:</span>
              <span>R$ {troco.toFixed(2)}</span>
            </div>
          )}
          <button
            onClick={finalizar}
            disabled={finalizando || carrinho.length === 0 || troco < 0}
            className="w-full bg-emerald-600 py-5 rounded-lg font-bold text-xl hover:bg-emerald-700 disabled:bg-gray-600 flex items-center justify-center gap-2"
          >
            {finalizando? "PROCESSANDO..." : <><Check size={24} />FINALIZAR [F2]</>}
          </button>
        </div>
      </div>
    </div>
  );
}