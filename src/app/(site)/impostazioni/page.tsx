import SettingsView from "@/components/account/SettingsView";
import { requireUser } from "@/lib/auth";

export default async function Page() {
  const user = await requireUser("/impostazioni");
  const meta = user.user_metadata as { full_name?: unknown } | undefined;
  return <SettingsView email={user.email ?? ""} name={typeof meta?.full_name === "string" ? meta.full_name : ""} />;
}
