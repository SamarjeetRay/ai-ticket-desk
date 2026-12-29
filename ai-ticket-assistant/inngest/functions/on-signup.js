import { inngest } from "../client.js";
import User from "../../models/user.js";
import { NonRetriableError } from "inngest";

export const onUserSignup = inngest.createFunction(
  { id: "on-user-signup", retries: 2 },
  { event: "user/signup" },
  async ({ event, step }) => {
    try {
      const { email } = event.data;
      await step.run("get-user-email", async () => {
        const userObject = await User.findOne({ email });
        if (!userObject) {
          throw new NonRetriableError("User no longer exists in our database");
        }
        return userObject;
      });

      return { success: true };
    } catch (error) {
      console.error("❌ Error running step", error.message);
      throw error;
    }
  }
);
