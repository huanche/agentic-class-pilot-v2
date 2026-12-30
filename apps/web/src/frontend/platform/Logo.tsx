import Link from 'next/link';

export interface LogoProps {
  inverted?: boolean;
  asLink?: boolean;
}

export function Logo({ inverted = false, asLink = true }: LogoProps) {
  const content = (
    <span className={inverted ? 'acp-logo acp-logo-invert' : 'acp-logo'}>
      <span className="acp-logo-mark">
        <img src="/brand-mark.png" alt="AI 教育平台" />
      </span>
      <span>
        <span className="acp-logo-title">AI 教育平台</span>
        <span className="acp-logo-sub">Agentic Class Pilot</span>
      </span>
    </span>
  );

  if (!asLink) return content;
  return <Link href="/">{content}</Link>;
}
