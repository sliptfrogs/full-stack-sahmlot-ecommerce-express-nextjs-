// app/shop/page.tsx
// Redirect /shop → /clothing so all legacy links still work.

import { redirect } from "next/navigation";

export default function ShopRedirect() {
  redirect("/clothing");
}
