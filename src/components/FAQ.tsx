import { faqs } from "@/data/site";

export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-16 bg-surface py-16 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight max-lg:text-balance sm:text-4xl">
          Frequently asked questions
        </h2>

        <div className="mt-10 flex flex-col gap-3 sm:mt-12">
          {/*
            Phones and tablets: the padding sits on the summary so the whole row is the tap target.
            lg+: the original box (padding on the card, bare summary and answer) is kept as it was.
          */}
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-border bg-background transition-colors open:border-primary/40 hover:border-muted/40 open:hover:border-primary/40 lg:px-6 lg:py-4 lg:open:pb-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 text-left text-[15px] leading-snug font-semibold sm:px-6 sm:text-base lg:rounded-none lg:p-0 lg:leading-6 [&::-webkit-details-marker]:hidden">
                {faq.question}
                <svg
                  viewBox="0 0 20 20"
                  className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-45"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 4v12M4 10h12"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6 sm:pb-6 lg:mt-3 lg:px-0 lg:pb-0">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
