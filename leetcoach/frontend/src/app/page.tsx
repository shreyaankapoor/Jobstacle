import React from 'react'
import Link from 'next/link'
import { ArrowRight, Code2, Brain, Mic, FlaskConical, Zap, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { IconBrandCodesandbox } from '@tabler/icons-react'
import { TextEffect } from '@/components/ui/text-effect'
import TeamSection from '@/components/Team-Section'
import './animations.css'

const features = [
  {
    icon: Code2,
    title: "Smart Code Editor",
    description: "Multi-language code editor with syntax highlighting, auto-completion, and real-time error detection.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Brain,
    title: "AI Code Coach",
    description: "Get personalized feedback on your code with adjustable harshness — from gentle hints to tough love.",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    icon: Mic,
    title: "Voice Interaction",
    description: "Talk to your AI coach with voice input and get spoken feedback powered by Neuphonic TTS.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: FlaskConical,
    title: "Test Case Runner",
    description: "Run your code against curated test cases with detailed results and execution time analysis.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: Zap,
    title: "Auto-Analysis",
    description: "Submit code and automatically receive AI analysis of your test results with optimization suggestions.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Trophy,
    title: "Problem Library",
    description: "Practice with curated Easy, Medium, and Hard problems across arrays, trees, graphs, and more.",
    gradient: "from-rose-500 to-red-500",
  },
]

export default function HeroSection() {
    return (
        <>
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/70 backdrop-blur-xl border-b border-border/40">
                <div className="container mx-auto flex justify-between items-center py-3 px-6">
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all group-hover:scale-105">
                            <IconBrandCodesandbox className="h-5 w-5 text-white" stroke={1.5} />
                        </div>
                        <span className="text-2xl font-semibold tracking-tight">LeetCoach</span>
                    </Link>
                    <Button
                        asChild
                        size="sm"
                        className="rounded-lg px-5 text-sm bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-sm hover:shadow-md transition-all">
                        <Link href="/dashboard">
                            <span>Start Practice</span>
                            <ArrowRight size={14} className="ml-1" />
                        </Link>
                    </Button>
                </div>
            </header>

            <main className="overflow-hidden bg-background">
                {/* Hero Section */}
                <section className="relative pt-32 pb-20 md:pt-44 md:pb-32">
                    {/* Background decoration */}
                    <div className="absolute inset-0 -z-10">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-br from-indigo-100/40 via-purple-100/30 to-transparent rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-100/30 to-transparent rounded-full blur-3xl" />
                        <div className="absolute top-1/3 right-0 w-[300px] h-[300px] bg-gradient-to-bl from-purple-100/20 to-transparent rounded-full blur-3xl" />
                    </div>

                    <div className="mx-auto max-w-5xl px-6 text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-full px-4 py-1.5 mb-8">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-sm text-indigo-700 font-medium">AI-Powered Interview Coaching</span>
                        </div>

                        <TextEffect
                            preset="fade-in-blur"
                            speedSegment={0.3}
                            as="h1"
                            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] text-foreground">
                            Master Coding Interviews
                        </TextEffect>
                        
                        <h2 className="mt-3 text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] gradient-text">
                            with AI Coaching
                        </h2>

                        <TextEffect
                            per="line"
                            preset="fade-in-blur"
                            speedSegment={0.3}
                            delay={0.5}
                            as="p"
                            className="mx-auto mt-8 max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed">
                            Practice LeetCode problems with real-time AI feedback, voice interactions, and personalized guidance to ace your next technical interview.
                        </TextEffect>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
                            <Button
                                asChild
                                size="lg"
                                className="rounded-xl px-8 text-base h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all">
                                <Link href="/dashboard">
                                    Start Practicing Free
                                    <ArrowRight size={16} className="ml-2" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="rounded-xl px-8 text-base h-12 border-border/60 hover:bg-accent">
                                <Link href="#features">
                                    See Features
                                </Link>
                            </Button>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center justify-center gap-8 mt-14">
                            <div className="text-center">
                                <p className="text-2xl font-bold text-foreground">10+</p>
                                <p className="text-xs text-muted-foreground mt-0.5">Problems</p>
                            </div>
                            <div className="w-px h-8 bg-border" />
                            <div className="text-center">
                                <p className="text-2xl font-bold text-foreground">4</p>
                                <p className="text-xs text-muted-foreground mt-0.5">Languages</p>
                            </div>
                            <div className="w-px h-8 bg-border" />
                            <div className="text-center">
                                <p className="text-2xl font-bold text-foreground">AI</p>
                                <p className="text-xs text-muted-foreground mt-0.5">Voice Coach</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section id="features" className="py-20 md:py-32 bg-muted/30">
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                                Everything you need to
                                <span className="gradient-text"> succeed</span>
                            </h2>
                            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                                A complete coding interview practice platform with intelligent tools designed to accelerate your preparation.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="group relative bg-background rounded-2xl border border-border/60 p-6 hover:shadow-lg hover:border-indigo-200 transition-all duration-300"
                                >
                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                                        <feature.icon size={20} className="text-white" />
                                    </div>
                                    <h3 className="text-base font-semibold text-foreground mb-2">{feature.title}</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 md:py-28">
                    <div className="mx-auto max-w-4xl px-6 text-center">
                        <div className="relative bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700 rounded-3xl px-8 py-16 md:px-16 overflow-hidden">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                            <div className="relative z-10">
                                <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                                    Ready to ace your interview?
                                </h2>
                                <p className="mt-4 text-lg text-indigo-100 max-w-xl mx-auto">
                                    Start practicing with AI-powered coaching today. No signup required.
                                </p>
                                <Button
                                    asChild
                                    size="lg"
                                    className="mt-8 rounded-xl px-8 text-base h-12 bg-white text-indigo-700 hover:bg-indigo-50 shadow-lg">
                                    <Link href="/dashboard">
                                        Launch Practice Session
                                        <ArrowRight size={16} className="ml-2" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Team Section */}
                <section>
                    <TeamSection />
                </section>

                {/* Footer */}
                <footer className="border-t border-border/60 py-8">
                    <div className="mx-auto max-w-6xl px-6 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <IconBrandCodesandbox className="h-3.5 w-3.5 text-white" stroke={1.5} />
                            </div>
                            <span className="text-sm font-medium text-muted-foreground">LeetCoach</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Built with Next.js, Gemini AI & Neuphonic TTS</p>
                    </div>
                </footer>
            </main>
        </>
    )
}
