import Link from "next/link";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">Painel Admin - NazarioTech</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <Link href="/admin/produtos">
            <div className="bg-gray-800 hover:bg-gray-700 p-8 rounded-lg text-center cursor-pointer transition">
              <h2 className="text-2xl font-bold mb-2">Produtos</h2>
              <p className="text-gray-400">Cadastrar e gerenciar estoque</p>
            </div>
          </Link>

          <Link href="/admin/vendas">
            <div className="bg-green-800 hover:bg-green-700 p-8 rounded-lg text-center cursor-pointer transition">
              <h2 className="text-2xl font-bold mb-2">Vendas</h2>
              <p className="text-gray-400">PDV e relatórios do dia</p>
            </div>
          </Link>

        </div>
      </div>
    </div>
  );
}