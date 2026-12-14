import { createFileRoute, Link } from '@tanstack/react-router';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import {
  ArrowRight,
  AudioWaveform,
  Blocks,
  Bug,
  ExternalLink,
  FlaskConical,
  Palette,
  Rocket,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { skills } from '../catalog.gen';
import { Install } from '../components/install';
import { SiteFooter } from '../components/site-footer';
import { layoutOptions } from '../layout-options';
import { pageHead, repository, siteDescription, soundor } from '../site';

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      title: 'Soundor Skills: build audio plugins with AI',
      description: siteDescription,
      path: '/',
    }),
  component: Home,
});

/** An icon per skill; a skill added later gets the generic one. */
const icons: Record<string, ReactNode> = {
  'soundor-create-plugin': <Rocket />,
  'soundor-plugin-architecture': <Blocks />,
  'soundor-dsp': <AudioWaveform />,
  'soundor-plugin-design': <Palette />,
  'soundor-testing': <FlaskConical />,
  'soundor-debug-plugin': <Bug />,
};

/**
 * Agents the Skills CLI installs into, from its documentation
 * (github.com/vercel-labs/skills, docs/agents.md); it supports more.
 */
const agents = [
  'Claude Code',
  'Codex',
  'Cursor',
  'GitHub Copilot',
  'Gemini CLI',
  'OpenCode',
  'Windsurf',
  'Cline',
  'Goose',
  'Roo Code',
];

const steps = [
  [
    'Scopes the plugin',
    'parameters, units and ranges, audio and MIDI, runtimes',
  ],
  ['Scaffolds it', 'with create-soundor-app, the official template'],
  ['Writes the DSP', 'real-time-safe Rust, smoothed, at any sample rate'],
  ['Builds the UI', 'Soundor Components bound to the parameters'],
  [
    'Proves it works',
    'numerical audio tests, UI tests, a screenshot it looked at',
  ],
  ['Builds it', 'a VST3 for this machine and a web build'],
] as const;

function Home() {
  return (
    <HomeLayout
      {...layoutOptions}
      links={[
        { text: 'Docs', url: '/docs' },
        ...layoutOptions.links.map((link) =>
          link.external
            ? {
                ...link,
                text: (
                  <span className="inline-flex items-center gap-1">
                    {link.text}
                    <ExternalLink aria-hidden className="size-3" />
                  </span>
                ),
              }
            : link,
        ),
      ]}
    >
      <main className="relative isolate w-full overflow-hidden">
        {/* A faint grid behind the hero, as on the Components site. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] [background-image:linear-gradient(to_right,var(--color-fd-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-fd-border)_1px,transparent_1px)] [background-size:48px_48px] opacity-60 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black,transparent)]"
        />

        <div className="mx-auto max-w-6xl px-6">
          <section className="flex flex-col items-center pt-20 pb-16 text-center sm:pt-28">
            <a
              href={`${soundor}/`}
              className="mb-6 inline-flex items-center gap-2 rounded-full border bg-fd-card/80 px-3 py-1 text-xs text-fd-muted-foreground backdrop-blur transition-colors hover:text-fd-foreground"
            >
              <AudioWaveform aria-hidden className="size-3.5 text-fd-primary" />
              Agent skills for Soundor · VST3 and the web
              <ArrowRight aria-hidden className="size-3" />
            </a>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Build audio plugins with AI.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-balance text-fd-muted-foreground">
              {siteDescription}
            </p>
            <Install className="mt-8 w-full max-w-lg text-left" />
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                className={buttonVariants({
                  variant: 'primary',
                  className: 'gap-1.5 px-4 py-2.5',
                })}
                to="/docs/$/"
                params={{ _splat: '' }}
              >
                Get started
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <a
                className={buttonVariants({
                  variant: 'outline',
                  className: 'px-4 py-2.5',
                })}
                href={repository}
              >
                GitHub
              </a>
            </div>
          </section>

          <section aria-labelledby="skills" className="pb-24">
            <Heading
              id="skills"
              eyebrow="The skills"
              title={`${skills.length} skills, from idea to verified plugin`}
              text="Each one teaches an agent a part of the work. Install them all, or only the ones you need."
            />
            <Cards className="sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((skill) => (
                <Card
                  key={skill.name}
                  icon={icons[skill.name] ?? <Blocks />}
                  title={<code className="text-sm">{skill.name}</code>}
                  href={skill.url}
                  description={skill.summary}
                />
              ))}
            </Cards>
          </section>

          <section
            aria-labelledby="example"
            className="grid gap-10 pb-24 lg:grid-cols-[2fr_3fr] lg:items-start"
          >
            <Heading
              id="example"
              align="left"
              eyebrow="In practice"
              title="From an empty folder to a plugin"
              text="Ask for a plugin in plain words. With the skills installed, the agent follows Soundor's own workflow and checks its work."
            />
            <div className="rounded-xl border bg-fd-card p-6">
              <p className="font-mono text-sm">
                <span className="text-fd-muted-foreground select-none">
                  &gt;{' '}
                </span>
                Make a stereo distortion plugin with drive, tone, mix and an
                output meter. VST3 and web.
              </p>
              <ol className="mt-5 space-y-3 text-sm">
                {steps.map(([what, detail], index) => (
                  <li key={what} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs text-fd-muted-foreground">
                      {index + 1}
                    </span>
                    <span>
                      <span className="font-medium">{what}</span>
                      <span className="text-fd-muted-foreground">
                        : {detail}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              <Link
                className="mt-6 inline-flex items-center gap-1 text-sm text-fd-primary"
                to="/docs/$/"
                params={{ _splat: 'first-plugin' }}
              >
                Walk through it
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </div>
          </section>

          <section aria-labelledby="agents" className="pb-24">
            <Heading
              id="agents"
              eyebrow="Agents"
              title="Works with the coding agent you use"
              text="The skills follow the open Agent Skills format and install with the Skills CLI, which supports these agents and more."
            />
            <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2">
              {agents.map((agent) => (
                <li
                  key={agent}
                  className="rounded-full border bg-fd-card px-3 py-1 text-sm"
                >
                  {agent}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-sm text-fd-muted-foreground">
              <Link
                className="underline underline-offset-2"
                to="/docs/$/"
                params={{ _splat: 'agents' }}
              >
                Using skills with coding agents
              </Link>
            </p>
          </section>

          <section className="mb-24 overflow-hidden rounded-2xl border bg-fd-card p-8 text-center sm:p-12">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Install the skills
            </h2>
            <p className="mx-auto mt-3 max-w-md text-fd-muted-foreground">
              Into your project, for every agent it uses. Then ask for a plugin.
            </p>
            <Install className="mx-auto mt-6 max-w-lg text-left" />
            <p className="mt-6 text-sm text-fd-muted-foreground">
              New to Soundor? Read the{' '}
              <a
                className="underline underline-offset-2"
                href={`${soundor}/docs/`}
              >
                framework documentation
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </HomeLayout>
  );
}

function Heading({
  id,
  eyebrow,
  title,
  text,
  align = 'center',
}: {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
  readonly align?: 'center' | 'left';
}) {
  return (
    <div className={align === 'center' ? 'mb-8 text-center' : 'mb-6'}>
      <p className="mb-2 font-mono text-xs tracking-wider text-fd-primary uppercase">
        {eyebrow}
      </p>
      <h2 id={id} className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-fd-muted-foreground">{text}</p>
    </div>
  );
}
