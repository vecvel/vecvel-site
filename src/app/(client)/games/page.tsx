import {
  CatalogListPage,
  catalogListMetadata,
  type ListSearchParams,
} from "@/components/apps/catalog-list-page";

export const dynamic = "force-dynamic";

type Props = { searchParams: ListSearchParams };

export const generateMetadata = ({ searchParams }: Props) =>
  catalogListMetadata("game", searchParams);

export default function GamesPage({ searchParams }: Props) {
  return <CatalogListPage category="game" searchParams={searchParams} />;
}
