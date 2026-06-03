"use client";

import { CodeIcon, PlayCircleIcon, SpeechIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

function SideMenu() {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => {
    if (path === "/dashboard") return pathname.endsWith("/dashboard") || pathname.includes("/interviews");
    if (path === "/dashboard/interviewers") return pathname.endsWith("/interviewers");
    if (path === "/leetcoach") return pathname.includes("/leetcoach");
    return false;
  };

  const navItems = [
    { path: "/dashboard", icon: PlayCircleIcon, label: "Interviews" },
    { path: "/dashboard/interviewers", icon: SpeechIcon, label: "Interviewers" },
    { path: "/leetcoach", icon: CodeIcon, label: "LeetCoach" },
  ];

  return (
    <div className="z-[10] glass border-r border-white/20 p-4 w-[210px] fixed top-[64px] left-0 h-full animate-slide-in-left">
      <div className="flex flex-col gap-1 mt-2">
        <div className="flex flex-col justify-between gap-1.5">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                className={`sidebar-link flex flex-row items-center p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                  active
                    ? "sidebar-link-active bg-gradient-to-r from-indigo-500/15 to-purple-500/10 text-indigo-700 shadow-sm"
                    : "hover:bg-white/50 text-gray-600 hover:text-gray-900"
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
                onClick={() => router.push(item.path)}
              >
                <Icon className={`mr-3 h-5 w-5 transition-all duration-300 ${active ? "text-indigo-600" : "text-gray-400"}`} />
                <p className={`font-medium text-sm transition-all duration-300 ${active ? "font-semibold" : ""}`}>{item.label}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SideMenu;
