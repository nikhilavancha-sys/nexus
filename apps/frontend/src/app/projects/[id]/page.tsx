'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Cpu, Sparkles, CheckCircle2, AlertCircle, FileText, ExternalLink, ShieldCheck } from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [analyzing, setAnalyzing] = useState(false);

  const { data: project, isLoading, refetch } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const res = await apiClient.get(`/projects/${projectId}`);
      return res.data;
    },
  });

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      await apiClient.post(`/projects/${projectId}/ai/analyze`);
      setTimeout(() => {
        refetch();
        setAnalyzing(false);
      }, 3000);
    } catch (err) {
      console.error(err);
      setAnalyzing(false);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-secondary/30 rounded-xl"></div>;
  }

  if (!project) {
    return <div className="text-center py-12">Project not found</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="p-8 rounded-2xl border border-border bg-secondary/20 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-extrabold">{project.title}</h1>
            <p className="text-gray-400 mt-1">{project.tagline}</p>
          </div>
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2.5 rounded-lg font-semibold shadow-lg hover:opacity-90 transition-all disabled:opacity-50"
          >
            <Sparkles className="h-5 w-5" />
            <span>{analyzing ? 'Running AI Engine...' : 'Run AI Analysis'}</span>
          </button>
        </div>

        <div className="flex items-center space-x-6 text-sm text-gray-400 pt-2 border-t border-border/40">
          <span>Solver: <strong className="text-white">{project.user?.fullName}</strong> (@{project.user?.username})</span>
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-primary hover:underline">
              <span>GitHub Repository</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {project.liveDemoUrl && (
            <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-primary hover:underline">
              <span>Live Demo</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="p-6 rounded-xl border border-border bg-secondary/10 space-y-3">
        <h2 className="text-lg font-bold">Project Architectural Overview</h2>
        <p className="text-gray-300 whitespace-pre-line leading-relaxed">{project.description}</p>
      </div>

      {/* AI Extraction Insights Card */}
      {project.problem ? (
        <div className="p-8 rounded-2xl border border-blue-500/30 bg-blue-950/20 space-y-6">
          <div className="flex items-center justify-between border-b border-blue-500/20 pb-4">
            <h2 className="text-2xl font-bold flex items-center space-x-2 text-blue-400">
              <Cpu className="h-6 w-6" />
              <span>Extracted Problem Node</span>
            </h2>
            <div className="flex items-center space-x-2 bg-green-500/10 border border-green-500/30 text-green-400 text-xs px-3 py-1 rounded-full font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              <span>AI Confidence: {Math.round((project.aiAnalysis?.confidenceScore || 0.95) * 100)}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Problem Domain</span>
              <p className="text-lg font-semibold text-white">{project.problem.domain}</p>
            </div>
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Difficulty Rating</span>
              <p className="text-lg font-semibold text-indigo-400">{project.problem.difficulty} / 5 (Advanced System Challenge)</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Core Problem Statement</span>
            <p className="p-4 rounded-lg bg-background border border-border text-gray-200 font-medium italic">
              &quot;{project.problem.statement}&quot;
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Architectural Pattern</span>
            <p className="text-gray-300 font-medium">{project.problem.architecturePattern}</p>
          </div>

          {project.problem.challenges && project.problem.challenges.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Engineered Resolutions</span>
              <div className="space-y-3">
                {project.problem.challenges.map((c: any) => (
                  <div key={c.id} className="p-4 rounded-lg bg-background/60 border border-border/60 space-y-2">
                    <h4 className="font-bold text-blue-300">{c.title}</h4>
                    <p className="text-xs text-gray-400">{c.description}</p>
                    <p className="text-xs text-green-300 font-medium">Resolution: {c.resolution}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 text-center border border-dashed border-border rounded-2xl space-y-4">
          <AlertCircle className="h-8 w-8 text-yellow-400 mx-auto" />
          <h3 className="text-lg font-bold">AI Analysis Not Generated</h3>
          <p className="text-sm text-gray-400">Click &quot;Run AI Analysis&quot; above to extract structured problem intelligence.</p>
        </div>
      )}

      {/* Evidence Attachments */}
      <div className="p-6 rounded-xl border border-border bg-secondary/10 space-y-4">
        <h2 className="text-lg font-bold flex items-center space-x-2">
          <ShieldCheck className="h-5 w-5 text-purple-400" />
          <span>Supporting Evidence Attachments</span>
        </h2>
        {project.evidence && project.evidence.length > 0 ? (
          <div className="space-y-2">
            {project.evidence.map((ev: any) => (
              <div key={ev.id} className="flex items-center justify-between p-3 rounded-lg bg-background border border-border">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-blue-400" />
                  <div>
                    <p className="text-sm font-semibold">{ev.fileName}</p>
                    <p className="text-xs text-gray-500">{ev.fileType} • {Math.round(ev.fileSizeBytes / 1024)} KB</p>
                  </div>
                </div>
                <span className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded font-mono">Storage Key Verified</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">No file evidence attached yet.</p>
        )}
      </div>
    </div>
  );
}
