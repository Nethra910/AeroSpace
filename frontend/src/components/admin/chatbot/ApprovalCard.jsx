import { chatApproval } from "./chatbotApi.js";

export default function ApprovalCard({
  threadId,
  approval,
  busy,
  onStart,
  onResult,
  onError,
}) {
  async function decide(approved) {
    const options = onStart();

    try {
      onResult(await chatApproval(approved, threadId, options));
    } catch (e) {
      onError(e);
    }
  }

  return (
    <div className="w-full shrink-0 overflow-hidden rounded-xl border border-amber-500/30 bg-[#0b111b] transition duration-200 ease-out starting:scale-95 starting:opacity-0 motion-reduce:transition-none">
      <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-semibold leading-6 text-amber-200">
        <span className="mb-1 flex items-center gap-2 text-xs text-amber-400">
          <span
            aria-hidden="true"
            className="size-2 animate-pulse rounded-full bg-amber-400 motion-reduce:animate-none"
          />
          Approval required
        </span>

        <p>{approval.reason}</p>
      </div>

      <div className="space-y-3 p-4">
        {approval.requests.map((request, index) => (
          <pre
            key={index}
            className="max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-[#263443] bg-[#070b12] p-3 font-mono text-xs leading-5 text-[#f2f5f7]"
          >
            {request.query ?? `Sample rows from: ${request.table_name}`}
          </pre>
        ))}

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => decide(false)}
            disabled={busy}
            className="flex-1 rounded-lg border border-[#263443] bg-[#111a26] px-4 py-2 text-sm font-semibold text-[#f2f5f7] transition hover:bg-[#1b2938] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            Reject
          </button>

          <button
            type="button"
            onClick={() => decide(true)}
            disabled={busy}
            className="flex-1 rounded-lg bg-[#61d6d1] px-4 py-2 text-sm font-semibold text-[#070b12] transition hover:bg-[#7de4df] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}
