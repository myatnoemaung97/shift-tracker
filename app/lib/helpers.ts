import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export function redirectAndRevalidate(path: string) {
  revalidatePath(path.split("?")[0]);
  redirect(path);
}
