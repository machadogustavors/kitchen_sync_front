import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Head from 'next/head';
import Link from 'next/link';
import DashboardLayout from '@/src/components/layouts/DashboardLayout';
import { restaurantsApi } from '@/lib/api/restaurants';
import { usePermissions } from '@/lib/auth/can';
import { toast } from 'sonner';
import { ArrowLeft, Edit2, Save, X } from 'lucide-react';

export default function RestaurantDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const queryClient = useQueryClient();
  const { canManageRestaurants } = usePermissions();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
  });

  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => restaurantsApi.getById(id as string),
    enabled: !!id,
  });

  useEffect(() => {
    if (restaurant) {
      setFormData({
        name: restaurant.name,
        description: restaurant.description,
        address: restaurant.address,
        phone: restaurant.phone,
      });
    }
  }, [restaurant]);

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData) => restaurantsApi.update(id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant', id] });
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      toast.success('Restaurante atualizado com sucesso');
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erro ao atualizar restaurante');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleCancel = () => {
    if (restaurant) {
      setFormData({
        name: restaurant.name,
        description: restaurant.description,
        address: restaurant.address,
        phone: restaurant.phone,
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="bg-white rounded-lg shadow p-6 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!restaurant) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Restaurante não encontrado
          </h3>
          <Link href="/restaurants" className="text-blue-600 hover:text-blue-700">
            Voltar para restaurantes
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head>
        <title>{restaurant.name} - Kitchen Sync</title>
      </Head>

      <div className="max-w-3xl mx-auto space-y-6">

        <div>
          <Link
            href="/restaurants"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para restaurantes
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
              <p className="mt-1 text-sm text-gray-500">
                Detalhes e configurações do restaurante
              </p>
            </div>
            {canManageRestaurants() && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Edit2 className="h-4 w-4" />
                Editar
              </button>
            )}
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Restaurante
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Endereço
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Telefone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                minLength={10}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
              >
                <Save className="h-4 w-4" />
                {updateMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                <X className="h-4 w-4" />
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-lg shadow divide-y divide-gray-200">
            <div className="p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-4">Informações Básicas</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-700">Nome</dt>
                  <dd className="mt-1 text-sm text-gray-900">{restaurant.name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-700">Descrição</dt>
                  <dd className="mt-1 text-sm text-gray-900">{restaurant.description}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-700">Endereço</dt>
                  <dd className="mt-1 text-sm text-gray-900">{restaurant.address}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-700">Telefone</dt>
                  <dd className="mt-1 text-sm text-gray-900">{restaurant.phone}</dd>
                </div>
              </dl>
            </div>

            <div className="p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-4">Informações do Sistema</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-700">ID</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-mono">{restaurant.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-700">Criado em</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(restaurant.createdAt).toLocaleString('pt-BR')}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-700">Última atualização</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(restaurant.updatedAt).toLocaleString('pt-BR')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
