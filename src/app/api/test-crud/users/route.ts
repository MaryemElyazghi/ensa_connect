import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Test CRUD pour la collection Users
export async function GET() {
    try {
        await dbConnect();
        const users = await mongoose.connection.db.collection('users').find({}).limit(10).toArray();

        return NextResponse.json({
            status: 'success',
            message: 'Lecture utilisateurs réussie',
            count: users.length,
            data: users.map(user => ({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
                // Masquer le mot de passe
                hasPassword: !!user.password
            }))
        });
    } catch (error) {
        return NextResponse.json({
            status: 'error',
            message: error.message
        }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        await dbConnect();
        const body = await request.json();

        // Validation des données
        const { name, email, password, role = 'student' } = body;

        if (!name || !email || !password) {
            return NextResponse.json({
                status: 'error',
                message: 'Champs requis: name, email, password'
            }, { status: 400 });
        }

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await mongoose.connection.db.collection('users').findOne({ email });
        if (existingUser) {
            return NextResponse.json({
                status: 'error',
                message: 'Un utilisateur avec cet email existe déjà'
            }, { status: 400 });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 12);

        // Créer l'utilisateur de test
        const testUser = {
            name,
            email,
            password: hashedPassword,
            role,
            avatar: 'https://via.placeholder.com/150',
            createdAt: new Date(),
            updatedAt: new Date(),
            // Champs spécifiques selon le rôle
            ...(role === 'student' ? {
                program: 'Test Program',
                level: 'L1',
                difficultSubjects: ['Mathématiques']
            } : {
                teachableSubjects: ['Informatique'],
                experience: 'Débutant',
                availability: ['Lundi 9h-12h'],
                biography: 'Tuteur de test'
            })
        };

        const result = await mongoose.connection.db.collection('users').insertOne(testUser);

        return NextResponse.json({
            status: 'success',
            message: 'Utilisateur créé avec succès',
            data: {
                _id: result.insertedId,
                name,
                email,
                role
            }
        });
    } catch (error) {
        return NextResponse.json({
            status: 'error',
            message: error.message
        }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    try {
        await dbConnect();
        const body = await request.json();
        const { _id, ...updateData } = body;

        if (!_id) {
            return NextResponse.json({
                status: 'error',
                message: 'ID utilisateur requis'
            }, { status: 400 });
        }

        // Supprimer les champs sensibles des mises à jour
        delete updateData.password;
        delete updateData.email;

        updateData.updatedAt = new Date();

        const result = await mongoose.connection.db.collection('users').updateOne(
            { _id: new mongoose.Types.ObjectId(_id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            return NextResponse.json({
                status: 'error',
                message: 'Utilisateur non trouvé'
            }, { status: 404 });
        }

        return NextResponse.json({
            status: 'success',
            message: 'Utilisateur mis à jour avec succès',
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        return NextResponse.json({
            status: 'error',
            message: error.message
        }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const _id = searchParams.get('id');

        if (!_id) {
            return NextResponse.json({
                status: 'error',
                message: 'ID utilisateur requis'
            }, { status: 400 });
        }

        const result = await mongoose.connection.db.collection('users').deleteOne({
            _id: new mongoose.Types.ObjectId(_id)
        });

        if (result.deletedCount === 0) {
            return NextResponse.json({
                status: 'error',
                message: 'Utilisateur non trouvé'
            }, { status: 404 });
        }

        return NextResponse.json({
            status: 'success',
            message: 'Utilisateur supprimé avec succès',
            deletedCount: result.deletedCount
        });
    } catch (error) {
        return NextResponse.json({
            status: 'error',
            message: error.message
        }, { status: 500 });
    }
}