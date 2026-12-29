import { inngest } from "../client.js";
import Ticket from "../../models/ticket.js";
import User from "../../models/user.js";
import { NonRetriableError } from "inngest";
import analyzeTicket from "../../utils/ai.js";

export const onTicketCreated = inngest.createFunction(
  {
    id: "on-ticket-created",
    retries: 2,
    concurrency: { limit: 1 },
  },
  { event: "ticket/created" },
  async ({ event, step }) => {
    try {
      const { ticketId } = event.data;

      //fetch ticket from DB
      const ticket = await step.run("fetch-ticket", async () => {
        const ticketObject = await Ticket.findById(ticketId);
        if (!ticketObject) {
          throw new NonRetriableError("Ticket not found");
        }
        return ticketObject;
      });

      await step.run("update-ticket-status", async () => {
        await Ticket.findByIdAndUpdate(ticket._id, { status: "TODO" });
      });

      const aiResponse = await step.run("gemini-triage", async () => {
        return await analyzeTicket(ticket);
      });

      const relatedskills = await step.run("ai-processing", async () => {
        let skills = [];
        if (aiResponse) {
          const normalizedSkills = Array.isArray(aiResponse.relatedSkills)
            ? aiResponse.relatedSkills.filter(Boolean)
            : [];
          await Ticket.findByIdAndUpdate(ticket._id, {
            priority: !["low", "medium", "high"].includes(aiResponse.priority)
              ? "medium"
              : aiResponse.priority,
            helpfulNotes: aiResponse.helpfulNotes,
            status: "IN_PROGRESS",
            relatedSkills: normalizedSkills,
          });
          skills = normalizedSkills;
        }
        return skills;
      });

      await step.run("assign-moderator", async () => {
        let user = null;
        if (relatedskills.length > 0) {
          const escapedSkills = relatedskills.map((skill) =>
            skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          );
          user = await User.findOne({
            role: "moderator",
            skills: {
              $elemMatch: {
                $regex: escapedSkills.join("|"),
                $options: "i",
              },
            },
          });
        }
        if (!user) {
          user = await User.findOne({
            role: "admin",
          });
        }
        await Ticket.findByIdAndUpdate(ticket._id, {
          assignedTo: user?._id || null,
        });
        return user;
      });

      return { success: true };
    } catch (err) {
      console.error("❌ Error running the step", err.message);
      throw err;
    }
  }
);
