import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding NEXUS database...');

  // Seed Canonical Technologies
  const techList = [
    { name: 'PostgreSQL', slug: 'postgresql', category: 'Database' },
    { name: 'Redis', slug: 'redis', category: 'Database' },
    { name: 'NestJS', slug: 'nestjs', category: 'Framework' },
    { name: 'Next.js', slug: 'nextjs', category: 'Framework' },
    { name: 'React', slug: 'react', category: 'Library' },
    { name: 'FastAPI', slug: 'fastapi', category: 'Framework' },
    { name: 'Python', slug: 'python', category: 'Language' },
    { name: 'TypeScript', slug: 'typescript', category: 'Language' },
    { name: 'Docker', slug: 'docker', category: 'DevOps' },
    { name: 'AWS S3', slug: 'aws-s3', category: 'Cloud' },
  ];

  for (const tech of techList) {
    await prisma.technology.upsert({
      where: { slug: tech.slug },
      update: {},
      create: tech,
    });
  }

  // Seed Demo User
  const passwordHash = await bcrypt.hash('password123', 10);
  const demoUser = await prisma.user.upsert({
    where: { email: 'alex.architect@nexus.dev' },
    update: {},
    create: {
      email: 'alex.architect@nexus.dev',
      username: 'alex_architect',
      fullName: 'Alex Mercer',
      passwordHash,
      role: 'USER',
      profile: {
        create: {
          headline: 'Senior Systems Architect & Distributed Systems Engineer',
          bio: 'Building resilient high-concurrency microservices, database engine optimizations, and distributed consensus mechanisms.',
          githubUsername: 'alexmercer-dev',
          websiteUrl: 'https://alexmercer.dev',
        },
      },
    },
  });

  console.log(`Demo User Created: ${demoUser.email}`);

  // Seed Demo Project
  const postgresTech = await prisma.technology.findUnique({ where: { slug: 'postgresql' } });
  const redisTech = await prisma.technology.findUnique({ where: { slug: 'redis' } });

  const project = await prisma.project.create({
    data: {
      userId: demoUser.id,
      title: 'High-Throughput Distributed State Engine',
      tagline: 'Resolved locking deadlocks during peak order transition spikes using Redis Saga pattern.',
      description: 'An enterprise-grade transaction pipeline designed to handle 50,000 requests per second while maintaining strict idempotency across distributed worker nodes.',
      githubUrl: 'https://github.com/alexmercer-dev/distributed-state-engine',
      liveDemoUrl: 'https://demo.state-engine.dev',
      status: 'ANALYZED',
      isPublic: true,
      technologies: {
        create: [
          { technologyId: postgresTech!.id, role: 'Primary Persistence Layer' },
          { technologyId: redisTech!.id, role: 'Distributed Lock Manager' },
        ],
      },
      aiAnalysis: {
        create: {
          status: 'COMPLETED',
          confidenceScore: 0.95,
          reasoning: 'Extensive benchmarks, load testing logs, and code architecture evidence submitted.',
          completedAt: new Date(),
        },
      },
    },
  });

  // Seed Problem Node
  const aiAnalysis = await prisma.aIAnalysis.findUnique({ where: { projectId: project.id } });
  const problem = await prisma.problem.create({
    data: {
      projectId: project.id,
      aiAnalysisId: aiAnalysis!.id,
      statement: 'High database lock latency and deadlock scenarios occurring under concurrent burst traffic.',
      domain: 'Distributed Systems & Database Concurrency',
      difficulty: 4,
      architecturePattern: 'Distributed Saga Pattern with Redis Optimistic Locking',
      summary: 'Re-architected order state machine from synchronous SQL locks to asynchronous event streams with optimistic state transitions.',
      challenges: {
        create: [
          {
            title: 'Inventory Decrement Race Conditions',
            description: 'Multiple worker processes attempting row modification simultaneously resulting in deadlocks.',
            resolution: 'Replaced pessimistic SQL locks with atomic Lua scripts on Redis clusters.',
          },
        ],
      },
    },
  });

  // Seed Inferred Skill
  await prisma.inferredSkill.create({
    data: {
      userId: demoUser.id,
      problemId: problem.id,
      technologyId: postgresTech?.id,
      skillName: 'High-Concurrency Lock Optimization',
      evidenceSummary: 'Demonstrated resolution of database deadlocks by shifting from synchronous locks to asynchronous state streams.',
      confidenceScore: 0.94,
    },
  });

  console.log('NEXUS database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
