import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { Plus, FileText, Users, School, LogOut, GraduationCap, BarChart } from "lucide-react";
import { Button } from "@/components/ui/button";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: BarChart,
    testId: "link-dashboard",
  },
  {
    title: "New Result",
    url: "/new-result",
    icon: Plus,
    testId: "link-new-result",
  },
  {
    title: "View Results",
    url: "/results",
    icon: FileText,
    testId: "link-view-results",
  },
  {
    title: "Manage Classes",
    url: "/classes",
    icon: Users,
    testId: "link-manage-classes",
  },
];

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { selectedProfile, clearSelectedProfile } = useSelectedProfile();
  const { setOpenMobile } = useSidebar();

  const handleChangeProfile = () => {
    clearSelectedProfile();
    setLocation("/");
  };

  const handleMenuClick = () => {
    // Close sidebar on mobile when a menu item is clicked
    setOpenMobile(false);
  };

  if (!selectedProfile) {
    return null;
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <School className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-base">Result Tool</h2>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={item.testId}
                  >
                    <Link href={item.url} onClick={handleMenuClick}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <div className="px-3 py-3 space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
              <GraduationCap className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" data-testid="text-grade">
                {selectedProfile.grade === "Prep" ? `Prep, Section ${selectedProfile.section}` : `Grade ${selectedProfile.grade}, Section ${selectedProfile.section}`}
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-school-name">
                {selectedProfile.school.name}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleChangeProfile}
            className="w-full justify-start gap-2"
            data-testid="button-change-profile"
          >
            <LogOut className="h-4 w-4" />
            Change Profile
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
