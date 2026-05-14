"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type ProdutoVendido = {
  nome: string;
  quantidade: number;
};

export function GraficoVendas({ data }: { data: ProdutoVendido[] }) {
  if (data.length === 0) {
    return <p className="text-gray-500 text-center py-8">Nenhuma venda hoje ainda.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
        <XAxis type="number" stroke="#A0AEC0" />
        <YAxis type="category" dataKey="nome" stroke="#A0AEC0" width={120} />
        <Tooltip
          cursor={{ fill: "#2D3748" }}
          contentStyle={{ backgroundColor: "#1A202C", border: "none" }}
          formatter={(value) => [`${value} un`, "Vendidos"]}
        />
        <Bar dataKey="quantidade" fill="#38A169" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}