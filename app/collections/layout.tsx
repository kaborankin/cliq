import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Game Collections | Primedep',
  description: 'Browse our curated collections of retro games, cartridges, and gaming accessories.',
};

export default function CollectionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
