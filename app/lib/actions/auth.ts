"use server";

import { LoginSchema } from "@/app/lib/zod/schemas";
import { LoginState } from "@/app/lib/types";
import { redirect } from "next/navigation";
import { SignupSchema } from "@/app/lib/zod/schemas";
import { SignupState } from "@/app/lib/types";
import { createClient } from "@/app/lib/supabase/server";
import { prisma } from "@/app/lib/prisma";

export async function signup(
  prevState: SignupState | undefined,
  formData: FormData,
): Promise<SignupState> {
  const validatedFields = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        name: formData.get("name")?.toString() ?? "",
        email: formData.get("email")?.toString() ?? "",
      },
      message: "アカウントを作成できませんでした。入力内容を確認してください。",
      success: false,
    };
  }

  const { name, email, password } = validatedFields.data;

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
    },
  });

  if (error || !data.user) {
    return {
      values: { name, email },
      message:
        error?.code === "over_email_send_rate_limit"
          ? "確認メールの送信上限に達しました。時間をおいて再度お試しください。"
          : error?.code === "email_address_not_authorized"
            ? "現在、このメールアドレスには確認メールを送信できません。"
            : "アカウントを作成できませんでした。入力内容を確認してください。",
      success: false,
    };
  }

  // A repeated signup can return a placeholder user without identities.
  if (data.session || data.user.identities?.length !== 0) {
    try {
      await prisma.user.create({
        data: {
          id: data.user.id,
          email: data.user.email ?? email,
          name,
        },
      });
    } catch {
      return {
        values: { name, email },
        message: "アカウント情報を保存できませんでした。",
        success: false,
      };
    }
  }

  // Supabase signs the user in immediately when email confirmation is off.
  if (data.session) redirect("/shifts");

  return {
    message:
      "確認メールが届いたら、メール内のリンクから登録を完了してください。登録済みの方はログインしてください。",
    success: true,
  };
}

export async function login(
  _prevState: LoginState | undefined,
  formData: FormData,
): Promise<LoginState> {
  const validatedFields = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        email: formData.get("email")?.toString() ?? "",
      },
      message: "ログインできませんでした。入力内容を確認してください。",
    };
  }

  const { email, password } = validatedFields.data;

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      values: { email },
      message: "メールアドレスまたはパスワードが正しくありません。",
    };
  }

  redirect("/");
}

export async function getUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) redirect("/login");

  return user;
}
