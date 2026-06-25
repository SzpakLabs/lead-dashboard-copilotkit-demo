import { LayoutDashboard } from "lucide-react";
import {
  AppShellLoading,
  DefaultLoadingBody
} from "@/components/dashboard/app-shell-loading";

export default function ConsoleLoading() {
  return (
    <AppShellLoading
      activeSection="console"
      eyebrow="Service Ops Console"
      eyebrowIcon={<LayoutDashboard className="size-4" />}
      title="Lead operations"
    >
      <DefaultLoadingBody />
    </AppShellLoading>
  );
}
