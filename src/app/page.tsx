import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Music2, Users, FileMusic, PieChart, Calendar, CheckCircle2 } from 'lucide-react';

export default async function HomePage() {
  const session = await getSession();

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Music2 className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold">TrackFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-6">
          The Release Workspace for
          <br />
          <span className="text-primary">AI-Native Artists</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Manage tracks, versions, collaborators, splits, and release metadata in one place.
          Your system of record from creation to release.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Button size="lg" asChild>
            <Link href="/signup">Start Free</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything you need to release music
        </h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={FileMusic}
            title="Track Management"
            description="Organize projects and tracks with status workflows from idea to release."
          />
          <FeatureCard
            icon={Users}
            title="Collaborators"
            description="Add artists, producers, engineers, and songwriters to your tracks."
          />
          <FeatureCard
            icon={PieChart}
            title="Split Sheets"
            description="Manage master and composition splits with approval workflows."
          />
          <FeatureCard
            icon={CheckCircle2}
            title="Version Control"
            description="Upload files with automatic versioning and track version history."
          />
          <FeatureCard
            icon={Calendar}
            title="Release Planning"
            description="Track release metadata, readiness checklists, and upcoming dates."
          />
          <FeatureCard
            icon={Music2}
            title="Export Packets"
            description="Export complete release packets with metadata, credits, and splits."
          />
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="bg-primary/5 rounded-3xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to streamline your releases?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join artists and labels using TrackFlow to manage their music.
          </p>
          <Button size="lg" asChild>
            <Link href="/signup">Get Started Free</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Music2 className="h-4 w-4 text-primary" />
            </div>
            <span className="font-semibold">TrackFlow</span>
          </div>
          <p className="text-sm">
            &copy; {new Date().getFullYear()} TrackFlow. Built for independent artists.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-xl border bg-white shadow-sm">
      <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
