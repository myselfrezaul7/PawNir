import { FlagshipFoundation } from "@/components/home/FlagshipFoundation";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  return <FlagshipFoundation initialSource={params.from} />;
}
