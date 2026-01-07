import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Shield,
  Lock,
  CheckCircle2,
  Users,
  Clock,
  DollarSign,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Uhakika Pay</h1>
              <p className="text-xs text-muted-foreground">
                Secure Transactions, Verified Deliveries
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <span>Trusted by thousands of users worldwide</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 text-balance">
          Secure Escrow <span className="text-primary">Payments</span> for Every
          Transaction
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
          Buy and sell with confidence. Your funds are protected in secure
          escrow until delivery is confirmed.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/auth/register">
            <Button size="lg" className="text-lg px-8">
              Start Trading Safely
            </Button>
          </Link>
          <Link href="#how-it-works">
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 bg-transparent"
            >
              How It Works
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure Escrow</h3>
            <p className="text-muted-foreground">
              Your funds are safely held in escrow until you confirm delivery of
              goods
            </p>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              Verified Transactions
            </h3>
            <p className="text-muted-foreground">
              Every transaction is tracked and verified for complete
              transparency
            </p>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-warning" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Dispute Resolution</h3>
            <p className="text-muted-foreground">
              Fair dispute resolution system protects both buyers and sellers
            </p>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center mb-12">
          How Uhakika Pay Works
        </h2>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            {
              icon: Users,
              title: "Create Escrow",
              desc: "Buyer creates an escrow agreement with seller",
            },
            {
              icon: DollarSign,
              title: "Fund Escrow",
              desc: "Buyer funds the escrow with secure payment",
            },
            {
              icon: Clock,
              title: "Seller Ships",
              desc: "Seller ships the goods and provides tracking",
            },
            {
              icon: CheckCircle2,
              title: "Release Funds",
              desc: "Buyer confirms receipt and funds are released",
            },
          ].map((step, i) => (
            <div key={i} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mb-4">
                  {i + 1}
                </div>
                <step.icon className="h-8 w-8 text-primary mb-3" />
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <Card className="p-12 text-center bg-primary text-primary-foreground">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Trading Securely?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of users who trust Uhakika Pay for secure
            transactions
          </p>
          <Link href="/auth/register">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Create Free Account
            </Button>
          </Link>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 Uhakika Pay. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
