import type { DirectoryFaq as Faq } from '@/lib/seo';

export function DirectoryFaq({ faqs }: { faqs: Faq[] }) {
    if (faqs.length === 0) return null;
    return (
        <section className="mt-12 border-t pt-8">
            <h2 className="text-xl font-bold mb-4">よくある質問</h2>
            <div className="space-y-4">
                {faqs.map((faq) => (
                    <div key={faq.question} className="rounded-2xl border bg-slate-50/70 p-4">
                        <h3 className="font-semibold text-slate-800">{faq.question}</h3>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
