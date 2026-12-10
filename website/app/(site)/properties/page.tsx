import { Listing, listingMeta } from "@/components/site/Listing";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props) {
  return listingMeta("all", await searchParams);
}

export default async function Page({ searchParams }: Props) {
  return <Listing sp={await searchParams} />;
}
