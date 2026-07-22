'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { User, Award, ShieldCheck, Github, Globe } from 'lucide-react';

export default function ProfilePage() {
  const { data: userProfile, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await apiClient.get('/users/me');
      return res.data;
    },
  });

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-secondary/30 rounded-xl"></div>;
  }

  if (!userProfile) {
    return <div className="text-center py-12">User profile not found. Please log in.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="p-8 rounded-2xl border border-border bg-secondary/20 flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
        <div className="h-20 w-20 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary text-2xl font-bold">
          {userProfile.fullName?.[0] || 'U'}
        </div>
        <div className="space-y-1 flex-1">
          <h1 className="text-3xl font-extrabold">{userProfile.fullName}</h1>
          <p className="text-sm text-gray-400">@{userProfile.username} • {userProfile.email}</p>
          <p className="text-base text-gray-300 pt-1">{userProfile.profile?.headline || 'Systems Architect'}</p>
        </div>
        <div className="flex space-x-3 text-sm">
          {userProfile.profile?.githubUsername && (
            <a
              href={`https://github.com/${userProfile.profile.githubUsername}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 p-2 rounded-lg bg-background border border-border text-gray-300 hover:text-white"
            >
              <Github className="h-4 w-4" />
              <span>GitHub</span>
            </a>
          )}
          {userProfile.profile?.websiteUrl && (
            <a
              href={userProfile.profile.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1 p-2 rounded-lg bg-background border border-border text-gray-300 hover:text-white"
            >
              <Globe className="h-4 w-4" />
              <span>Website</span>
            </a>
          )}
        </div>
      </div>

      {/* Bio */}
      {userProfile.profile?.bio && (
        <div className="p-6 rounded-xl border border-border bg-secondary/10 space-y-2">
          <h2 className="text-lg font-bold flex items-center space-x-2">
            <User className="h-5 w-5 text-primary" />
            <span>Developer Bio</span>
          </h2>
          <p className="text-gray-300 leading-relaxed">{userProfile.profile.bio}</p>
        </div>
      )}

      {/* Inferred Verified Skills */}
      <div className="p-8 rounded-2xl border border-purple-500/30 bg-purple-950/10 space-y-6">
        <div className="flex items-center justify-between border-b border-purple-500/20 pb-4">
          <h2 className="text-2xl font-bold flex items-center space-x-2 text-purple-400">
            <ShieldCheck className="h-6 w-6" />
            <span>AI-Verified Inferred Skills</span>
          </h2>
          <span className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full font-semibold">
            Evidence-Backed Graph
          </span>
        </div>

        {userProfile.inferredSkills && userProfile.inferredSkills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userProfile.inferredSkills.map((skill: any) => (
              <div key={skill.id} className="p-4 rounded-xl bg-background border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white flex items-center space-x-1.5">
                    <Award className="h-4 w-4 text-purple-400" />
                    <span>{skill.skillName}</span>
                  </h3>
                  <span className="text-xs font-mono font-semibold bg-green-500/10 text-green-400 px-2 py-0.5 rounded">
                    Score: {Math.round(skill.confidenceScore * 100)}%
                  </span>
                </div>
                <p className="text-xs text-gray-400">{skill.evidenceSummary}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">No inferred skills recorded yet. Submit a project and run AI analysis.</p>
        )}
      </div>
    </div>
  );
}
