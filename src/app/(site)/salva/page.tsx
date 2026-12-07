import SaveHandoff from "@/components/account/SaveHandoff";
import { requireUser } from "@/lib/auth";

export default async function Page() {
  await requireUser("/salva");
  return <SaveHandoff />;
}
