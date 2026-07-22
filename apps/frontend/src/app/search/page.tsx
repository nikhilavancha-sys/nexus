'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import Link from 'next/link';
import { Search, Cpu, User, Sparkles, Filter, ExternalLink } from 'lucide-react';

export default function SearchPage() {
  const [query, setQuery] = useState('concurrency');
  const [domain, setDomain] = useState('');
  const [activeTab, setActiveTab] = useState<'problems' | 'solvers'>('problems');

  const { data: problemResults, isLoading: problemsLoading } = useQuery({
    queryKey: ['search-problems', query, domain],
    queryFn: async () => {
      const params = new URLSearchParams({ q: query });
      if (domain) params.append('domain', domain);
      const res = await apiClient.get(`/search?${params.toString()}`);
      return res.data;
    },
    enabled: activeTab === 'problems',
  });

  const { data: solverResults, isLoading: solversLoading } = useQuery({
    queryKey: ['search-solvers', query],
    queryFn: async () => {
      const res = await apiClient.get(`/search/solvers?q=${encodeURIComponent(query)}`);
      return res.data;
    },
    enabled: activeTab === 'solvers',
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Search Header */}
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Problem Intelligence Engine
        </h1>
        <p className="text-gray-400 max-w-xl mx-auto">
          Semantic vector search across architectural problems, engineered resolutions, and proven solvers.
        </p>

        {/* Search Bar */}
        <div className="flex items-center space-x-2 max-w-2xl mx-auto bg-secondary/30 p-2 rounded-xl border border-border">
          <Search className="h-5 w-5 text-gray-400 ml-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems (e.g., locking latency, Redis saga pattern, high concurrency)..."
            className="flex-1 bg-transparent border-0 text-white placeholder-gray-500 focus:outline-none text-sm py-1.5"
          />
        </div>

        {/* Tabs */}
        <div className="flex justify-center space-x-4 pt-2">
          <button
            onClick={() => setActiveTab('problems')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center space-x-2 ${
              activeTab === 'problems'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary/40 text-gray-400 hover:text-white'
            }`}
          >
            <Cpu className="h-4 w-4" />
            <span>Problem Graph Nodes</span>
          </button>
          <button
            onClick={() => setActiveTab('solvers')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors flex items-center space-x-2 ${
              activeTab === 'solvers'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary/40 text-gray-400 hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Proven Problem Solvers</span>
          </button>
        </div>
      </div>

      {/* Results Container */}
      {activeTab === 'problems' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>Showing results for &quot;{query}&quot;</span>
            <span>{problemResults?.total || 0} Problems Matched</span>
          </div>

          {problemsLoading ? (
            <div className="animate-pulse h-48 bg-secondary/30 rounded-xl"></div>
          ) : problemResults?.results && problemResults.results.length > 0 ? (
            <div className="space-y-4">
              {problemResults.results.map((item: any) => (
                <div key={item.problemId} className="p-6 rounded-xl border border-border bg-secondary/20 space-y-3 hover:border-primary/40 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/30">
                        {item.domain}
                      </span>
                      <h3 className="text-xl font-bold mt-2 text-white">{item.statement}</h3>
                    </div>
                    <span className="text-xs font-mono bg-purple-500/10 text-purple-400 px-2.5 py-1 rounded-full border border-purple-500/30">
                      Diff: {item.difficulty}/5
                    </span>
                  </div>

                  <p className="text-sm text-gray-300">{item.summary}</p>

                  <div className="flex items-center justify-between pt-3 border-t border-border/40 text-xs text-gray-400">
                    <span>Solver: <strong className="text-white">{item.project?.solver?.fullName}</strong></span>
                    <Link href={`/projects/${item.project?.id}`} className="text-primary hover:underline font-semibold flex items-center space-x-1">
                      <span>View Project Evidence</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-border rounded-xl text-gray-400">
              No matching problems found in vector database.
            </div>
          )}
        </div>
      )}

      {activeTab === 'solvers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>Top Solvers with proven evidence for &quot;{query}&quot;</span>
          </div>

          {solversLoading ? (
            <div className="animate-pulse h-48 bg-secondary/30 rounded-xl"></div>
          ) : solverResults?.solvers && solverResults.solvers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {solverResults.solvers.map((s: any, idx: number) => (
                <div key={idx} className="p-6 rounded-xl border border-border bg-secondary/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                        {s.user?.fullName?.[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{s.user?.fullName}</h3>
                        <p className="text-xs text-gray-400">@{s.user?.username}</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold bg-green-500/10 text-green-400 px-2 py-1 rounded">
                      {Math.round(s.confidenceScore * 100)}% Conf
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-purple-400">Attributed Skill:</p>
                    <p className="text-sm font-semibold">{s.skillName}</p>
                    <p className="text-xs text-gray-400">{s.evidenceSummary}</p>
                  </div>

                  <div className="pt-2 border-t border-border/40 text-xs">
                    <Link href={`/projects/${s.provenInProject?.id}`} className="text-primary hover:underline font-semibold">
                      Proven in: {s.provenInProject?.title}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-border rounded-xl text-gray-400">
              No matching problem solvers found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
