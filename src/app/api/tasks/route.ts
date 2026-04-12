import { NextResponse } from 'next/server';
import { addTask } from '@/lib/fileStore';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const task = addTask(body);
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
