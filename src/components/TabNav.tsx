import Link from "next/link";

const TABS = [
  { id: "briefing", label: "Today's Briefing", href: "/briefing" },
  { id: "ai-sdlc", label: "AI-SDLC", href: "/ai-sdlc" },
  { id: "team", label: "Team", href: "/team" },
  { id: "interlock", label: "Interlock", href: "/interlock" },
  { id: "roadmap", label: "Roadmaps & Timelines", href: "/roadmap" },
  { id: "vertical", label: "Vertical Performance", href: "/vertical" },
  { id: "budget", label: "Vertical Budget", href: "/budget" },
  { id: "ai-pm", label: "AI & PM Pulse", href: "/ai-pm" },
];

export function TabNav({ active }: { active: string }) {
  return (
    <nav
      className="sticky top-0 z-50"
      style={{ background: "#001A4D", boxShadow: "0 2px 12px rgba(0,37,108,0.25)" }}
    >
      <div className="max-w-[1240px] mx-auto px-14 flex items-stretch h-[52px]">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            className="flex items-center px-5 border-b-[3px] whitespace-nowrap transition-colors"
            style={{
              fontSize: "13.5px",
              fontWeight: 500,
              letterSpacing: "0.01em",
              borderBottomColor: tab.id === active ? "#14B8B1" : "transparent",
              color: tab.id === active ? "#FFFFFF" : "rgba(255,255,255,0.5)",
            }}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
