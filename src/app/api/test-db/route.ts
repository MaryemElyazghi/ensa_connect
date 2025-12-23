import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
    try {
        // Test de connexion
        const connection = await dbConnect();

        // Informations de connexion
        const dbInfo = {
            status: 'success',
            message: 'Connexion MongoDB réussie',
            database: mongoose.connection.name,
            readyState: mongoose.connection.readyState,
            host: mongoose.connection.host,
            port: mongoose.connection.port,
        };

        // Test d'une opération simple
        const collections = await mongoose.connection.db.listCollections().toArray();
        dbInfo.collections = collections.map(c => c.name);

        // Test de création/lecture
        const testCollection = mongoose.connection.db.collection('connection_test');
        const testDoc = { timestamp: new Date(), test: true };

        await testCollection.insertOne(testDoc);
        const retrievedDoc = await testCollection.findOne({ test: true });
        await testCollection.deleteOne({ test: true });

        dbInfo.operationTest = retrievedDoc ? 'success' : 'failed';

        return NextResponse.json(dbInfo, { status: 200 });

    } catch (error) {
        console.error('Erreur de test MongoDB:', error);

        return NextResponse.json({
            status: 'error',
            message: 'Échec de connexion MongoDB',
            error: error.message,
            details: {
                code: error.code,
                name: error.name,
            }
        }, { status: 500 });
    }
}