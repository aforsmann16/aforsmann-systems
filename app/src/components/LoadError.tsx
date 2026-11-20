// S3-AC12: the error state from design/flow.md, with a Try again button.
export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="px-4 py-10 text-center">
      <p className="mb-4">We couldn&apos;t load the dogs. Check your connection and try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
