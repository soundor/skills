import {
  CodeBlock,
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
  Pre,
} from 'fumadocs-ui/components/codeblock';

/** The Skills CLI command for each package manager, pnpm first. */
export function commands(skill?: string) {
  const args = `skills add soundor/skills${skill ? ` --skill ${skill}` : ''}`;
  return [
    ['pnpm', `pnpm dlx ${args}`],
    ['npm', `npx ${args}`],
  ] as const;
}

/**
 * An install command with pnpm and npm tabs and a copy button, as the
 * Soundor Components site shows its own.
 */
export function Install({
  skill,
  className,
}: {
  readonly skill?: string;
  readonly className?: string;
}) {
  const managers = commands(skill);
  return (
    <CodeBlockTabs defaultValue="pnpm" className={className}>
      <CodeBlockTabsList>
        {managers.map(([name]) => (
          <CodeBlockTabsTrigger key={name} value={name}>
            {name}
          </CodeBlockTabsTrigger>
        ))}
      </CodeBlockTabsList>
      {managers.map(([name, command]) => (
        <CodeBlockTab key={name} value={name}>
          <CodeBlock>
            <Pre>
              {/* One line: the code block lays each child of code on its own. */}
              <code>
                <span className="line">
                  <span className="text-fd-muted-foreground select-none">
                    ${' '}
                  </span>
                  {command}
                </span>
              </code>
            </Pre>
          </CodeBlock>
        </CodeBlockTab>
      ))}
    </CodeBlockTabs>
  );
}
