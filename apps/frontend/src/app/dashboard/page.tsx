'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import Link from 'next/link';
import { FolderPlus, Cpu, Search, Sparkles, CheckCircle2, Clock } from 'lucide-react';

export default function DashboardPage() {
  const { data: userProfile, isLoading: userLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await apiClient.get('/users/me');
      return res.data;
    },
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ['my-projects'],
    queryFn: async () => {
      const res = await apiClient.get('/projects/my-projects');
      return res.data;
    },
  });

  if (userLoading || projectsLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-secondary/30 rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 bg-secondary/30 rounded-xl"></div>
          <div className="h-48 bg-secondary/30 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header Banner */}
      <div className="p-8 rounded-2xl border border-border bg-gradient-to-r from-blue-900/20 via-indigo-900/20 to-purple-900/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold">Welcome back, {userProfile?.fullName || 'Architect'}</h1>
          <p className="text-gray-400 mt-1">
            {userProfile?.profile?.headline || 'Manage your projects and AI problem extraction pipelines'}
          </p>
        </div>
        <div className="flex space-x-3">
          <Link
            href="/projects/new"
            className="flex items-center space-x-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2.5 rounded-lg font-semibold transition-colors"
          >
            <FolderPlus className="h-5 w-5" />
            <span>New Project</span>
          </Link>
          <Link
            href="/search"
            className="flex items-center space-x-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border px-4 py-2.5 rounded-lg font-semibold transition-colors"
          >
            <Search className="h-5 w-5" />
            <span>Search Solvers</span>
          </Link>
        </div>
      </div>

      {/* Projects Overview */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <Cpu className="h-6 w-6 text-primary" />
            <span>Submitted Projects & Evidence</span>
          </h2>
          <span className="text-sm text-gray-400">{projects?.length || 0} Total Projects</span>
        </div>

        {projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj: any) => (
              <div
                key={proj.id}
                className="p-6 rounded-xl border border-border bg-secondary/20 hover:border-primary/50 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">{proj.title}</h3>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center space-x-1 ${
                        proj.status === 'ANALYZED'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'
                      }`}
                    >
                      {proj.status === 'ANALYZED' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Analyzed</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3" />
                          <span>Pending Analysis</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2">{proj.tagline}</p>
                </div>

                {proj.problem && (
                  <div className="p-3 rounded-lg bg-background/60 border border-border/50 text-xs space-y-1">
                    <p className="font-semibold text-blue-400">Extracted Problem Statement:</p>
                    <p className="text-gray-300 italic">&quot;{proj.problem.statement}&quot;</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-gray-500">
                    Evidence Files: {proj.evidence?.length || 0}
                  </span>
                  <Link
                    href={`/projects/${proj.id}`}
                    className="text-sm font-semibold text-primary hover:underline flex items-center space-x-1"
                  >
                    <span>View Insights</span>
                    <Sparkles className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-border rounded-xl space-y-4">
            <p className="text-gray-400">No projects submitted yet.</p>
            <Link
              href="/projects/new"
              className="inline-flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold"
            >
              <FolderPlus className="h-4 w-4" />
              <span>Submit Your First Project</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
