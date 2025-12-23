
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { LogIn, Loader2, User, KeyRound } from "lucide-react";
import { useState } from "react";
import type { User as AppUser } from "@/lib/types"; // Renamed to avoid conflict

const formSchema = z.object({
  email: z.string().email({ message: "Adresse e-mail invalide." }),
  password: z.string().min(1, { message: "Le mot de passe est requis." }),
  role: z.enum(["student", "tutor"], { required_error: "Veuillez sélectionner votre rôle." }),
});

export default function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "student",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la connexion.");
      }

      login(data as AppUser);
      toast({
        title: "Connexion réussie",
        description: `Bienvenue ! Vous êtes connecté en tant que ${values.role === 'student' ? 'étudiant(e)' : 'tuteur/tutrice'}.`,
      });

      if (values.role === 'student') {
        router.push("/dashboard/student");
      } else {
        router.push("/dashboard/tutor");
      }
    } catch (error) {
      toast({
        title: "Erreur de connexion",
        description: (error as Error).message || "Vos identifiants sont incorrects ou une erreur s'est produite. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
      <Card className="w-full max-w-lg mx-auto shadow-xl rounded-xl p-2 sm:p-4">
        <CardHeader className="text-center pt-8 pb-4">
          <CardTitle className="font-headline text-3xl sm:text-4xl">Se connecter</CardTitle>
          <CardDescription className="text-md sm:text-lg text-muted-foreground mt-2">Accédez à votre compte ENSA Connect</CardDescription>
        </CardHeader>
        <CardContent className="p-6 sm:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-md">Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input className="pl-10 py-6 text-md rounded-lg" placeholder="exemple@etu.uae.ac.ma" {...field} disabled={isLoading}/>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-md">Mot de passe</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input className="pl-10 py-6 text-md rounded-lg" type="password" placeholder="••••••••" {...field} disabled={isLoading}/>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                      <FormItem className="space-y-4">
                        <FormLabel className="text-md">Vous êtes :</FormLabel>
                        <FormControl>
                          <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="flex flex-col sm:flex-row sm:space-x-6 space-y-3 sm:space-y-0"
                              disabled={isLoading}
                          >
                            <FormItem className="flex items-center space-x-3 p-3 border rounded-lg data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary transition-all">
                              <FormControl>
                                <RadioGroupItem value="student" />
                              </FormControl>
                              <FormLabel className="font-medium text-md cursor-pointer">Étudiant(e)</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 p-3 border rounded-lg data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary transition-all">
                              <FormControl>
                                <RadioGroupItem value="tutor" />
                              </FormControl>
                              <FormLabel className="font-medium text-md cursor-pointer">Tuteur/Tutrice</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                  )}
              />
              <Button type="submit" className="w-full font-semibold text-lg py-6 rounded-lg" disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <LogIn className="mr-2 h-5 w-5" />
                )}
                {isLoading ? "Connexion..." : "Se connecter"}
              </Button>
            </form>
          </Form>
          <p className="mt-8 text-center text-md text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link href="/auth/signup" className="font-semibold text-primary hover:text-primary/80 hover:underline">
              S'inscrire
            </Link>
          </p>
        </CardContent>
      </Card>
  );
}
