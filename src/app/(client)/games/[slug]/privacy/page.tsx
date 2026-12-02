import {
  type ItemParams,
  ItemSubPage,
  itemMetadata,
} from "@/components/apps/catalog-item-pages";

export const dynamic = "force-dynamic";

type Props = { params: ItemParams };

export const generateMetadata = ({ params }: Props) =>
  itemMetadata(params, "privacy");

export default function Page({ params }: Props) {
  return <ItemSubPage category="game" params={params} sub="privacy" />;
}
