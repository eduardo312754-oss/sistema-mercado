"use client";

import { api } from "~/trpc/react";
import { useState } from "react";
import { Loader2, Pencil, Trash2, Plus, X, ArrowLeft } from "lucide-react";
import { type Produto } from "@prisma/client";
import Link from "next/link";

export default function ProdutosPage() {
  const [editando, setEditando] = useState<Produto | null>(null);
  const [modalCriar, setModalCriar] = useState(false);
  
  const utils = api.useUtils();
  const { data: produtos, isLoading } = api.produto.listar.useQuery();

  const criarProduto = api.produto.criar.useMutation({
    onSuccess: async () => {
      await utils.produto.listar.invalidate();
      setModalCriar(false);
    },
    onError: (err) => alert(`Erro ao criar: ${err.message}`),
  });

  const editarProduto = api.produto.editar.useMutation({
    onSuccess: async () => {
      await utils.produto.listar.invalidate();
      setEditando(null);
    },
    onError: (err) => alert(`Erro ao editar: ${err.message}`),
  });

  const deletarProduto = api.produto.deletar.useMutation({
    onSuccess: async () => {
      await utils.produto.listar.invalidate();
    },
    onError: (err) => alert(`Erro ao deletar: ${err.message}`),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>, id?: number) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      nome: formData.get("nome") as string,
      codigo: formData.get("codigo") as string,
      preco: formData.get("preco") as string,
      precoCusto: formData.get("precoCusto") as string,
      quantidade: formData.get("quantidade") as string,
    };

    if (id) {
      editarProduto.mutate({ id, ...data });
    } else {
      criarProduto.mutate(data);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-2" /> Carregando produtos...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/admin" className="flex items-center gap-2 mb-6 text-gray-400 hover:text-white">
          <ArrowLeft size={18} /> Voltar pro Admin
        </Link>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Produtos</h1>
          <button
            onClick={() => setModalCriar(true)}
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg flex items-center gap-2 font-bold"
          >
            <Plus size={18} /> Novo Produto
          </button>
        </div>

        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="text-left p-4">Código</th>
                <th className="text-left p-4">Nome</th>
                <th className="text-left p-4">Preço</th>
                <th className="text-left p-4">Custo</th>
                <th className="text-left p-4">Estoque</th>
                <th className="text-right p-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos?.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-gray-500">
                    Nenhum produto cadastrado ainda.
                  </td>
                </tr>
              )}
              {produtos?.map((p) => (
                <tr key={p.id} className="border-t border-gray-700 hover:bg-gray-750">
                  <td className="p-4 font-mono">{p.codigo}</td>
                  <td className="p-4 font-bold">{p.nome}</td>
                  <td className="p-4 text-green-400">
                    R$ {(p.preco ?? 0).toFixed(2).replace(".", ",")}
                  </td>
                  <td className="p-4 text-gray-400">
                    R$ {(p.precoCusto ?? 0).toFixed(2).replace(".", ",")}
                  </td>
                  <td className="p-4">{p.quantidade ?? 0} un</td>
                  <td className="p-4 flex justify-end gap-2">
                    <button
                      onClick={() => setEditando(p)}
                      className="p-2 hover:bg-gray-700 rounded"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Deletar ${p.nome}?`)) {
                          deletarProduto.mutate({ id: p.id });
                        }
                      }}
                      className="p-2 hover:bg-red-900 rounded text-red-400"
                      title="Deletar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL EDITAR */}
      {editando && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Editar Produto</h2>
              <button onClick={() => setEditando(null)} className="hover:bg-gray-700 p-1 rounded">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => handleSubmit(e, editando.id)} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400">Código</label>
                <input
                  name="codigo"
                  defaultValue={editando.codigo}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Nome</label>
                <input
                  name="nome"
                  defaultValue={editando.nome}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Preço Venda</label>
                <input
                  name="preco"
                  type="number"
                  step="0.01"
                  defaultValue={editando.preco}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Preço Custo</label>
                <input
                  name="precoCusto"
                  type="number"
                  step="0.01"
                  defaultValue={editando.precoCusto}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Quantidade em Estoque</label>
                <input
                  name="quantidade"
                  type="number"
                  defaultValue={editando.quantidade}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={editarProduto.isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded font-bold disabled:opacity-50"
              >
                {editarProduto.isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={16} /> Salvando...
                  </span>
                ) : (
                  "Salvar Alterações"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CRIAR */}
      {modalCriar && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Novo Produto</h2>
              <button onClick={() => setModalCriar(false)} className="hover:bg-gray-700 p-1 rounded">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => handleSubmit(e)} className="space-y-4">
              <div>
                <label className="text-sm text-gray-400">Código</label>
                <input name="codigo" className="w-full bg-gray-700 p-2 rounded mt-1" required />
              </div>
              <div>
                <label className="text-sm text-gray-400">Nome</label>
                <input name="nome" className="w-full bg-gray-700 p-2 rounded mt-1" required />
              </div>
              <div>
                <label className="text-sm text-gray-400">Preço Venda</label>
                <input
                  name="preco"
                  type="number"
                  step="0.01"
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Preço Custo</label>
                <input
                  name="precoCusto"
                  type="number"
                  step="0.01"
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Quantidade Inicial</label>
                <input
                  name="quantidade"
                  type="number"
                  defaultValue={0}
                  className="w-full bg-gray-700 p-2 rounded mt-1"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={criarProduto.isLoading}
                className="w-full bg-green-600 hover:bg-green-700 p-2 rounded font-bold disabled:opacity-50"
              >
                {criarProduto.isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={16} /> Criando...
                  </span>
                ) : (
                  "Criar Produto"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}