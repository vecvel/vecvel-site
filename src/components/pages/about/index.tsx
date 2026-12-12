"use client";

import {
  Award,
  CheckCircle,
  Globe,
  Heart,
  InfinityIcon,
  Lightbulb,
  Lock,
  Shield,
  Zap,
} from "lucide-react";
import type { CSSProperties } from "react";
import { PageHeader } from "@/components/apps/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/data/constants";
import { toneStyle } from "@/lib/tone";

interface CoreValue {
  title: string;
  description: string;
  icon?: string;
  color?: string;
  highlightColorClass?: string;
}

interface VisionData {
  heading?: string;
  paragraphs?: string[];
}

interface AboutPageProps {
  dynamicData?: {
    title?: string;
    content?: string;
    description?: string | null;
    metadata?: {
      values?: CoreValue[];
      vision?: VisionData;
      [key: string]: any;
    } | null;
  } | null;
}

function resolveValueIcon(name?: string) {
  switch (name?.toLowerCase()) {
    case "shield":
    case "lock":
      return Shield;
    case "heart":
      return Heart;
    case "infinity":
    case "infinityicon":
      return InfinityIcon;
    case "globe":
      return Globe;
    case "lightbulb":
      return Lightbulb;
    case "award":
      return Award;
    case "check":
    case "checkcircle":
      return CheckCircle;
    case "zap":
    default:
      return Zap;
  }
}

// Card colour for a value, from the colour name in its text-* class
// (e.g. "text-green-500"). Unknown or missing colours use copper.
const VALUE_TONES: Record<string, string> = {
  green: "#22c55e",
  emerald: "#10b981",
  lime: "#84cc16",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  sky: "#0ea5e9",
  blue: "#3b82f6",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  pink: "#ec4899",
  rose: "#f43f5e",
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  yellow: "#eab308",
};

function valueTone(colorClass?: string) {
  const name = colorClass?.match(/(?:text|bg)-([a-z]+)-\d+/)?.[1];
  return (name && VALUE_TONES[name]) || "#b4652f";
}

export default function AboutPage({ dynamicData }: AboutPageProps) {
  const title = dynamicData?.title || `About ${APP_NAME}`;
  const content =
    dynamicData?.content ||
    `${APP_NAME} is a growing collection of optimized, secure, and easy-to-use apps and games. From utility tools and lifestyle guides to creation tools, generators, and games, we build simple, secure products for everyone. We build to help you manage, track, learn, improve your lifestyle, boost your productivity, and have fun.`;

  const values: CoreValue[] = dynamicData?.metadata?.values || [
    {
      title: "Privacy First",
      description:
        "Your data stays yours. Our apps do the work right on your device, so your files never leave your control.",
      icon: "Shield",
      color: "text-green-500",
      highlightColorClass: "bg-green-500",
    },
    {
      title: "Highly Optimized",
      description:
        "Optimized for speed and efficiency, ensuring you get your results in seconds without any lag.",
      icon: "Zap",
      color: "text-amber-500",
      highlightColorClass: "bg-amber-500",
    },
    {
      title: "Seamless",
      description:
        "Built to work smoothly and effortlessly, so you can get things done without friction or interruptions.",
      icon: "InfinityIcon",
      color: "text-blue-500",
      highlightColorClass: "bg-blue-500",
    },
    {
      title: "Built for Everyone",
      description:
        "We build clean, helpful apps that anyone can start using immediately, on any device.",
      icon: "Heart",
      color: "text-red-500",
      highlightColorClass: "bg-red-500",
    },
  ];

  const vision: VisionData = dynamicData?.metadata?.vision || {
    heading: "Our Vision",
    paragraphs: [
      `${APP_NAME} was started to build clean, privacy-focused apps and games that respect your time and your data. We want to make simple, reliable applications and games that work perfectly across all your devices.`,
      `Whether you are managing, tracking, creating, learning, using utility tools, improving your lifestyle, increasing productivity, or enjoying a quick game, ${APP_NAME} builds clean, simple, secure and reliable apps and games designed for you.`,
    ],
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in pb-12 space-y-12">
      <PageHeader title={title} description={content} />

      {values.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Award className="h-5 w-5 text-copper" />
            <span>Our Core Values</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((value, i) => {
              const IconComp = resolveValueIcon(value.icon);
              return (
                <Card
                  key={i}
                  style={toneStyle(valueTone(value.color)) as CSSProperties}
                >
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-6 pb-3">
                    <div className="tone-chip rounded-sm p-2.5">
                      <IconComp className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg font-bold">
                      {value.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 pt-0">
                    <p className="tone-sub text-sm leading-relaxed">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {vision && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Globe className="h-5 w-5 text-copper" />
            <span>{vision.heading || "Our Vision"}</span>
          </h2>
          <Card>
            <CardContent className="p-6 sm:p-8 space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
              {vision.paragraphs && vision.paragraphs.length > 0 ? (
                vision.paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
              ) : (
                <p>
                  {APP_NAME} builds clean, simple, secure, and reliable products
                  for everyone, everywhere.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
