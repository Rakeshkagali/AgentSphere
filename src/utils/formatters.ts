import { AgentStatus, TrustTier } from '../types/agent';

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
}

export function truncateDid(did: string, maxLength = 32): string {
  if (did.length <= maxLength) return did;
  const start = did.slice(0, 18);
  const end = did.slice(-10);
  return `${start}...${end}`;
}

export function getTrustTierBadge(tier: TrustTier): {
  label: string;
  colorClass: string;
  dotClass: string;
} {
  switch (tier) {
    case 'verified-sovereign':
      return {
        label: 'Verified Sovereign',
        colorClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
        dotClass: 'bg-emerald-400',
      };
    case 'enterprise-trusted':
      return {
        label: 'Enterprise Trusted',
        colorClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
        dotClass: 'bg-cyan-400',
      };
    case 'community-audited':
      return {
        label: 'Community Audited',
        colorClass: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
        dotClass: 'bg-indigo-400',
      };
    default:
      return {
        label: 'Unverified Node',
        colorClass: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        dotClass: 'bg-amber-400',
      };
  }
}

export function getStatusMeta(status: AgentStatus): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status) {
    case 'online':
      return {
        label: 'Online',
        badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
        dotClass: 'bg-emerald-400 animate-pulse',
      };
    case 'busy':
      return {
        label: 'High Load',
        badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
        dotClass: 'bg-amber-400 animate-pulse',
      };
    case 'degraded':
      return {
        label: 'Degraded',
        badgeClass: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
        dotClass: 'bg-rose-400',
      };
    case 'offline':
      return {
        label: 'Offline',
        badgeClass: 'bg-slate-500/10 text-slate-400 border-slate-600/30',
        dotClass: 'bg-slate-500',
      };
  }
}

export function getTrustScoreColor(score: number): string {
  if (score >= 95) return 'text-emerald-400';
  if (score >= 88) return 'text-cyan-400';
  if (score >= 75) return 'text-indigo-400';
  return 'text-amber-400';
}

