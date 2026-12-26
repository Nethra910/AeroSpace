import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const style =
  (Tag, className) =>
  ({ node, ...props }) => <Tag {...props} className={className} />;

const markdownStyles = {
  h1: style("h2", "mb-2 mt-4 text-lg font-semibold first:mt-0"),
  h2: style("h3", "mb-2 mt-4 text-base font-semibold first:mt-0"),
  h3: style("h4", "mb-1 mt-3 font-semibold first:mt-0"),
  p: style("p", "my-2 first:mt-0 last:mb-0"),
  ul: style("ul", "my-2 list-disc space-y-1 pl-5"),
  ol: style("ol", "my-2 list-decimal space-y-1 pl-5"),
  a: style(
    "a",
    "font-medium text-[#61d6d1] underline underline-offset-2 transition-colors hover:text-[#8ce8e3]",
  ),
  code: style(
    "code",
    "rounded bg-[#263443] px-1 py-0.5 font-mono text-[12px] text-[#a5e8e4]",
  ),
  table: style(
    "table",
    "my-3 w-full border-collapse bg-[#0b111b] text-left text-xs leading-6",
  ),
  th: style(
    "th",
    "border border-[#263443] bg-[#111a26] px-2 py-1.5 font-semibold",
  ),
  td: style("td", "border border-[#263443] px-2 py-1.5 tabular-nums"),
  pre: style(
    "pre",
    "my-3 max-w-full overflow-x-auto rounded-lg border border-[#263443] bg-[#0b111b] p-3 text-xs leading-5 [&_code]:bg-transparent [&_code]:p-0",
  ),
};

export default function Message({ role, content, streaming }) {
  if (role === "status" || role === "error") {
    return (
      <p
        role={role === "error" ? "alert" : "status"}
        className={
          role === "error"
            ? "rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-center text-sm text-red-200"
            : "text-center text-sm text-slate-400"
        }
      >
        {content}

        {role === "status" && (
          <span aria-hidden="true" className="ml-2 inline-flex gap-1">
            {["", "[animation-delay:150ms]", "[animation-delay:300ms]"].map(
              (delay) => (
                <span
                  key={delay}
                  className={`size-1.5 animate-bounce rounded-full bg-[#61d6d1] motion-reduce:animate-none ${delay}`}
                />
              ),
            )}
          </span>
        )}
      </p>
    );
  }

  const mine = role === "user";

  return (
    <div
      data-role={role}
      className={`max-w-[90%] min-w-0 shrink-0 overflow-x-auto break-words rounded-2xl px-4 py-3 text-sm leading-7 transition duration-300 ease-out motion-reduce:transition-none starting:translate-y-2 starting:opacity-0 sm:max-w-[85%] ${
        mine
          ? "self-end whitespace-pre-wrap rounded-br-md bg-[#61d6d1] text-[#070b12]"
          : "self-start rounded-bl-md bg-[#111a26] text-[#f2f5f7]"
      }`}
    >
      {mine ? (
        content
      ) : (
        <div
          className={
            streaming
              ? "[&>:last-child]:after:ml-1 [&>:last-child]:after:inline-block [&>:last-child]:after:h-4 [&>:last-child]:after:w-1.5 [&>:last-child]:after:align-middle [&>:last-child]:after:bg-[#61d6d1] [&>:last-child]:after:content-[''] [&>:last-child]:after:animate-blink motion-reduce:[&>:last-child]:after:animate-none"
              : undefined
          }
        >
          <Markdown remarkPlugins={[remarkGfm]} components={markdownStyles}>
            {content}
          </Markdown>
        </div>
      )}
    </div>
  );
}
