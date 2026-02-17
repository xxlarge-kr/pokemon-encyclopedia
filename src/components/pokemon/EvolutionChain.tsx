'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowDown } from 'lucide-react';
import type { EvolutionNode } from '@/types/pokemon';

interface EvolutionChainProps {
  chain: EvolutionNode[];
  currentId: number;
}

function EvolutionNodeCard({ node, currentId }: { node: EvolutionNode; currentId: number }) {
  const isCurrent = node.id === currentId;

  return (
    <Link href={`/pokemon/${node.id}`}>
      <div className={`flex flex-col items-center p-3 rounded-xl transition-all hover:bg-gray-700/50 ${
        isCurrent ? 'bg-gray-700 ring-2 ring-blue-500' : ''
      }`}>
        <div className="relative w-16 h-16 sm:w-20 sm:h-20">
          <Image
            src={node.sprite_url}
            alt={node.name_en}
            fill
            className="object-contain"
            sizes="80px"
          />
        </div>
        <span className="text-white text-xs sm:text-sm font-medium capitalize mt-1">{node.name_en}</span>
        <span className="text-gray-400 text-[10px] sm:text-xs">{node.name_ko}</span>
      </div>
    </Link>
  );
}

function EvolutionArrow({ detail, horizontal }: { detail: string; horizontal: boolean }) {
  return (
    <div className={`flex ${horizontal ? 'flex-col' : 'flex-row'} items-center gap-1 mx-1`}>
      {horizontal ? (
        <ArrowRight className="text-gray-500" size={18} />
      ) : (
        <ArrowDown className="text-gray-500" size={18} />
      )}
      {detail && (
        <span className="text-[10px] text-gray-400 text-center max-w-[80px] leading-tight capitalize">
          {detail}
        </span>
      )}
    </div>
  );
}

function EvolutionBranch({ node, currentId }: { node: EvolutionNode; currentId: number }) {
  if (node.children.length === 0) {
    return <EvolutionNodeCard node={node} currentId={currentId} />;
  }

  if (node.children.length === 1) {
    const child = node.children[0];
    return (
      <div className="flex items-center flex-wrap justify-center">
        <EvolutionNodeCard node={node} currentId={currentId} />
        <EvolutionArrow detail={child.evolution_detail} horizontal />
        <EvolutionBranch node={child} currentId={currentId} />
      </div>
    );
  }

  // Branching evolution (e.g., Eevee)
  return (
    <div className="flex items-center gap-2">
      <EvolutionNodeCard node={node} currentId={currentId} />
      <div className="flex flex-col gap-2">
        {node.children.map(child => (
          <div key={child.id} className="flex items-center">
            <EvolutionArrow detail={child.evolution_detail} horizontal />
            <EvolutionBranch node={child} currentId={currentId} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EvolutionChain({ chain, currentId }: EvolutionChainProps) {
  if (chain.length === 0) return null;

  const root = chain[0];
  const isSingleStage = root.children.length === 0;

  return (
    <section className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
        Evolution Chain
      </h2>

      {isSingleStage ? (
        <div className="flex justify-center">
          <div className="text-center">
            <EvolutionNodeCard node={root} currentId={currentId} />
            <p className="text-gray-500 text-xs mt-2">Does not evolve</p>
          </div>
        </div>
      ) : (
        <div className="flex justify-center overflow-x-auto py-2">
          <EvolutionBranch node={root} currentId={currentId} />
        </div>
      )}
    </section>
  );
}
