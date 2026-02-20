// components/landing/features.jsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    title: "AI-Powered Predictions",
    desc: "Advanced ML models analyze real-world data.",
  },
  {
    title: "Personalized Insights",
    desc: "Tailored career recommendations.",
  },
  {
    title: "Data-Driven Decisions",
    desc: "Make informed choices backed by analytics.",
  },
];

export default function Features() {
  return (
    <section className="container py-20">
      <div className="grid gap-6 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <CardTitle>{f.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              {f.desc}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
