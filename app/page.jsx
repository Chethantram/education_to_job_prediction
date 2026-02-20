'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, BarChart3, Lock, Zap } from 'lucide-react'
import PublicHeader from '@/components/public-header'
import { Footer } from '@/components/site-footer'

const features = [
  {
    icon: Lock,
    title: 'Secure Auth',
    description: 'Your professional and academic data is protected with enterprise-grade encryption and privacy controls.',
  },
  {
    icon: Zap,
    title: 'Education-Based Prediction',
    description: 'Proprietary ML models trained on thousands of successful career paths from top tier institutions worldwide.',
  },
  {
    icon: BarChart3,
    title: 'Admin Management',
    description: 'Powerful dashboard tools for universities and institutions to track student success metrics and job market trends.',
  },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* <PublicHeader /> */}

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">POWERED BY MACHINE LEARNING</p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              Find the Right Career Path Based on Your Education
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Leverage advanced machine learning to analyze your academic background and discover the job roles where
              you'll excel. Data-driven insights for the modern professional.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button size="lg" className="bg-primary hover:bg-primary/90" asChild>
                <Link href="/predict-job-role">
                  Predict My Job Role
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline">
                How it Works
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 border-2 border-background" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Joined by 12,000+ graduates this month</p>
            </div>
          </div>

          <div className="relative h-96 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center border border-border">
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary text-primary-foreground mb-4 mx-auto">
                <BarChart3 className="h-10 w-10" />
              </div>
              <p className="text-sm text-muted-foreground">AI-Powered Career Insights</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-secondary py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-foreground">
            Tailored for Your Professional Success
          </h2>
          <p className="text-center text-muted-foreground mb-16 max-w-2xl mx-auto">
            Our platform provides the advanced machine learning tools you need to bridge the gap between academic education and a fulfilling professional career.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="bg-background rounded-lg p-6 border border-border">
                  <div className="mb-4 inline-block p-3 bg-blue-50 rounded-lg">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="bg-primary rounded-2xl p-12 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to discover your professional future?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of students and early-career professionals using JobPredict ML to guide their career decisions. Get started for free today.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/predict-job-role">
              Predict My Job Role
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <p className="text-sm text-primary-foreground/80 mt-4">No credit card required • Instant analysis • Free report</p>
        </div>
      </section>

      {/* Footer */}
      <Footer/>
    </main>
  )
}
