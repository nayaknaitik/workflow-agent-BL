import Link from "next/link";
import { QueryForm } from "@/components/QueryForm";

export default function HomePage() {
  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Beastlife Support Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Get help with your orders, payments, and products
          </p>
        </div>
        <Link
          className="inline-flex w-fit items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          href="/dashboard"
        >
          View dashboard
        </Link>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <QueryForm />
      </section>

      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-800">
          System Insights & Explanation
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-medium text-slate-700">Automation Opportunities</h3>
            <ul className="space-y-1 text-sm text-slate-600">
              <li>• Order Tracking → Automatically provide tracking links to users</li>
              <li>• Refund Requests → Guide users to initiate refund without human intervention</li>
              <li>• Payment Issues → Provide instant resolution steps</li>
              <li>• FAQs → AI-generated responses reduce repetitive queries</li>
              <li>• Low-confidence queries → Escalated to human support</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-slate-700">Tools & Technologies Used</h3>
            <ul className="space-y-1 text-sm text-slate-600">
              <li>• Frontend: Next.js + Tailwind CSS</li>
              <li>• Backend: Next.js API Routes (TypeScript)</li>
              <li>• AI Model: Groq (LLaMA 3)</li>
              <li>• Charts: Recharts</li>
              <li>• Data Storage: In-memory (prototype)</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-slate-700">System Workflow</h3>
            <pre className="overflow-x-auto rounded bg-slate-100 p-3 text-xs text-slate-700 font-mono">
{`User Query → API → AI Classification 
          → Data Storage → Dashboard → AI Response`}
            </pre>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-slate-700">Sample Queries</h3>
            <ul className="space-y-1 text-sm text-slate-600">
              <li>• "Where is my order?"</li>
              <li>• "I want a refund"</li>
              <li>• "Payment failed but money deducted"</li>
              <li>• "Product quality is not good"</li>
              <li>• "How do I cancel my subscription?"</li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h3 className="font-medium text-slate-700">Scalability Plan</h3>
            <div className="text-sm text-slate-600">
              <p className="mb-2 font-medium text-slate-700">Current Prototype:</p>
              <ul className="mb-3 list-disc pl-5 space-y-1">
                <li>Uses in-memory storage</li>
                <li>Single API processing</li>
              </ul>
              <p className="mb-2 font-medium text-slate-700">Future Improvements:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Database (MongoDB/PostgreSQL)</li>
                <li>Queue systems (Kafka/RabbitMQ)</li>
                <li>Caching frequent queries</li>
                <li>Microservices architecture</li>
                <li>Real-time analytics pipelines</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h3 className="font-medium text-slate-700">Trend Insight (Concept)</h3>
            <p className="text-sm text-slate-600">
              System can track issue trends over time (daily/weekly). Helps identify
              rising problems like delivery delays. Enables proactive business decisions.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
