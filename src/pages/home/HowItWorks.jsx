import { MessageSquare, CalendarCheck, Timer } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const STAGES = [
  {
    id: "plan",
    icon: MessageSquare,
    eyebrow: "Plan",
    title: "Get the work out of your head and into a plan.",
    body: "Describe a task, a project, or a full day. Zen AI can create tasks, break work into steps, and check whether the workload fits. You can also add everything yourself.",
    quoteExamples: true,
    examples: [
      "Add the client deck and lab report to this week.",
      "Break this project into steps I can schedule.",
      "Do I have time for another two-hour block?",
    ],
  },
  {
    id: "execute",
    icon: CalendarCheck,
    eyebrow: "Execute",
    title: "Follow a timetable built around the time you actually have.",
    body: "ZenTime places work around meetings, classes, and other busy time. Follow Today’s Plan, see what comes next, and track what you complete. You can preview a proposed timetable before applying it.",
    quoteExamples: false,
    examples: [
      "Deadlines and task priorities",
      "Calendar busy time",
      "Preview before apply",
      "A clear next scheduled task",
    ],
  },
  {
    id: "focus",
    icon: Timer,
    eyebrow: "Focus",
    title: "Start working without choosing another tool.",
    body: "Start Focus Workspace directly from the next scheduled task. Work through a dedicated session, use Pomodoro when you want structured intervals, and keep your focus session connected to the task you planned.",
    quoteExamples: false,
    examples: ["Next scheduled block", "Focus Workspace", "Pomodoro from the plan"],
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-28 py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          title="Plan. Execute. Focus."
          description="Zen AI is how you talk to the system. The scheduler still places the day."
        />

        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            return (
              <Reveal key={stage.id} delay={i * 0.07}>
                <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 sm:p-7">
                  <span className="text-[10px] font-bold tabular-nums text-muted-foreground/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-primary">{stage.eyebrow}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">{stage.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{stage.body}</p>
                  <ul className="mt-5 space-y-1.5">
                    {stage.examples.map((item) => (
                      <li key={item} className="text-[12px] text-muted-foreground">
                        {stage.quoteExamples ? `“${item}”` : item}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
