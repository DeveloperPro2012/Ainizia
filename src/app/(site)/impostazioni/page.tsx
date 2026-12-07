import SettingsView from "@/components/account/SettingsView";
import { requireUser } from "@/lib/auth";

export default async function Page() {
  const user = await requireUser("/impostazioni");
  return <SettingsView email={user.email ?? ""} />;
}
