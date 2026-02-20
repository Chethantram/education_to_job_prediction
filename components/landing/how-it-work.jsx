// components/landing/how-it-works.jsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  "Enter your education & skills",
  "AI processes your profile",
  "Get predicted job roles",
];

export default function HowItWorks() {
  return (
    <section className="container py-20">
      <h3 className="text-2xl font-semibold text-center mb-10">
        How It Works
      </h3>
      <div className="grid gap-6 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <Card key={step}>
            <CardHeader>
              <CardTitle>Step {i + 1}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              {step}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
