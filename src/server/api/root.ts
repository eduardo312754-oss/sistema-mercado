import { produtoRouter } from "~/server/api/routers/produto";
import { vendaRouter } from "~/server/api/routers/venda"; // ESSA LINHA TEM QUE EXISTIR
import { createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
  produto: produtoRouter,
  venda: vendaRouter, // E ESSA TAMBÉM
});

export type AppRouter = typeof appRouter;