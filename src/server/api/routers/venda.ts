import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const vendaRouter = createTRPCRouter({
  relatorioHoje: publicProcedure.query(async ({ ctx }) => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);

    const vendas = await ctx.db.venda.findMany({
      where: {
        criadoEm: {
          gte: hoje,
          lt: amanha,
        },
      },
      include: {
        itens: {
          include: {
            produto: true,
          },
        },
      },
    });

    const totalVendido = vendas.reduce((acc, venda) => acc + venda.total, 0);
    const totalVendas = vendas.length;

    const produtosVendidos: Record<string, { nome: string; quantidade: number }> = {};

    vendas.forEach((venda) => {
      venda.itens.forEach((item) => {
        if (!produtosVendidos[item.produtoId]) {
          produtosVendidos[item.produtoId] = {
            nome: item.produto.nome,
            quantidade: 0,
          };
        }
        produtosVendidos[item.produtoId]!.quantidade += item.quantidade;
      });
    });

    const produtosMaisVendidos = Object.values(produtosVendidos)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 5);

    return {
      totalVendido,
      totalVendas,
      produtosMaisVendidos,
    };
  }),
});