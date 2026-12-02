import {
  ItemDetailPage,
  type ItemParams,
  itemMetadata,
} from "@/components/apps/catalog-item-pages";

export const dynamic = "force-dynamic";

type Props = { params: ItemParams };

export const generateMetadata = ({ params }: Props) => itemMetadata(params);

export default function Page({ params }: Props) {
  return <ItemDetailPage category="game" params={params} />;
}
