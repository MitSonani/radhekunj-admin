import type { Metadata } from 'next';
import { CustomerDetailView } from '@/components/customers';

export const metadata: Metadata = {
  title: 'Customer Details',
};

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerDetailView key={id} customerId={id} />;
}

