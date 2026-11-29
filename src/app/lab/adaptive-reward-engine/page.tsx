import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Adaptive Reward Engine | Will Booth",
  description:
    "A contextual bandit system that personalises discount rewards in real time, maximising daily active engagement and reducing churn risk across iGaming and e-commerce platforms.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Adaptive Reward Engine",
  heroTitle: "Adaptive Reward Engine: personalised rewards with a contextual bandit",
  accent: "#7C3AED",
  category: ["AI", "Tools"],
  season: "March 2026",
  heroCover: "/images/labs/adaptive-reward-engine.png",
  heroFit: "contain",
  heroBg: "#000818",
  heroAlt: "An AI agent feedback loop: observe, orient, decide, act",
  heroDescription:
    "A contextual bandit that personalises discount rewards in real time, lifting daily engagement and cutting churn without spending on users who would have stayed anyway.",
  articleSections: [
    {
      id: "problem",
      eyebrow: "Problem",
      heading: "Flat rewards ignore how players drift.",
      blocks: [
        { type: "p", text: "Engagement in iGaming and subscription commerce follows a pattern: new users play often, plateau, then drift. Fixed points and uniform discounts react too late, and by the time a user churns, winning them back costs far more than keeping them would have." },
        { type: "p", text: "The hard part is knowing when to step in, and by how much, without wasting budget on users who would have stayed anyway." },
      ],
    },
    {
      id: "approach",
      eyebrow: "Approach",
      heading: "Treat every reward as a bandit decision.",
      blocks: [
        { type: "p", text: "Instead of fixed tiers with static rewards, each reward is an action with an uncertain outcome. At every eligible session the system reads the user's context (spend history, session frequency, login recency and weekly active days) and picks a discount between 0 and 30% that maximises the chance they return within 48 hours." },
        { type: "p", text: "The algorithm is LinUCB. It fits a linear model from user features to the value of each discount, and its upper confidence bound makes it explore uncertain options, especially for new users, while exploiting what already works. Over time it settles on a discount curve for each kind of user, without those profiles being defined up front." },
      ],
    },
    {
      id: "feedback-loop",
      eyebrow: "Feedback loop",
      heading: "A loop that keeps learning.",
      blocks: [
        { type: "img", src: "/lab/adaptive-reward-engine/system-diagram.png", alt: "The LinUCB feedback loop: user profile to feature extraction to LinUCB model to discount offer to user response, then outcome tracked, reward computed and model updated" },
        { type: "caption", text: "Inference runs on every eligible session. Model weights update continuously as outcomes arrive." },
      ],
    },
    {
      id: "state-space",
      eyebrow: "User state space",
      heading: "Four player states.",
      blocks: [
        { type: "p", text: "Each user sits on two axes: engagement (session frequency, daily logins and recency) and spend (lifetime value weighted towards recent activity). Their quadrant gives the bandit a starting point for the discount, which it then refines from their own history." },
        { type: "img", src: "/lab/adaptive-reward-engine/state-space.png", maxWidth: 640, alt: "Engagement against spend, in four quadrants: high value at risk (15–25% discount), loyal and active (0–5%), churning (10–20%), engaged low value (0–5%)" },
        { type: "caption", text: "Quadrant boundaries shift as the model learns. Discount ranges are starting points, not caps." },
      ],
    },
    {
      id: "results",
      eyebrow: "Simulated results",
      heading: "Less discount, more engagement.",
      blocks: [
        { type: "p", text: "Simulated on 10,000 synthetic users over 90 days, against a flat 10% discount for everyone." },
        { type: "points", columns: true, cols: 4, items: [
          { stat: "49%", title: "DAU / WAU", text: "Up from 31%" },
          { stat: "−26%", title: "Churn rate", text: "Against the flat baseline" },
          { stat: "7.4%", title: "Average discount", text: "Down from 10%" },
          { stat: "3.2k", title: "Convergence", text: "Interactions to settle" },
        ] },
        { type: "p", text: "Top-spend users averaged a 2.1% discount and high churn-risk users 18.6%. The engine put the spend where it mattered, keeping more users at a lower average cost." },
      ],
    },
  ],
};

export default function AdaptiveRewardEnginePage() {
  return <CaseStudyLayout project={lab} embedded />;
}
