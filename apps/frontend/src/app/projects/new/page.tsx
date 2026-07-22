'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { FolderPlus, Upload, Github, Globe } from 'lucide-react';

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Project
      const res = await apiClient.post('/projects', {
        title,
        tagline,
        description,
        githubUrl,
        liveDemoUrl,
        isPublic,
      });

      const projectId = res.data.id;

      // 2. Upload Evidence File if present
      if (file) {
        const uploadUrlRes = await apiClient.post(`/projects/${projectId}/evidence/upload-url`, {
          fileName: file.name,
          fileType: file.type || 'application/pdf',
        });

        const { uploadUrl, storageKey } = uploadUrlRes.data;

        // PUT to S3
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type || 'application/pdf' },
          body: file,
        });

        // Confirm upload
        await apiClient.post(`/projects/${projectId}/evidence`, {
          fileName: file.name,
          fileType: file.type || 'application/pdf',
          fileSizeBytes: file.size,
          storageKey,
        });
      }

      router.push(`/projects/${projectId}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold flex items-center space-x-2">
          <FolderPlus className="h-7 w-7 text-primary" />
          <span>Submit Project & Evidence</span>
        </h1>
        <p className="text-gray-400">
          Provide project metadata, GitHub repository links, and architectural evidence for AI problem extraction.
        </p>
      </div>

      {error && (
        <div className="p-3 text-sm bg-red-500/10 border border-red-500/30 text-red-400 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-secondary/20 p-8 rounded-xl border border-border">
        <div>
          <label className="block text-sm font-medium mb-1">Project Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-md bg-background border border-border focus:outline-none focus:border-primary"
            placeholder="Distributed State Machine Engine"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Tagline (Core Impact)</label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            required
            className="w-full px-4 py-2 rounded-md bg-background border border-border focus:outline-none focus:border-primary"
            placeholder="Resolved transaction lock contention under 50,000 req/sec burst traffic."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Detailed Technical Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={5}
            className="w-full px-4 py-2 rounded-md bg-background border border-border focus:outline-none focus:border-primary"
            placeholder="Describe the architectural challenge, concurrency bottlenecks, database choices, and trade-offs made during development..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 flex items-center space-x-1">
              <Github className="h-4 w-4" />
              <span>GitHub Repository URL</span>
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full px-4 py-2 rounded-md bg-background border border-border focus:outline-none focus:border-primary"
              placeholder="https://github.com/alexmercer/distributed-engine"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 flex items-center space-x-1">
              <Globe className="h-4 w-4" />
              <span>Live Demo URL</span>
            </label>
            <input
              type="url"
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              className="w-full px-4 py-2 rounded-md bg-background border border-border focus:outline-none focus:border-primary"
              placeholder="https://demo.state-engine.dev"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 flex items-center space-x-1">
            <Upload className="h-4 w-4" />
            <span>Attach Evidence File (PDF, Specs, Benchmarks)</span>
          </label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="rounded bg-background border-border text-primary focus:ring-primary"
          />
          <label htmlFor="isPublic" className="text-sm font-medium">
            Make project public on Problem Graph & Solver Discovery
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Creating Project & Storage Key...' : 'Submit Project for AI Analysis'}
        </button>
      </form>
    </div>
  );
}
