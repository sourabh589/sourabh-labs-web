import { describe, it, expect } from "vitest";
import { appSchema, contactSchema } from "@/lib/validations/schemas";
import { parseGitHubRepo } from "@/lib/github";

describe("Sourabh Labs validations", () => {
  it("accepts a valid app payload", () => {
    const res = appSchema.safeParse({
      name: "MUSE Music",
      slug: "muse-music",
      shortDescription: "Offline-first Android music player built with Jetpack Compose.",
      fullDescription: "Full description with enough detail to pass validation cleanly.",
      platform: "ANDROID",
      status: "PUBLISHED",
    });
    expect(res.success).toBe(true);
  });

  it("rejects contact form submissions when honeypot is filled", () => {
    const res = contactSchema.safeParse({
      name: "Bot",
      email: "bot@example.com",
      subject: "Spam",
      body: "Buy cheap links right now!",
      website: "https://spam.example",
      turnstileToken: "token",
    });
    expect(res.success).toBe(false);
  });

  it("parses GitHub owner and repo cleanly", () => {
    expect(parseGitHubRepo("https://github.com/sourabh589/MUSE-Music")).toEqual({
      owner: "sourabh589",
      repo: "MUSE-Music",
    });
  });
});
