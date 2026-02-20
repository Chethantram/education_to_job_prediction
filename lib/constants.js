import { Zap, Target, BarChart3, Search, FileText, Trophy } from "lucide-react";

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Success Stories", href: "#success" },
  { label: "Pricing", href: "#pricing" },
];

export const FEATURES = [
  {
    title: "AI Analysis",
    description:
      "Our proprietary AI analyzes your skill gap against millions of job postings in real-time.",
    icon: Zap,
    color: "text-blue-600",
    bg: "bg-blue-100",
  },
  {
    title: "Precision Matching",
    description:
      "Get matched with roles where you actually fit the culture and the technical requirements.",
    icon: Target,
    color: "text-indigo-600",
    bg: "bg-indigo-100",
  },
  {
    title: "Market Insights",
    description:
      "Real-time salary data and industry trends to help you negotiate like a pro.",
    icon: BarChart3,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
  },
  {
    title: "Resume Optimizer",
    description:
      "Automatically tailor your resume for every application using AI-driven optimization.",
    icon: FileText,
    color: "text-orange-600",
    bg: "bg-orange-100",
  },
  {
    title: "Direct Access",
    description:
      "Skip the generic headhunters and connect directly with hiring managers.",
    icon: Search,
    color: "text-purple-600",
    bg: "bg-purple-100",
  },
  {
    title: "Career Growth",
    description:
      "Receive personalized learning paths to reach your next career milestone faster.",
    icon: Trophy,
    color: "text-pink-600",
    bg: "bg-pink-100",
  },
];

export const STATS = [
  { label: "Active Job Seekers", value: "50,000+" },
  { label: "Matching Accuracy", value: "98.2%" },
  { label: "Placement Rate", value: "85%" },
  { label: "Partner Companies", value: "1,200+" },
];

export const degreeSpecializations = {
  "B.Com": [
    "Accounting",
    "Banking",
    "Business Management",
    "Finance",
    "Taxation",
  ],
  "B.E.": ["CS", "Civil", "Electrical", "Electronics", "Mechanical"],
  "B.Sc.": [
    "Chemistry",
    "Computer Science",
    "Data Science",
    "Mathematics",
    "Physics",
    "Statistics",
  ],
  "B.Tech": ["AI", "CS", "Civil", "Electronics", "IT", "Mechanical"],
  "BCA": [
    "Cloud Computing",
    "Computer Applications",
    "Cybersecurity",
    "Data Analytics",
    "Web Development",
  ],
  "M.Sc.": [
    "AI",
    "Bioinformatics",
    "Data Science",
    "Mathematics",
    "Statistics",
  ],
  "M.Tech": [
    "AI",
    "CS",
    "Cybersecurity",
    "Data Engineering",
    "Robotics",
    "VLSI",
  ],
  "MBA": [
    "Business Analytics",
    "Finance",
    "HR",
    "Information Technology",
    "Marketing",
    "Operations",
  ],
  "MCA": [
    "AI",
    "Cloud Computing",
    "Cybersecurity",
    "Data Science",
    "Software Engineering",
  ],
};

