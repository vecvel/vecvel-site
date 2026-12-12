import { Lightbulb, Rocket, Target } from "lucide-react";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";

/**
 * Long app description. Markdown/HTML is rendered as is; the older plain-text
 * format (___Heading___, numbered feature lines, bullets) gets light structure.
 */
export function AppLongDescription({ content }: { content: string }) {
  return (
    <>
      {!content.includes("___") || /<[a-z][\s\S]*>/i.test(content) ? (
        <MarkdownRenderer content={content} />
      ) : (
        <div className="text-sm leading-relaxed text-muted-foreground space-y-4">
          {content.split("\n\n").map((paragraph, pIdx) => {
            if (paragraph.toLowerCase().startsWith("keywords:")) {
              const keywordsList = paragraph
                .replace(/keywords:/i, "")
                .split(",")
                .map((k) => k.trim());
              return (
                <div key={pIdx} className="pt-4">
                  <span className="font-bold text-foreground">Keywords:</span>{" "}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {keywordsList.map((kw, kwIdx) => (
                      <span
                        key={kwIdx}
                        className="px-2.5 py-0.5 rounded text-xs bg-surface-field text-foreground font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              );
            }

            const lines = paragraph
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean);
            let checkCount = 0;

            return (
              <div key={pIdx} className="space-y-2">
                {lines.map((line, lineIdx) => {
                  // Check for custom H2 heading marked by ___
                  if (line.includes("___")) {
                    const cleanLine = line.replace(/___/g, "").trim();
                    return (
                      <h2
                        key={lineIdx}
                        className="text-base font-semibold text-foreground/80 pt-4 first:pt-0"
                      >
                        {cleanLine}
                      </h2>
                    );
                  }

                  // Check for major heading starting with emoji
                  if (
                    line.startsWith("🚀") ||
                    line.startsWith("🎯") ||
                    line.startsWith("💡")
                  ) {
                    const cleanLine = line.replace(/^[🚀🎯💡]\s*/u, "");
                    const IconComponent = line.startsWith("🚀")
                      ? Rocket
                      : line.startsWith("🎯")
                        ? Target
                        : Lightbulb;
                    return (
                      <h4
                        key={lineIdx}
                        className="text-base font-bold text-muted-foreground flex items-center gap-2 pt-4 pb-1 first:pt-0"
                      >
                        <IconComponent className="h-4 w-4 text-primary shrink-0" />
                        <span>{cleanLine}</span>
                      </h4>
                    );
                  }

                  // Check for feature heading starting with ✅
                  if (line.startsWith("✅")) {
                    checkCount++;
                    const cleanLine = line.replace(/^✅\s*/, "");
                    const colonIdx = cleanLine.indexOf(":");

                    if (colonIdx !== -1) {
                      const heading = cleanLine.substring(0, colonIdx).trim();
                      const description = cleanLine
                        .substring(colonIdx + 1)
                        .trim();
                      return (
                        <p
                          key={lineIdx}
                          className="text-sm leading-relaxed flex items-start gap-2.5 pt-2"
                        >
                          <span className="rounded-full bg-surface-field text-foreground shrink-0 mt-0.5 flex items-center justify-center h-5 w-5 text-[10px] font-bold">
                            {checkCount}
                          </span>
                          <span className="space-x-1">
                            <span className="font-bold text-foreground">
                              {heading}:
                            </span>{" "}
                            <span className="text-muted-foreground">
                              {description}
                            </span>
                          </span>
                        </p>
                      );
                    }

                    return (
                      <p
                        key={lineIdx}
                        className="font-semibold text-muted-foreground text-sm flex items-start gap-2.5 pt-2"
                      >
                        <span className="rounded-full bg-surface-field text-foreground shrink-0 mt-0.5 flex items-center justify-center h-5 w-5 text-[10px] font-bold">
                          {checkCount}
                        </span>
                        <span>{cleanLine}</span>
                      </p>
                    );
                  }

                  // Check for bullet items starting with •, *, -
                  if (
                    line.startsWith("•") ||
                    line.startsWith("*") ||
                    line.startsWith("-")
                  ) {
                    const cleanLine = line.replace(/^[•*-]\s+/, "");
                    return (
                      <div
                        key={lineIdx}
                        className="flex gap-2.5 items-start pl-4"
                      >
                        <span className="text-muted-foreground shrink-0 mt-1.5 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                        <span className="text-muted-foreground">
                          {cleanLine}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <p
                      key={lineIdx}
                      className="text-sm leading-relaxed text-muted-foreground"
                    >
                      {line}
                    </p>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
