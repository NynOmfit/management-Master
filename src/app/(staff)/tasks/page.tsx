import { ClipboardList, PartyPopper } from "lucide-react";
import Link from "next/link";
import { TaskCard } from "@/components/domain/TaskCard";
import { EmptyState, PageTitle } from "@/components/ui/Card";
import { todayIST } from "@/lib/dates";
import { requireStaff } from "@/server/auth";
import { getT } from "@/server/i18n";
import { getMyTasks } from "@/server/queries/staff";

export default async function MyTasksPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const user = await requireStaff();
  const { lang, t } = await getT();
  const show = (await searchParams).show === "done" ? "done" : "open";
  const today = todayIST();
  const tasks = await getMyTasks(user, lang);
  const open = tasks.filter((x) => x.status !== "COMPLETED");
  const done = tasks.filter((x) => x.status === "COMPLETED").reverse();
  const list = show === "done" ? done : open;

  const tab = (key: "open" | "done", label: string, count: number) => (
    <Link
      href={key === "done" ? "/tasks?show=done" : "/tasks"}
      aria-current={show === key ? "page" : undefined}
      className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl text-lg font-semibold ${
        show === key ? "bg-forest text-linen shadow-card" : "text-walnut"
      }`}
    >
      {label} <span className="rounded-full bg-linen/25 px-2 tabular-nums">{count}</span>
    </Link>
  );

  return (
    <div>
      <PageTitle icon={<ClipboardList size={30} />}>{t("tasks.myTasks")}</PageTitle>
      <nav className="mb-4 flex gap-1 rounded-2xl border border-sand bg-linen p-1">
        {tab("open", t("tasks.status.PENDING"), open.length)}
        {tab("done", t("tasks.status.COMPLETED"), done.length)}
      </nav>
      {list.length === 0 ? (
        <EmptyState icon={show === "open" && tasks.length > 0 ? <PartyPopper size={40} /> : undefined}>
          {show === "open" && tasks.length > 0 ? t("tasks.allDone") : t("tasks.empty")}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {list.map((task) => (
            <TaskCard key={task.id} task={task} today={today} showActions />
          ))}
        </div>
      )}
    </div>
  );
}
