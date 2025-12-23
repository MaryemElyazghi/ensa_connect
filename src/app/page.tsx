
import AppLayout from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Users, MessageSquare, BarChart3, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const features = [
    {
      icon: <Users className="h-10 w-10 text-primary" />,
      title: "Profils Étudiants & Tuteurs",
      description: "Inscrivez-vous facilement et gérez votre profil, que vous soyez étudiant cherchant de l'aide ou tuteur souhaitant partager vos connaissances.",
    },
    {
      icon: <CheckCircle className="h-10 w-10 text-primary" />,
      title: "Matching Automatisé",
      description: "Notre système intelligent vous met en relation avec les tuteurs les plus compatibles en fonction de vos besoins et disponibilités.",
    },
    {
      icon: <MessageSquare className="h-10 w-10 text-primary" />,
      title: "Communication Intégrée",
      description: "Échangez avec votre tuteur ou étudiant directement sur la plateforme pour planifier vos sessions et discuter des sujets.",
    },
    {
      icon: <BarChart3 className="h-10 w-10 text-primary" />,
      title: "Suivi & Feedback",
      description: "Suivez vos progrès, donnez votre avis sur les sessions et contribuez à l'amélioration continue de la plateforme.",
    },
  ];

  return (
      <AppLayout>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          {/* Hero Section */}
          <section className="text-center mb-20 md:mb-32">
            <h1 className="font-headline text-5xl sm:text-6xl md:text-7xl font-bold text-foreground mb-8 leading-tight">
              Bienvenue sur <span className="text-primary">ENSA TUTOLink</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
              Votre plateforme de tutorat académique pour mettre en relation étudiants et tuteurs qualifiés au sein de l'ENSA.
              Boostez votre réussite grâce à l'entraide !
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Button size="lg" className="font-semibold text-lg px-8 py-6 rounded-lg" asChild>
                <Link href="/auth/signup">Commencer <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="font-semibold text-lg px-8 py-6 rounded-lg border-2" asChild>
                <Link href="/auth/signup?role=tutor">Devenir tuteur</Link>
              </Button>
            </div>
          </section>

          {/* Features Section */}
          <section className="mb-20 md:mb-32">
            <h2 className="font-headline text-4xl md:text-5xl font-bold text-foreground text-center mb-16">
              Pourquoi choisir ENSA TUTOLink ?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                  <Card key={index} className="bg-card/80 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-shadow duration-300 rounded-xl p-6">
                    <CardHeader className="items-center text-center">
                      <div className="p-3 bg-primary/10 rounded-full mb-4">{feature.icon}</div>
                      <CardTitle className="font-headline text-2xl">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                      <CardDescription className="text-md text-muted-foreground">{feature.description}</CardDescription>
                    </CardContent>
                  </Card>
              ))}
            </div>
          </section>

          {/* How it Works Section */}
          <section className="mb-20 md:mb-32">
            <h2 className="font-headline text-4xl md:text-5xl font-bold text-foreground text-center mb-16">
              Comment ça marche ?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: "Inscrivez-vous", desc: "Créez votre profil étudiant ou tuteur en quelques minutes.", img: "https://placehold.co/600x400.png", hint: "registration form" },
                { title: "Trouvez un match", desc: "Les étudiants soumettent leurs besoins, les tuteurs sont proposés.", img: "https://placehold.co/600x400.png", hint: "connecting people" },
                { title: "Apprenez & Progressez", desc: "Planifiez vos sessions, collaborez et atteignez vos objectifs.", img: "https://placehold.co/600x400.png", hint: "students learning" }
              ].map((step, index) => (
                  <Card key={index} className="shadow-lg rounded-xl overflow-hidden">
                    <Image src={step.img} alt={step.title} width={600} height={350} className="w-full h-48 object-cover" data-ai-hint={step.hint}/>
                    <CardHeader>
                      <div className="flex items-center mb-2">
                        <span className="bg-primary text-primary-foreground rounded-full h-10 w-10 flex items-center justify-center text-lg font-bold mr-4">{index + 1}</span>
                        <CardTitle className="font-headline text-xl">{step.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{step.desc}</p>
                    </CardContent>
                  </Card>
              ))}
            </div>
          </section>

          {/* Call to Action Section */}
          <section className="bg-gradient-to-r from-primary to-secondary text-primary-foreground p-10 md:p-16 rounded-xl shadow-2xl text-center">
            <h2 className="font-headline text-3xl md:text-4xl font-bold mb-6">
              Prêt à transformer votre parcours académique ?
            </h2>
            <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
              Rejoignez la communauté ENSA TUTOLink dès aujourd'hui et découvrez le pouvoir de l'apprentissage collaboratif.
            </p>
            <Button size="lg" variant="default" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-lg px-10 py-6 rounded-lg" asChild>
              <Link href="/auth/signup">Inscrivez-vous gratuitement</Link>
            </Button>
          </section>
        </div>
      </AppLayout>
  );
}
