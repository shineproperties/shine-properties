import { Listing, listingMeta } from "@/components/site/Listing";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props) {
  return listingMeta("new", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  return <Listing category="new" sp={await searchParams} />;
}
