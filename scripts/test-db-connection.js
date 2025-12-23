// Script pour tester la connexion MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

async function testDbConnection() {
    try {
        console.log('🔄 Tentative de connexion à MongoDB...');
        console.log('URI:', MONGODB_URI ? 'Définie ✅' : 'Non définie ❌');

        if (!MONGODB_URI) {
            throw new Error('MONGODB_URI n\'est pas définie dans .env');
        }

        // Connexion avec options
        await mongoose.connect(MONGODB_URI, {
            bufferCommands: false,
            serverSelectionTimeoutMS: 5000, // Timeout de 5 secondes
        });

        console.log('✅ Connexion MongoDB réussie !');
        console.log('Base de données:', mongoose.connection.name);
        console.log('Statut:', mongoose.connection.readyState);

        // Test d'une opération simple
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📁 Collections trouvées:', collections.map(c => c.name));

    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);

        if (error.code === 'ENOTFOUND') {
            console.error('🔍 Vérifiez l\'URL de votre base de données');
        } else if (error.code === 8000) {
            console.error('🔐 Problème d\'authentification - vérifiez vos identifiants');
        }
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Connexion fermée');
        process.exit(0);
    }
}

testDbConnection();