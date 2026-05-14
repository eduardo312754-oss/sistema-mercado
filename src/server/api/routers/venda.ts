import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const vendaRouter = createTRPCRouter({
  // TEU CÓDIGO ATUAL - NÃO MEXI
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

  // NOVO 1: BUSCAR PRODUTO PRO PDV
  buscarProdutoPorCodigo: publicProcedure
   .input(z.object({ codigo: z.string().min(1) }))
   .query(async ({ ctx, input }) => {
      const produto = await ctx.db.produto.findUnique({
        where: { codigo: input.codigo }
      });

      if (!produto) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Produto não encontrado" });
      }
      if (produto.quantidade <= 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Sem estoque" });
      }
      return produto;
    }),

  // NOVO 2: CRIAR VENDA + BAIXA ESTOQUE
  criar: publicProcedure
   .input(z.object({
      itens: z.array(z.object({
        produtoId: z.number(), // Int no teu schema
        quantidade: z.number().int().min(1),
        precoUnit: z.number(), // precoUnit no teu schema
      })),
      valorPago: z.number().min(0),
      desconto: z.number().min(0).default(0),
      formaPagamento: z.string().default("DINHEIRO"),
      usuarioId: z.number().optional(),
    }))
   .mutation(async ({ ctx, input }) => {
      const totalBruto = input.itens.reduce((acc, i) => acc + i.precoUnit * i.quantidade, 0);
      const totalFinal = totalBruto - input.desconto;
      const troco = input.valorPago - totalFinal;

      if (troco < 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Valor pago insuficiente" });
      }

      return await ctx.db.$transaction(async (tx) => {
        // 1. Calcula custo total e valida estoque
        let totalCusto = 0;
        for (const item of input.itens) {
          const p = await tx.produto.findUnique({ where: { id: item.produtoId } });
          if (!p || p.quantidade < item.quantidade) {
            throw new TRPCError({ code: "BAD_REQUEST", message: `Estoque insuficiente: ${p?.nome}` });
          }
          totalCusto += p.precoCusto * item.quantidade;
        }

        // 2. Cria venda
        const venda = await tx.venda.create({
          data: {
            total: totalFinal,
            totalCusto: totalCusto,
            lucro: totalFinal - totalCusto,
            formaPagamento: input.formaPagamento,
            troco: troco,
            usuarioId: input.usuarioId,
            itens: {
              create: input.itens.map(i => ({
                produtoId: i.produtoId,
                quantidade: i.quantidade,
                precoUnit: i.precoUnit,
                precoCusto: 0, // Opcional: buscar do produto
              }))
            }
          }
        });

        // 3. Baixa estoque
        for (const item of input.itens) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data: { quantidade: { decrement: item.quantidade } }
          });
        }

        return venda;
      });
    }),
});