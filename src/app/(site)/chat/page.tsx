import { redirect } from "next/navigation";
import { DEFAULT_STEP } from "@/lib/chat/steps";

export default function Page() {
  redirect(`/chat/${DEFAULT_STEP}`);
}
