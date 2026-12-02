import {
  CatalogListPage,
  catalogListMetadata,
  type ListSearchParams,
} from "@/components/apps/catalog-list-page";

export const dynamic = "force-dynamic";

type Props = { searchParams: ListSearchParams };

export const generateMetadata = ({ searchParams }: Props) =>
  catalogListMetadata("app", searchParams);

export default function AppsPage({ searchParams }: Props) {
  return <CatalogListPage category="app" searchParams={searchParams} />;
}
