import { NextRequest, NextResponse } from 'next/server';
import * as customerPersistence from '@/lib/persistence/customers';
import { requireAdmin } from "@/lib/admin-auth";
import { safeError } from "@/lib/safe-error";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { customers, source } = await customerPersistence.listCustomers();
    return NextResponse.json({ success: true, customers, count: customers.length, source });
  } catch (error) {
    console.error('Error fetching customers:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { customer, source } = await customerPersistence.createCustomer(body);
    return NextResponse.json({ success: true, customer, source }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create customer';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing customer id' }, { status: 400 });
    }
    const result = await customerPersistence.updateCustomer(Number(id), updates);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, customer: result.customer, source: result.source });
  } catch (error) {
    console.error('Error updating customer:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
    }
    const ok = await customerPersistence.deleteCustomer(Number(id));
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Customer deleted' });
  } catch (error) {
    console.error('Error deleting customer:', safeError(error));
    return NextResponse.json({ success: false, error: 'Failed to delete customer' }, { status: 500 });
  }
}
