import Link from 'next/link';
import { ArrowRight, Cpu, Database, Search, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-16 text-center">
      {/* Hero Header */}
      <div className="max-w-4xl space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold">
          <span>Phase 1 Architecture Live</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
          Don&apos;t ask who knows React.{' '}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Ask who has solved your problem.
          </span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
          NEXUS is an AI-powered Problem Intelligence Platform that analyzes projects, extracts verified engineering evidence, and constructs a Problem Graph.
        </p>
        <div className="flex justify-center space-x-4 pt-4">
          <Link
            href="/search"
            className="flex items-center space-x-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-blue-500/20"
          >
            <Search className="h-5 w-5" />
            <span>Search Problem Graph</span>
          </Link>
          <Link
            href="/register"
            className="flex items-center space-x-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border px-6 py-3 rounded-lg font-semibold transition-all"
          >
            <span>Submit Evidence</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl text-left">
        <div className="p-6 rounded-xl border border-border bg-secondary/30 space-y-4">
          <Cpu className="h-8 w-8 text-blue-400" />
          <h3 className="text-xl font-bold">AI Structured Extraction</h3>
          <p className="text-gray-400 text-sm">
            Parses repositories, READMEs, commit histories, and evidence docs into verified problem statements and difficulty metrics.
          </p>
        </div>
        <div className="p-6 rounded-xl border border-border bg-secondary/30 space-y-4">
          <Database className="h-8 w-8 text-indigo-400" />
          <h3 className="text-xl font-bold">Vector Graph & pgvector</h3>
          <p className="text-gray-400 text-sm">
            Stores dense float embeddings in PostgreSQL using HNSW indexes for hybrid semantic distance & keyword matching.
          </p>
        </div>
        <div className="p-6 rounded-xl border border-border bg-secondary/30 space-y-4">
          <ShieldCheck className="h-8 w-8 text-purple-400" />
          <h3 className="text-xl font-bold">Evidence-Backed Skills</h3>
          <p className="text-gray-400 text-sm">
            Skills are inferred strictly from concrete project proof. Unsubstantiated claims are never trusted without evidence.
          </p>
        </div>
      </div>
    </div>
  );
}
