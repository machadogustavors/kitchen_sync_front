import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Head from 'next/head';
import DashboardLayout from '@/src/components/layouts/DashboardLayout';
import { inventoryApi } from '@/lib/api/inventory';
import { Plus, Search, TrendingUp, TrendingDown, AlertTriangle, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePermissions } from '@/lib/auth/can';

const inventorySchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  quantity: z.number().min(0, 'Quantidade deve ser positiva'),
  unit: z.string().min(1, 'Unidade é obrigatória'),
  minThreshold: z.number().min(0, 'Limite deve ser positivo'),
  fifoEnabled: z.boolean(),
  batchCode: z.string().optional().or(z.literal('')),
  expiresAt: z.string().optional().or(z.literal('')),
});

type InventoryForm = z.infer<typeof inventorySchema>;

export default function InventoryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { canManageInventory } = usePermissions();
  const queryClient = useQueryClient();
  const restaurantId = session?.user?.restaurantId;

  useEffect(() => {
    if (session && !canManageInventory()) {
      toast.error('Você não tem permissão para acessar esta página');
      router.replace('/dashboard');
    }
  }, [session, canManageInventory, router]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [adjustModal, setAdjustModal] = useState<{ id: string; name: string; type: 'increase' | 'decrease' } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(0);

  const { data: inventory, isLoading } = useQuery({
    queryKey: ['inventory', restaurantId],
    queryFn: () => inventoryApi.list(restaurantId!),
    enabled: !!restaurantId,
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<InventoryForm>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      fifoEnabled: false,
      minThreshold: 10,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: InventoryForm) => inventoryApi.register(restaurantId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('Item adicionado ao estoque');
      setShowModal(false);
      reset();
    },
    onError: () => {
      toast.error('Erro ao adicionar item');
    },
  });

  const increaseMutation = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      inventoryApi.increase(restaurantId!, id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('Estoque aumentado');
      setAdjustModal(null);
      setAdjustAmount(0);
    },
    onError: () => {
      toast.error('Erro ao aumentar estoque');
    },
  });

  const decreaseMutation = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      inventoryApi.decrease(restaurantId!, id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('Estoque reduzido');
      setAdjustModal(null);
      setAdjustAmount(0);
    },
    onError: () => {
      toast.error('Erro ao reduzir estoque');
    },
  });

  const filteredInventory = inventory?.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = inventory?.filter((item) => item.quantity <= item.minThreshold);

  const onSubmit = (data: InventoryForm) => {
    createMutation.mutate(data);
  };

  const handleAdjust = () => {
    if (!adjustModal || adjustAmount <= 0) return;

    if (adjustModal.type === 'increase') {
      increaseMutation.mutate({ id: adjustModal.id, amount: adjustAmount });
    } else {
      decreaseMutation.mutate({ id: adjustModal.id, amount: adjustAmount });
    }
  };

  return (
    <DashboardLayout>
      <Head>
        <title>Estoque - Kitchen Sync</title>
      </Head>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Controle de Estoque</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gerencie o inventário do restaurante
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="h-5 w-5" />
            Adicionar Item
          </button>
        </div>

        {lowStockItems && lowStockItems.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <p className="text-sm font-medium text-yellow-800">
                {lowStockItems.length} {lowStockItems.length === 1 ? 'item está' : 'itens estão'} com estoque baixo
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded animate-pulse"></div>
              ))}
            </div>
          ) : filteredInventory && filteredInventory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Unidade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Limite Mínimo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInventory.map((item) => {
                    const isLowStock = item.quantity <= item.minThreshold;
                    return (
                      <tr key={item.id} className={isLowStock ? 'bg-yellow-50' : 'hover:bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                            {item.batchCode && (
                              <div className="text-xs text-gray-500">Lote: {item.batchCode}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-semibold ${isLowStock ? 'text-yellow-700' : 'text-gray-900'}`}>
                            {item.quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.unit}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.minThreshold}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isLowStock ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                              <AlertTriangle className="h-3 w-3" />
                              Estoque baixo
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              Normal
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setAdjustModal({ id: item.id, name: item.name, type: 'increase' })}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                              title="Aumentar estoque"
                            >
                              <TrendingUp className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setAdjustModal({ id: item.id, name: item.name, type: 'decrease' })}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              title="Reduzir estoque"
                            >
                              <TrendingDown className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum item no estoque</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comece adicionando itens ao inventário.
              </p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setShowModal(false)}
            ></div>

            <div className="relative inline-block w-full max-w-lg p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Adicionar Item ao Estoque
              </h3>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                  <input
                    {...register('name')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade *</label>
                    <input
                      {...register('quantity', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unidade *</label>
                    <input
                      {...register('unit')}
                      placeholder="kg, un, L"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {errors.unit && <p className="mt-1 text-sm text-red-600">{errors.unit.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Limite Mínimo</label>
                  <input
                    {...register('minThreshold', { valueAsNumber: true })}
                    type="number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Código do Lote</label>
                  <input
                    {...register('batchCode')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Validade</label>
                  <input
                    {...register('expiresAt')}
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input {...register('fifoEnabled')} type="checkbox" className="w-4 h-4" />
                    <span className="text-sm font-medium text-gray-700">Habilitar FIFO (Primeiro que entra, primeiro que sai)</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {createMutation.isPending ? 'Adicionando...' : 'Adicionar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {adjustModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setAdjustModal(null)}
            ></div>

            <div className="relative inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {adjustModal.type === 'increase' ? 'Aumentar' : 'Reduzir'} Estoque
              </h3>
              <p className="text-sm text-gray-600 mb-4">{adjustModal.name}</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(parseFloat(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAdjust}
                    disabled={adjustAmount <= 0 || increaseMutation.isPending || decreaseMutation.isPending}
                    className={`flex-1 py-2 px-4 text-white rounded-lg disabled:opacity-50 transition ${
                      adjustModal.type === 'increase'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {increaseMutation.isPending || decreaseMutation.isPending
                      ? 'Processando...'
                      : adjustModal.type === 'increase'
                      ? 'Aumentar'
                      : 'Reduzir'}
                  </button>
                  <button
                    onClick={() => setAdjustModal(null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
