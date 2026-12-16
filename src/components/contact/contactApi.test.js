import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nodemailer from "nodemailer";
import handler from "@/pages/api/contact";

vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn() },
}));

describe("contact reCAPTCHA verification", () => {
  const verify = vi.fn();
  const sendMail = vi.fn();
  const fakeSecret = "local-test-secret";

  async function submit(captchaToken) {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    await handler({
      method: "POST",
      body: { name: "Test", email: "test@example.com", message: "Test", locale: "fr", captchaToken },
    }, res);
    return res;
  }

  beforeEach(() => {
    vi.stubEnv("RECAPTCHA_SECRET", fakeSecret);
    vi.stubGlobal("fetch", verify);
    nodemailer.createTransport.mockReturnValue({ sendMail });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  it("blocks sending when the secret is missing", async () => {
    vi.stubEnv("RECAPTCHA_SECRET", undefined);
    const res = await submit("token");
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({ code: "CONTACT_PROTECTION_UNAVAILABLE" });
    expect(verify).not.toHaveBeenCalled();
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it.each([undefined, "", "   ", {}])("rejects a missing or malformed token (%j)", async (token) => {
    const res = await submit(token);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(verify).not.toHaveBeenCalled();
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it.each(["invalid-input-response", "timeout-or-duplicate"])("rejects tokens refused by Google (%s)", async (code) => {
    verify.mockResolvedValue(Response.json({ success: false, "error-codes": [code] }));
    const res = await submit("rejected-token");
    expect(res.status).toHaveBeenCalledWith(400);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("blocks sending if Google rejects the secret", async () => {
    verify.mockResolvedValue(Response.json({ success: false, "error-codes": ["invalid-input-secret"] }));
    const res = await submit("token");
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({ code: "CONTACT_PROTECTION_UNAVAILABLE" });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("blocks sending if Google is unreachable", async () => {
    verify.mockRejectedValue(new Error("Connection failed"));
    const res = await submit("token");
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({ code: "CONTACT_PROTECTION_UNAVAILABLE" });
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it("posts the credentials in the request body and sends after verification", async () => {
    verify.mockResolvedValue(Response.json({ success: true }));
    const res = await submit("valid-test-token");
    const [[url, options]] = verify.mock.calls;
    expect(url).toBe("https://www.google.com/recaptcha/api/siteverify");
    expect(options.method).toBe("POST");
    expect(options.body.get("secret")).toBe(fakeSecret);
    expect(options.body.get("response")).toBe("valid-test-token");
    expect(sendMail).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("reports an error if the mail transport fails after verification", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    verify.mockResolvedValue(Response.json({ success: true }));
    sendMail.mockRejectedValue(new Error("SMTP failure"));
    const res = await submit("valid-test-token");
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Erreur lors de l'envoi de l'e-mail." });
  });
});
