import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { SourceLink as SourceLinkType } from '../types';

interface SourceLinksProps {
  links: SourceLinkType[];
}

export function SourceLinks({ links }: SourceLinksProps) {
  return (
    <section className="source-section" aria-labelledby="source-title">
      <div className="section-kicker">继续阅读</div>
      <h2 id="source-title">上游样例与文档</h2>
      <p className="source-intro">本课程以原创中文说明和教学节选讲解概念，链接用于核对完整实现与 API 细节。</p>
      <ul className="source-list">
        {links.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noreferrer noopener">
              <span><ExternalLink size={14} aria-hidden="true" />{link.label}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
