import nodemailer from "nodemailer";

function getEmailConfiguration() {
  const host = process.env.SMTP_HOST;
  const from = process.env.SMTP_FROM;
  const appUrl = process.env.APP_URL;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secureValue = process.env.SMTP_SECURE;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;

  if (
    !host ||
    !from ||
    !appUrl ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    (secureValue !== undefined && secureValue !== "true" && secureValue !== "false") ||
    Boolean(user) !== Boolean(password) ||
    /[\r\n]/.test(from)
  ) {
    throw new Error("Password reset SMTP configuration is incomplete or invalid.");
  }

  const baseUrl = new URL(appUrl);
  if (
    !["http:", "https:"].includes(baseUrl.protocol) ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.search ||
    baseUrl.hash ||
    (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:")
  ) {
    throw new Error("APP_URL must be a valid HTTPS application URL in production.");
  }

  return {
    host,
    port,
    secure: secureValue === undefined ? port === 465 : secureValue === "true",
    from,
    baseUrl,
    auth: user && password ? { user, pass: password } : undefined,
  };
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const configuration = getEmailConfiguration();
  const resetUrl = new URL("/reset-password", configuration.baseUrl);
  resetUrl.searchParams.set("token", token);

  const transporter = nodemailer.createTransport({
    host: configuration.host,
    port: configuration.port,
    secure: configuration.secure,
    auth: configuration.auth,
  });

  await transporter.sendMail({
    from: configuration.from,
    to: email,
    subject: "Reset your HR Cabs password",
    text: [
      "We received a request to reset the password for your HR Cabs account.",
      "",
      `Use this link within 30 minutes: ${resetUrl.toString()}`,
      "",
      "If you did not request a password reset, you can ignore this email.",
    ].join("\n"),
  });
}
