import { notFound, redirect } from "next/navigation";
import ClothingCatalog from "@/components/ClothingCatalog";

type ClothingPageProps = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ClothingPage({
  params,
  searchParams,
}: ClothingPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  if (!slug?.length) redirect("/clothing/men");
  if (slug.length > 2) notFound();

  const mainCategory = slug[0]?.toLowerCase();
  if (mainCategory !== "men" && mainCategory !== "women") notFound();

  const childCategory = slug[1]?.toLowerCase();
  if (childCategory && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(childCategory)) {
    notFound();
  }

  let childExists: boolean | undefined;
  if (childCategory) {
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/v1/api";
      const response = await fetch(`${apiBase}/category/tree`, {
        cache: "no-store",
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          data?: { slug: string; children?: { slug: string }[] }[];
        };
        childExists = payload.data
          ?.find((category) => category.slug === mainCategory)
          ?.children?.some((category) => category.slug === childCategory);
      }
    } catch {
      // The client repeats this validation once the API connection recovers.
    }
  }
  if (childExists === false) redirect(`/clothing/${mainCategory}`);

  const initialQuery = Object.fromEntries(
    Object.entries(query).flatMap(([key, value]) => {
      const first = Array.isArray(value) ? value[0] : value;
      return first === undefined ? [] : [[key, first]];
    }),
  );
  const routeKey = `${mainCategory}/${childCategory || ""}?${new URLSearchParams(initialQuery)}`;

  return (
    <ClothingCatalog
      key={routeKey}
      mainCategory={mainCategory}
      childCategory={childCategory}
      initialQuery={initialQuery}
    />
  );
}
