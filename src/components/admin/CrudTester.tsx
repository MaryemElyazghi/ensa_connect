'use client';
import React, { useState } from 'react';

interface TestResult {
    status: string;
    message: string;
    data?: any;
    error?: string;
}

export default function CrudTester() {
    const [activeCollection, setActiveCollection] = useState('users');
    const [operation, setOperation] = useState('read');
    const [result, setResult] = useState<TestResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({});

    const collections = [
        { id: 'users', name: 'Utilisateurs' },
        { id: 'tutoringrequests', name: 'Demandes de Tutorat' },
        { id: 'sessionfeedbacks', name: 'Feedbacks de Session' }
    ];

    const operations = [
        { id: 'read', name: 'Lire (GET)', method: 'GET' },
        { id: 'create', name: 'Créer (POST)', method: 'POST' },
        { id: 'update', name: 'Modifier (PUT)', method: 'PUT' },
        { id: 'delete', name: 'Supprimer (DELETE)', method: 'DELETE' }
    ];

    const getFormFields = () => {
        switch (activeCollection) {
            case 'users':
                if (operation === 'create') {
                    return ['name', 'email', 'password', 'role'];
                } else if (operation === 'update') {
                    return ['_id', 'name', 'role'];
                } else if (operation === 'delete') {
                    return ['id'];
                }
                break;

            case 'tutoringrequests':
                if (operation === 'create') {
                    return ['studentId', 'subject', 'description', 'urgency'];
                } else if (operation === 'update') {
                    return ['_id', 'status', 'subject'];
                } else if (operation === 'delete') {
                    return ['id'];
                }
                break;

            case 'sessionfeedbacks':
                if (operation === 'create') {
                    return ['sessionId', 'studentId', 'tutorId', 'rating', 'comment'];
                } else if (operation === 'update') {
                    return ['_id', 'rating', 'comment'];
                } else if (operation === 'delete') {
                    return ['id'];
                }
                break;
        }
        return [];
    };

    const executeTest = async () => {
        setLoading(true);
        setResult(null);

        try {
            const url = `/api/test-crud/${activeCollection}`;
            const config: RequestInit = {
                method: operations.find(op => op.id === operation)?.method || 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            if (operation === 'create' || operation === 'update') {
                config.body = JSON.stringify(formData);
            } else if (operation === 'delete' && formData.id) {
                const deleteUrl = `${url}?id=${formData.id}`;
                const response = await fetch(deleteUrl, { method: 'DELETE' });
                const data = await response.json();
                setResult(data);
                setLoading(false);
                return;
            }

            const response = await fetch(url, config);
            const data = await response.json();
            setResult(data);
        } catch (error) {
            setResult({
                status: 'error',
                message: 'Erreur de requête',
                error: error.message
            });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h1 className="text-3xl font-bold mb-6 text-center">Testeur CRUD MongoDB</h1>

            {/* Sélection de collection */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Collection :</h3>
                <div className="flex gap-2 flex-wrap">
                    {collections.map(collection => (
                        <button
                            key={collection.id}
                            onClick={() => setActiveCollection(collection.id)}
                            className={`px-4 py-2 rounded ${
                                activeCollection === collection.id
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 hover:bg-gray-300'
                            }`}
                        >
                            {collection.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sélection d'opération */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Opération :</h3>
                <div className="flex gap-2 flex-wrap">
                    {operations.map(op => (
                        <button
                            key={op.id}
                            onClick={() => setOperation(op.id)}
                            className={`px-4 py-2 rounded ${
                                operation === op.id
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-200 hover:bg-gray-300'
                            }`}
                        >
                            {op.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Formulaire de données */}
            {operation !== 'read' && (
                <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Données :</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {getFormFields().map(field => (
                            <div key={field}>
                                <label className="block text-sm font-medium mb-1 capitalize">
                                    {field}:
                                </label>
                                <input
                                    type={field === 'password' ? 'password' : field === 'rating' ? 'number' : 'text'}
                                    placeholder={`Entrez ${field}`}
                                    onChange={(e) => handleInputChange(field, e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    {...(field === 'rating' && { min: 1, max: 5 })}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Bouton d'exécution */}
            <div className="mb-6">
                <button
                    onClick={executeTest}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                    {loading ? 'Exécution...' : `Exécuter ${operations.find(op => op.id === operation)?.name}`}
                </button>
            </div>

            {/* Résultats */}
            {result && (
                <div className={`p-4 rounded-lg ${
                    result.status === 'success'
                        ? 'bg-green-100 border border-green-400'
                        : 'bg-red-100 border border-red-400'
                }`}>
                    <h3 className="font-bold text-lg mb-2">
                        {result.status === 'success' ? '✅ Succès' : '❌ Erreur'}
                    </h3>

                    <p className="mb-3 font-medium">{result.message}</p>

                    {result.data && (
                        <div>
                            <h4 className="font-semibold mb-2">Données :</h4>
                            <pre className="bg-gray-800 text-green-400 p-3 rounded text-sm overflow-auto max-h-60">
                {JSON.stringify(result.data, null, 2)}
              </pre>
                        </div>
                    )}

                    {result.error && (
                        <p className="text-red-600 font-medium">
                            <strong>Erreur :</strong> {result.error}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}