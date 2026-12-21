import { cookies } from "next/headers";
import { toCurrency } from "./currency";

export async function getCurrency() {
  return toCurrency((await cookies()).get("currency")?.value);
}
