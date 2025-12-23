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
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Loader2, User, KeyRound, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import type { User as AppUser } from "@/lib/types";

const formSchema = z.object({
    name: z.string().min(2, { message: "Le nom doit contenir au moins 2 caractères." }),
    email: z.string().email({ message: "Adresse e-mail invalide." }),
    password: z.string().min(6, { message: "Le mot de passe doit contenir au moins 6 caractères." }),
    confirmPassword: z.string(),
    role: z.enum(["student", "tutor"], { required_error: "Veuillez sélectionner votre rôle." }),
}).refine(data => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
});

export default function SignupForm() {
    const { login } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const searchParams = useSearchParams();
    const initialRole = searchParams.get('role') === 'tutor' ? 'tutor' : 'student';
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            role: initialRole,
        },
    });

    useEffect(() => {
        form.setValue('role', initialRole);
    }, [initialRole, form]);

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: values.name,
                    email: values.email,
                    password: values.password,
                    role: values.role,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Erreur lors de l'inscription.");
            }

            login(data as AppUser);
            toast({
                title: "Inscription réussie !",
                description: `Bienvenue sur ENSA Connect, ${values.name} ! Votre compte a été créé.`,
            });
            router.push("/profile");
        } catch (error) {
            toast({
                title: "Erreur d'inscription",
                description: (error as Error).message || "Une erreur s'est produite. Veuillez réessayer.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Card className="w-full max-w-lg mx-auto shadow-xl rounded-xl p-2 sm:p-4">
            <CardHeader className="text-center pt-8 pb-4">
                <CardTitle className="font-headline text-3xl sm:text-4xl">Créer un compte</CardTitle>
                <CardDescription className="text-md sm:text-lg text-muted-foreground mt-2">Rejoignez ENSA Connect et commencez votre parcours.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-8">
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-7"
                        autoComplete="off"
                        noValidate
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-md">Nom complet</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input
                                                className="pl-10 py-6 text-md rounded-lg"
                                                placeholder="Votre nom et prénom"
                                                autoComplete="off"
                                                autoCorrect="off"
                                                autoCapitalize="off"
                                                spellCheck="false"
                                                data-lpignore="true"
                                                {...field}
                                                disabled={isLoading}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-md">Email</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input
                                                className="pl-10 py-6 text-md rounded-lg"
                                                placeholder="exemple@etu.uae.ac.ma"
                                                type="email"
                                                autoComplete="off"
                                                autoCorrect="off"
                                                autoCapitalize="off"
                                                spellCheck="false"
                                                data-lpignore="true"
                                                data-form-type="other"
                                                {...field}
                                                disabled={isLoading}
                                            />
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
                                            <Input
                                                className="pl-10 py-6 text-md rounded-lg"
                                                type="password"
                                                placeholder="••••••••"
                                                autoComplete="new-password"
                                                data-lpignore="true"
                                                data-form-type="other"
                                                {...field}
                                                disabled={isLoading}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-md">Confirmer le mot de passe</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                            <Input
                                                className="pl-10 py-6 text-md rounded-lg"
                                                type="password"
                                                placeholder="••••••••"
                                                autoComplete="new-password"
                                                data-lpignore="true"
                                                data-form-type="other"
                                                {...field}
                                                disabled={isLoading}
                                            />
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
                                    <FormLabel className="text-md">Je souhaite m'inscrire en tant que :</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            value={field.value}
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
                                <UserPlus className="mr-2 h-5 w-5" />
                            )}
                            {isLoading ? "Inscription..." : "S'inscrire"}
                        </Button>
                    </form>
                </Form>
                <p className="mt-8 text-center text-md text-muted-foreground">
                    Déjà un compte ?{" "}
                    <Link href="/auth/login" className="font-semibold text-primary hover:text-primary/80 hover:underline">
                        Se connecter
                    </Link>
                </p>
            </CardContent>
        </Card>
    );
}