
"use client";

import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import type { TutoringRequest } from '@/lib/types';
import { AlertCircle, PlusCircle, ListChecks, History, Star, Loader2, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useEffect, useState } from 'react';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<TutoringRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role === 'student') {
      const fetchRequests = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(`/api/tutoring-requests?studentId=${user.id}`);
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch tutoring requests');
          }
          const data: TutoringRequest[] = await response.json();
          setRequests(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (err) {
          console.error(err);
          setError((err as Error).message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRequests();
    } else if (user && user.role !== 'student') {
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'student') {
    return (
        <DashboardLayout>
          <Alert variant="destructive" className="rounded-lg">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Accès non autorisé</AlertTitle>
            <AlertDescription>Cette page est réservée aux étudiants.</AlertDescription>
          </Alert>
        </DashboardLayout>
    );
  }

  if (isLoading) {
    return (
        <DashboardLayout>
          <div className="flex flex-col justify-center items-center h-80 bg-card rounded-lg shadow-md p-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg text-muted-foreground">Chargement de vos données...</p>
          </div>
        </DashboardLayout>
    );
  }

  if (error) {
    return (
        <DashboardLayout>
          <Alert variant="destructive" className="rounded-lg">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erreur de chargement</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </DashboardLayout>
    );
  }

  const upcomingSessions = requests.filter(r => r.status === 'matched' || r.status === 'active');
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const completedSessions = requests.filter(r => r.status === 'completed');

  return (
      <DashboardLayout>
        <div className="space-y-10">
          <section>
            <h1 className="font-headline text-4xl font-bold text-foreground mb-3">Tableau de bord Étudiant</h1>
            <p className="text-xl text-muted-foreground">Bienvenue, {user.name} ! Gérez vos demandes et suivez vos progrès.</p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <Card className="shadow-lg rounded-xl hover:shadow-xl transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-md font-medium">Demandes en attente</CardTitle>
                <ListChecks className="h-6 w-6 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{pendingRequests.length}</div>
                <p className="text-sm text-muted-foreground">
                  {pendingRequests.length > 0 ? "En attente d'un tuteur" : "Aucune demande en attente"}
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-lg rounded-xl hover:shadow-xl transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-md font-medium">Sessions à venir</CardTitle>
                <CalendarDays className="h-6 w-6 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{upcomingSessions.length}</div>
                <p className="text-sm text-muted-foreground">
                  {upcomingSessions.length > 0 ? "Sessions planifiées" : "Aucune session à venir"}
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-lg rounded-xl hover:shadow-xl transition-shadow bg-primary text-primary-foreground p-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Nouvelle demande de tutorat</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-primary-foreground/80 mb-5">Besoin d'aide ? Soumettez une nouvelle demande.</CardDescription>
                <Button variant="secondary" size="lg" asChild className="w-full font-semibold rounded-md bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Link href="/dashboard/student/new-request">
                    <PlusCircle className="mr-2 h-5 w-5" /> Faire une demande
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </section>

          {upcomingSessions.length > 0 && (
              <section>
                <h2 className="font-headline text-3xl font-semibold text-foreground mb-6">Vos prochaines sessions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingSessions.map(req => (
                      <Card key={req.id} className="shadow-md rounded-xl">
                        <CardHeader>
                          <CardTitle className="text-xl">{req.subject}</CardTitle>
                          <CardDescription>Avec {req.tutorName} - Le {req.scheduledTime ? new Date(req.scheduledTime).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Date à confirmer'}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground mb-2">Niveau: {req.level}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2">Description: {req.description}</p>
                        </CardContent>
                        <CardFooter>
                          <Button variant="outline" className="rounded-md border-primary text-primary hover:bg-primary/10" size="sm" asChild>
                            <Link href={`/session-feedback?session=${req.id}`}><Star className="mr-2 h-4 w-4"/>Donner un feedback (après session)</Link>
                          </Button>
                        </CardFooter>
                      </Card>
                  ))}
                </div>
              </section>
          )}

          {completedSessions.length > 0 && (
              <section>
                <h2 className="font-headline text-3xl font-semibold text-foreground mb-6">Historique des sessions</h2>
                <div className="space-y-4">
                  {completedSessions.map(req => (
                      <Card key={req.id} className="shadow-sm rounded-xl">
                        <CardHeader>
                          <CardTitle className="text-xl">{req.subject}</CardTitle>
                          <CardDescription>Session avec {req.tutorName} - Terminée le {req.scheduledTime ? new Date(req.scheduledTime).toLocaleDateString('fr-FR') : 'Date inconnue'}</CardDescription>
                        </CardHeader>
                        <CardFooter className="flex justify-start items-center">
                          <Button variant="outline" className="rounded-md" size="sm" asChild>
                            <Link href={`/session-feedback?session=${req.id}&view=true`}><History className="mr-2 h-4 w-4" />Voir le feedback</Link>
                          </Button>
                        </CardFooter>
                      </Card>
                  ))}
                </div>
              </section>
          )}


          {!isLoading && requests.length === 0 && (
              <Card className="text-center py-16 rounded-xl shadow-lg">
                <CardContent>
                  <Image src="https://placehold.co/300x200.png" alt="No requests" width={300} height={200} className="mx-auto mb-8 rounded-lg" data-ai-hint="empty state illustration"/>
                  <h3 className="text-2xl font-semibold mb-3">Aucune activité pour le moment</h3>
                  <p className="text-muted-foreground mb-6 text-lg">Commencez par faire une demande de tutorat pour trouver de l'aide.</p>
                  <Button size="lg" asChild className="font-semibold rounded-lg">
                    <Link href="/dashboard/student/new-request"><PlusCircle className="mr-2 h-5 w-5" />Nouvelle demande</Link>
                  </Button>
                </CardContent>
              </Card>
          )}
        </div>
      </DashboardLayout>
  );
}
