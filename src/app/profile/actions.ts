"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const Division = z.enum(["men", "women"]);

// Members choose (or change) the division their scores rank in.
export async function setDivision(form: FormData): Promise<void> {
  const d = Division.safeParse(form.get("division"));
  if (!d.success) return;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("profiles").update({ division: d.data }).eq("id", user.id);
  refresh();
}
