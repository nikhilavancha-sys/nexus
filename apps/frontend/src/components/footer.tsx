export function Footer() {
  return (
    <footer className="border-t border-border/40 py-8 bg-background">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-sm text-gray-400">
        <p>© 2026 NEXUS Problem Intelligence Platform. Built on evidence, not resumes.</p>
        <div className="flex space-x-6 mt-4 md:mt-0">
          <a href="/docs" className="hover:text-primary transition-colors">Architecture Specs</a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">GitHub</a>
        </div>
      </div>
    </footer>
  );
}
