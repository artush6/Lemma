import { Home, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpaceSwitcher, type Space } from "../spaces/SpaceSwitcher";

/**
 * Workspace navigation: Library, sidebar toggle and space switcher.
 * Rendered vertically in the rail while the sidebar is collapsed, and
 * horizontally as the sidebar's top bar while it is open, so only one
 * navigation column is ever on screen.
 */
export function WorkspaceNav({
  orientation,
  space,
  sidebarOpen,
  onSpace,
  onLibrary,
  onSidebar,
}: {
  orientation: "horizontal" | "vertical";
  space: Space;
  sidebarOpen: boolean;
  onSpace: (space: Space) => void;
  onLibrary: () => void;
  onSidebar: () => void;
}) {
  const tools = (
    <div className="workspace-header-tools">
      <Button
        variant="ghost"
        size="icon-sm"
        title="Library"
        aria-label="Library"
        onClick={onLibrary}
      >
        <Home size={18} />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        aria-label="Sidebar"
        aria-pressed={sidebarOpen}
        onClick={onSidebar}
      >
        <PanelLeft size={18} />
      </Button>
    </div>
  );
  const switcher = <SpaceSwitcher value={space} onChange={onSpace} orientation={orientation} />;
  return orientation === "vertical" ? (
    <>
      {tools}
      {switcher}
    </>
  ) : (
    <>
      {switcher}
      {tools}
    </>
  );
}
