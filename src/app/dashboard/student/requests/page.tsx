
"use client";
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { TutoringRequest } from '@/lib/types';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { AlertTriangle, CheckCircle2, Clock, Hourglass, MessageSquare, Loader2, AlertCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

const statusMap: Record<TutoringRequest['status'], { label: string; icon: React.ElementType; color: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" | null | undefined }> = {
  pending: { label: "En attente", icon: Hourglass, color: "text-yellow-500", badgeVariant: "secondary" },
  matched: { label: "Confirmée", icon: CheckCircle2, color: "text-green-500", badgeVariant: "default" },
  active: { label: "En cours", icon: Clock, color: "text-blue-500", badgeVariant: "default" },
  completed: { label: "Terminée", icon: CheckCircle2, color: "text-green-700", badgeVariant: "default" },
  cancelled: { label: "Annulée", icon: XCircle, color: "text-red-500", badgeVariant: "destructive" },
};


export default function StudentRequestsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<TutoringRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [requestToCancelId, setRequestToCancelId] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role === 'student') {
      const fetchRequests = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(`/api/tutoring-requests?studentId=${user.id}`, { cache: 'no-cache' });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch tutoring requests');
          }
          const data: TutoringRequest[] = await response.json();
          if (!Array.isArray(data)) {
            throw new Error('Invalid data format received');
          }
          setRequests(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (err) {
          console.error(err);
          setError((err as Error).message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRequests();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  async function handleCancelRequest(id: string) {
    setRequestToCancelId(id);
    setIsCancelConfirmOpen(true);
  }

  async function handleConfirmCancel() {
    if (!requestToCancelId) return;

    setIsLoading(true);
    setIsCancelConfirmOpen(false);
    setError(null);

    try {
      const response = await fetch(`/api/tutoring-requests/${requestToCancelId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'cancelled' }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel tutoring request');
      }

      // Update the local state to reflect the cancellation
      setRequests(prevRequests =>
          prevRequests.map(req =>
              req.id === requestToCancelId ? { ...req, status: 'cancelled' } : req
          )
      );
      toast({ title: "Demande annulée", description: "Votre demande de tutorat a été annulée." });
      setRequestToCancelId(null);
    } catch (err) {
      console.error("Cancellation error:", err);
      setError((err as Error).message);
      toast({ title: "Erreur d'annulation", description: (err as Error).message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }


  if (isLoading && requests.length === 0) { // Show loader only if loading initially
    return (
        <DashboardLayout>
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2">Chargement de vos demandes...</p>
          </div>
        </DashboardLayout>
    );
  }

  if (error) {
    return (
        <DashboardLayout>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erreur de chargement</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </DashboardLayout>
    );
  }

  if (!user || user.role !== 'student') {
    return (
        <DashboardLayout>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Accès non autorisé</AlertTitle>
            <AlertDescription>Cette page est réservée aux étudiants.</AlertDescription>
          </Alert>
        </DashboardLayout>
    );
  }


  return (
      <DashboardLayout>
        <div className="space-y-6">
          <h1 className="font-headline text-3xl font-bold text-foreground">Mes Demandes de Tutorat</h1>

          {requests.length === 0 && !isLoading ? (
              <p className="text-muted-foreground">Vous n'avez pas encore fait de demande de tutorat.</p>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {requests.map(req => {
                  const statusInfo = statusMap[req.status];
                  const StatusIcon = statusInfo.icon;
                  return (
                      <Card key={req.id} className="shadow-md rounded-xl">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-xl">{req.subject}</CardTitle>
                            <Badge variant={statusInfo.badgeVariant} className={`capitalize ${statusInfo.color}`}>
                              <StatusIcon className="h-4 w-4 mr-1.5" />
                              {statusInfo.label}
                            </Badge>
                          </div>
                          <CardDescription>Demandé le: {new Date(req.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <p><span className="font-medium">Niveau:</span> {req.level}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2"><span className="font-medium text-foreground">Description:</span> {req.description}</p>
                          {req.tutorName && <p><span className="font-medium">Tuteur:</span> {req.tutorName}</p>}
                          {req.scheduledTime && <p><span className="font-medium">Session planifiée:</span> {new Date(req.scheduledTime).toLocaleString('fr-FR')}</p>}
                        </CardContent>
                        <CardFooter className="flex justify-end gap-2">
                          {(req.status === 'matched' || req.status === 'active') && req.tutorName && (
                              <Button variant="outline" size="sm" asChild>
                                <Link href={`#`}>
                                  <MessageSquare className="h-4 w-4 mr-1.5" /> Contacter {req.tutorName.split(' ')[0]}
                                </Link>
                              </Button>
                          )}
                          {req.status === 'pending' && (
                              <Button variant="destructive" size="sm" onClick={() => handleCancelRequest(req.id)} disabled={isLoading}>
                                {isLoading && requestToCancelId === req.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                                Annuler la demande
                              </Button>
                          )}
                          {req.status === 'completed' && (
                              <Button variant="default" size="sm" asChild>
                                <Link href={`/session-feedback?session=${req.id}`}>Noter la session</Link>
                              </Button>
                          )}
                          {req.status === 'cancelled' && (
                              <span className="text-sm text-muted-foreground">Demande annulée</span>
                          )}
                        </CardFooter>
                      </Card>
                  );
                })}
              </div>
          )}
          <div className="mt-8">
            <Button asChild>
              <Link href="/dashboard/student/new-request">Faire une nouvelle demande</Link>
            </Button>
          </div>
        </div>
        <AlertDialog open={isCancelConfirmOpen} onOpenChange={setIsCancelConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmer l'annulation ?</AlertDialogTitle>
              <AlertDialogDescription>
                Êtes-vous sûr de vouloir annuler cette demande de tutorat ?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setRequestToCancelId(null)} disabled={isLoading}>Retour</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmCancel} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Confirmer l'annulation
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
  );
}


