import { ConsoleService } from "~/integrations/emailService/ConsoleService";
import { emailService } from "~/integrations/emailService";

// Lets the e2e tests read the link that would have been emailed.
// It hands out account links, so it only exists when NODE_ENV is "test".
export function GET({ request }: { request: Request }) {
    if (process.env.NODE_ENV !== "test" || !(emailService instanceof ConsoleService))
        return new Response("Not Found", { status: 404 })

    const email = new URL(request.url).searchParams.get("email")
    const sent = emailService.sentEmails.findLast(e => e.to === email && e.id === "email-verification")
    const link = sent?.text?.match(/https?:\/\/\S+/)?.[0]

    return link ? new Response(link) : new Response("Not Found", { status: 404 })
}
