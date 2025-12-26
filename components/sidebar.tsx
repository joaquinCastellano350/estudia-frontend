"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Files,
  Search,
  Users,
  Settings,
  LogOut,
  Library,
  Plus,
} from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UploadDocumentModal } from "@/components/upload-document-modal";

const sidebarItems = [
  { icon: Files, label: "Documents", href: "/app/documents" },
  { icon: Search, label: "Search", href: "/app/search" },
  { icon: Users, label: "Shared", href: "/app/shared" },
  { icon: Settings, label: "Settings", href: "/app/settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "h-screen border-r bg-zinc-50/50 dark:bg-zinc-950/50 flex flex-col transition-all duration-300 ease-in-out relative",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4 flex items-center gap-2 h-16 border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 flex-shrink-0">
          <Library size={16} />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-lg tracking-tight whitespace-nowrap overflow-hidden"
          >
            Estudia
          </motion.span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-2">
        {/* Quick Action - visible only when expanded or purely icon when collapsed? Let's hide text. */}
        {collapsed ? (
          <div className="flex justify-center mb-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    className="h-10 w-10 rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-md"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">New Document</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        ) : (
          <div className="px-2 mb-4">
            <Button
              className="w-full justify-start gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-md"
              onClick={() => setIsUploadModalOpen(true)}
            >
              <Plus className="h-4 w-4" />
              New Document
            </Button>
          </div>
        )}
        <UploadDocumentModal
          open={isUploadModalOpen}
          onOpenChange={setIsUploadModalOpen}
        />
        <nav className="space-y-1">
          {sidebarItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <TooltipProvider
                key={item.href}
                disableHoverableContent={!collapsed}
              >
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Link href={item.href} className="block">
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={cn(
                          "w-full justify-start",
                          isActive
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300"
                            : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100",
                          collapsed ? "px-2 justify-center" : "px-4"
                        )}
                      >
                        <item.icon
                          className={cn("h-5 w-5", collapsed ? "mr-0" : "mr-2")}
                        />
                        {!collapsed && <span>{item.label}</span>}
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  {collapsed && (
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-zinc-200/50 dark:border-zinc-800/50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start px-0 hover:bg-transparent"
            >
              <div className="flex items-center gap-3 w-full">
                <Avatar className="h-9 w-9 border border-zinc-200 dark:border-zinc-800">
                  <AvatarImage
                    src={`https://avatar.vercel.sh/${user?.email || "user"}`}
                  />
                  <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="flex flex-col items-start overflow-hidden">
                    <span className="text-sm font-medium truncate w-full text-left">
                      {user?.name || "User"}
                    </span>
                    <span className="text-xs text-muted-foreground truncate w-full text-left">
                      {user?.email}
                    </span>
                  </div>
                )}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-red-600 focus:text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
