import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#1e1b4b] text-white">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">
          Nazario <span className="text-[#a5b4fc]">Tech</span>
        </h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-8">
          <Link
            className="flex max-w-xs flex-col gap-4 rounded-xl bg-white/10 p-4 hover:bg-white/20"
            href="/admin/produtos"
          >
            <h3 className="text-2xl font-bold">Painel Admin →</h3>
            <div className="text-lg">
              Cadastrar produtos, ver estoque e relatórios de vendas.
            </div>
          </Link>
          <Link
            className="flex max-w-xs flex-col gap-4 rounded-xl bg-white/10 p-4 hover:bg-white/20"
            href="/pdv"
          >
            <h3 className="text-2xl font-bold">PDV</h3>
            <div className="text-lg">
              Frente de caixa pra vender.
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}