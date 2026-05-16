import {
  AiVoiceGeneratorIcon,
  Clock01Icon,
  Home01Icon,
  SentIcon,
  Settings05Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

import { type Page, useNavigation } from './providers/navigation-provider';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from './ui/sidebar';

export function AppSidebar() {
  const { currentPage, setCurrentPage } = useNavigation();
  const { isMobile, setOpenMobile } = useSidebar();

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
    if (isMobile) setOpenMobile(false);
  };

  const navMain: { title: string; page: Page; icon: React.ReactNode }[] = [
    {
      title: 'Home',
      page: 'home',
      icon: <HugeiconsIcon icon={Home01Icon} strokeWidth={2} />,
    },
    {
      title: 'History',
      page: 'history',
      icon: <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />,
    },
    {
      title: 'Settings',
      page: 'settings',
      icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
    },
  ];

  const navSecondary = [
    {
      title: 'Feedback',
      url: 'https://github.com/dobaniashish/murmur/issues',
      icon: <HugeiconsIcon icon={SentIcon} strokeWidth={2} />,
    },
  ];

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="h-16 items-center justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="hover:bg-sidebar hover:text-sidebar-accent-foreground data-[slot=sidebar-menu-button]:p-1.5!"
              onClick={() => navigateTo('home')}
            >
              <HugeiconsIcon
                icon={AiVoiceGeneratorIcon}
                strokeWidth={2}
                className="size-6!"
              />
              <span className="text-base font-semibold">Murmur.</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarMenu>
            {navMain.map((item) => (
              <SidebarMenuItem key={item.page}>
                <SidebarMenuButton
                  isActive={currentPage === item.page}
                  onClick={() => navigateTo(item.page)}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {navSecondary.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    size="sm"
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
