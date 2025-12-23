// src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import bcrypt from 'bcryptjs';
import type { User } from '@/lib/types';
import type { IUserDocument } from '@/models/User';

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { email, password, role } = body;

    if (!email || !password || !role) {
      return NextResponse.json({ message: 'Email, password, and role are required' }, { status: 400 });
    }

    // Use proper typing for the query result
    const user = await UserModel.findOne({ email, role }).lean() as (IUserDocument & { _id: any }) | null;

    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials or role' }, { status: 401 });
    }

    // Now TypeScript knows user has a password property
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Transform the user object for frontend
    const userForFrontend: User = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
      // Include role-specific fields based on role
      ...(user.role === 'student' && {
        program: (user as any).program || '',
        level: (user as any).level || '',
        difficultSubjects: (user as any).difficultSubjects || [],
      }),
      ...(user.role === 'tutor' && {
        teachableSubjects: (user as any).teachableSubjects || [],
        experience: (user as any).experience || '',
        availability: (user as any).availability || '',
        bio: (user as any).bio || '',
      }),
    };

    return NextResponse.json(userForFrontend, { status: 200 });

  } catch (error) {
    console.error('Login error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return NextResponse.json({ message: 'Server error during login', error: errorMessage }, { status: 500 });
  }
}