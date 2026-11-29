import Hero from "@/pages/landing/Hero";
import ProblemBrief from "@/pages/home/ProblemBrief";
import ExecutionGap from "@/pages/home/ExecutionGap";
import Solution from "@/pages/landing/Solution";
import HowItWorks from "@/pages/home/HowItWorks";
import PlanReveal from "@/pages/home/PlanReveal";
import UsageFolders from "@/pages/home/UsageFolders";
import ExecuteBridge from "@/pages/home/ExecuteBridge";
import Comparison from "@/pages/landing/Comparison";
import FeaturesPreview from "@/pages/home/FeaturesPreview";
import ProductGallery from "@/pages/home/ProductGallery";
import ZenAiShowcase from "@/pages/home/ZenAiShowcase";
import CTA from "@/pages/landing/CTA";
import PageSectionNav from "@/components/PageSectionNav";
import { ZEN_AI_HOME_DEMOS } from "@/lib/zenAiHomeContent";

const HOME_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "The problem" },
  { id: "how-it-works", label: "Plan · Execute · Focus" },
  { id: "zen-ai", label: "Zen AI" },
  { id: "product", label: "The product" },
  { id: "get-started", label: "Get started" },
];

export default function Home() {
  return (
    <div data-testid="home-page" className="grain relative">
      <PageSectionNav items={HOME_SECTIONS} />
      <Hero />
      <ProblemBrief />
      <ExecutionGap />
      <Solution />
      <HowItWorks />
      <ZenAiShowcase
        demos={ZEN_AI_HOME_DEMOS}
        title="Talk to the planner. Do not replace it."
        description="Zen AI can capture work, ask the scheduler to organise a day, check workload, and offer to start the next block. It does not invent timetable blocks in chat."
      />
      <PlanReveal />
      <UsageFolders />
      <ExecuteBridge />
      <Comparison
        title="Planning, scheduling, and focus — connected."
        description="A task manager, a calendar, a timer, and a chatbot each answer one piece. ZenTime connects them so you can plan the work, place it in the day, and start the next block."
      />
      <FeaturesPreview />
      <ProductGallery
        title="Tasks, today, the week, focus, and what you finished."
        description="Each view is part of the same system, from planning your workload to completing the next block."
      />
      <CTA
        heading="Open the app and start the next block."
        body="Talk to Zen AI, connect your calendar, follow a realistic daily plan, and start a focus session from the work that is actually scheduled."
        primaryLabel="Start planning"
      />
    </div>
  );
}
