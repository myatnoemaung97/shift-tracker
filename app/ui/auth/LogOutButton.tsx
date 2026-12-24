"use client";
import { createClient } from "@/app/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LogoutButton({
  children = "ログアウト",
  ...props
}: React.ComponentProps<"button">) {
  const router = useRouter();

  async function handleLogout() {
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error("ログアウトできませんでした。もう一度お試しください。");
      return;
    }
    router.replace("/login");
  }

  return (
    <button type="button" {...props} onClick={handleLogout}>
      {children}
    </button>
  );
}
