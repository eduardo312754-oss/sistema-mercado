import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const produtoRouter = createTRPCRouter({
  criar: publicProcedure
    .input(
      z.object({
        nome: z.string().min(1, "Nome obrigatório"),
        codigo: z.string().min(1, "Código obrigatório"),
        preco: z.coerce.number().min(0.01, "Preço inválido"),
        precoCusto: z.coerce.number().min(0, "Preço de custo inválido"),
        quantidade: z.coerce.number().int().min(0, "Quantidade inválida"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const produtoExistente = await ctx.db.produto.findUnique({
        where: { codigo: input.codigo },
      });

      if (produtoExistente) {
        return ctx.db.produto.update({
          where: { codigo: input.codigo },
          data: {
            quantidade: { increment: input.quantidade },
            preco: input.preco,
            precoCusto: input.precoCusto,
            nome: input.nome,
          },
        });
      }

      return ctx.db.produto.create({
        data: input,
      });
    }),

  listar: publicProcedure.query(({ ctx }) => {
    return ctx.db.produto.findMany({
      orderBy: { criadoEm: "desc" },
    });
  }),

  editar: publicProcedure
    .input(
      z.object({
        id: z.coerce.number(),
        nome: z.string().min(1, "Nome obrigatório"),
        codigo: z.string().min(1, "Código obrigatório"),
        preco: z.coerce.number().min(0.01, "Preço inválido"),
        precoCusto: z.coerce.number().min(0, "Preço de custo inválido"),
        quantidade: z.coerce.number().int().min(0, "Quantidade inválida"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const produtoComMesmoCodigo = await ctx.db.produto.findFirst({
        where: {
          codigo: input.codigo,
          NOT: { id: input.id },
        },
      });

      if (produtoComMesmoCodigo) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Já existe outro produto com este código.",
        });
      }

      return ctx.db.produto.update({
        where: { id: input.id },
        data: {
          nome: input.nome,
          codigo: input.codigo,
          preco: input.preco,
          precoCusto: input.precoCusto,
          quantidade: input.quantidade,
        },
      });
    }),

  deletar: publicProcedure
    .input(z.object({ id: z.coerce.number() }))
    .mutation(async ({ ctx, input }) => {
      const vendasComProduto = await ctx.db.itemVenda.count({
        where: { produtoId: input.id },
      });

      if (vendasComProduto > 0) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Não pode deletar produto que já foi vendido. Zere o estoque.",
        });
      }

      return ctx.db.produto.delete({
        where: { id: input.id },
      });
    }),
});