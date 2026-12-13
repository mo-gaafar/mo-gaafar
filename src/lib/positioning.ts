export const engineeringPath = '/offers/forward-deployed-engineering'
export const roleTitle = 'CTO & Forward-Deployed Engineer'
export const siteTitle = `Mohamed Gaafar — ${roleTitle}`
export const description =
  'Mohamed Gaafar is a full-time CTO and forward-deployed engineer offering fractional CTO leadership, internal tools and AI pilots for operations teams.'

export function positioning(settings?: {
  roleTitle?: string | null
  siteTitle?: string | null
  description?: string | null
} | null) {
  return {
    role: settings?.roleTitle || roleTitle,
    title: settings?.siteTitle || siteTitle,
    description: settings?.description || description,
  }
}

export const homeDefaults = {
  kicker: 'For founders and operations leaders',
  headline: 'CTO &\nForward-Deployed Engineer',
  lede: 'I’m a full-time CTO. I also advise founders as a fractional CTO and build internal tools and AI agents with operations teams.',
  servicesHeading: 'Technical leadership and delivery',
}

export const offerDefaults = {
  pilotAudience: 'For founders and operations leaders',
  pilotTitle: 'Forward-deployed',
  pilotAccent: 'AI engineering',
  pilotSummary: 'When manual work is holding back growth, I work alongside your operators to build an internal tool, test it on real requests and prepare a controlled rollout.',
  pilotIntro: 'I’m a full-time CTO and forward-deployed engineer. I work directly with your operators to turn one costly workflow into a working internal tool or MVP, then test it before you invest in a wider rollout.',
  pilotAction: 'Discuss your project',
  pilotCaption: 'Try the three steps to see how a dispatcher reviews an AI-drafted reply before it goes out.',
  pilotProcess: 'What you get from a pilot',
  pilotScope: 'We review a routine request and an exception with the team. You get a written scope, the technical risks and a baseline such as time to first reply.',
  pilotBuild: 'I build one working path through your existing tools. Operators test it with representative requests. We review what failed and iterate in short cycles.',
  pilotHandover: 'We test access, exceptions and manual fallback. You get the source code, monitoring, a runbook and a recommendation on whether to expand the pilot.',
  pilotReviewer: 'Edogrado',
  pilotCase: 'email-auditing-with-sentiment-analysis',
  pilotQuestionOne: 'What does a forward-deployed engineer do?',
  pilotAnswerOne: 'A forward-deployed engineer works directly with the people who use the software. I observe the workflow, build and deploy the tool, then refine it with the team using real examples.',
  pilotQuestionTwo: 'When should we bring in a fractional CTO?',
  pilotAnswerTwo: 'If you need someone to own architecture, review vendors or set engineering priorities, start with fractional CTO support. If the immediate goal is to ship one internal tool, start with a focused engineering pilot.',
  pilotQuestionThree: 'When is an MVP ready for a pilot?',
  pilotAnswerThree: 'A small group can finish the core task end to end. We agree on what to measure, who handles exceptions and how to switch back if something breaks. The pilot informs the rollout decision.',
  pilotQuestionFour: 'What determines budget and timing?',
  pilotAnswerFour: 'The biggest variables are access to your systems, the number of exceptions and the decisions that need human approval. We agree on scope, milestones, fees and ownership before development starts.',
  pilotContact: 'Which workflow is costing you the most?',
  pilotPrompt: 'Share the bottleneck, its impact and your target date. A few lines are enough.',
  pilotMessage: 'Hi Mohamed, I’d like to discuss a project. Our team is working on … The operational impact is … We’d like to start by …',
  pilotSeoTitle: 'Forward-Deployed AI Engineering for Operations',
  pilotDescription: 'Work with Mohamed Gaafar, CTO and forward-deployed engineer, to build internal tools, test AI agents and launch an MVP pilot with your operations team.',
}

type Offer = typeof offerDefaults
export function offerContent(home: Partial<Record<keyof Offer, string | null>>) {
  const offer = { ...offerDefaults }
  for (const key of Object.keys(offer) as (keyof Offer)[]) {
    offer[key] = home[key]?.trim() || offerDefaults[key]
  }
  return offer
}
