"use client";

import { api } from "~/trpc/react";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

const GraficoVendas = dynamic(
  () => import("./grafico").then((mod) => mod.GraficoVendas),
  { 
    ssr: false,
    loading: () => <div className="h-[300px] flex items-center justify-center"><Loader2 className="animate-spin" /></div>
  }
);

export default function VendasPage() {
  const { data, isLoading, error } = api.venda.relatorioHoje.useQuery();

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        Erro: {error.message}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-2" /> Carregando vendas...
      </div>
    );
  }

  const totalVendido = data?.totalVendido ?? 0;
  const totalVendas = data?.totalVendas ?? 0;
  const ticketMedio = totalVendas > 0 ? totalVendido / totalVendas : 0;
  const produtosMaisVendidos = data?.produtosMaisVendidos ?? [];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/admin" className="flex items-center gap-2 mb-6 text-gray-400 hover:text-white">
          <ArrowLeft size={18} /> Voltar pro Admin
        </Link>

        <h1 className="text-3xl font-bold mb-6">Relatório de Vendas - Hoje</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg">
            <p className="text-gray-400 text-sm">Total Vendido</p>
            <p className="text-3xl font-bold text-green-400">
              R$ {totalVendido.toFixed(2).replace(".", ",")}
            </p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <p className="text-gray-400 text-sm">Qtd. de Vendas</p>
            <p className="text-3xl font-bold">{totalVendas}</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <p className="text-gray-400 text-sm">Ticket Médio</p>
            <p className="text-3xl font-bold text-blue-400">
              R$ {ticketMedio.toFixed(2).replace(".", ",")}
            </p>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Top 5 Produtos Vendidos</h2>
          <GraficoVendas data={produtosMaisVendidos} />
        </div>
      </div>
    </div>
  );
}