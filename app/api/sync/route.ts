import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { operation, table, data, mess_code } = body;

    const cookieStore = await import('next/headers').then(m => m.cookies());
    const supabase = createClient(cookieStore);

    let result;

    switch (operation) {
      case 'create':
        result = await supabase
          .from(table)
          .insert({ ...data, mess_code })
          .select();
        break;
      case 'update':
        result = await supabase
          .from(table)
          .update(data)
          .eq('id', data.id)
          .eq('mess_code', mess_code)
          .select();
        break;
      case 'delete':
        result = await supabase
          .from(table)
          .delete()
          .eq('id', data.id)
          .eq('mess_code', mess_code);
        break;
      default:
        return NextResponse.json({ error: 'Invalid operation' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
