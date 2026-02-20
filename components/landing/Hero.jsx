// components/landing/hero.jsx
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="container py-24 text-center">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Predict Your Future Job Role
      </h2>
      <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
        Use AI to analyze your education, skills, and experience to discover the
        best career path for you.
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <Button size="lg">Get Started</Button>
        <Button size="lg" variant="outline">
          Learn More
        </Button>
      </div>
    </section>
  );
}
