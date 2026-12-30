import { z } from "zod";

const Env = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().int().default(3000),
  HOST: z.string().default("0.0.0.0"),
  /**
   * Set to "true" only behind a host's proxy, which is where the visitor's
   * address then comes from. Without it, everyone would share one rate limit.
   */
  TRUST_PROXY: z.stringbool().default(false),
});

export const readConfig = (env: NodeJS.ProcessEnv) => {
  const parsed = Env.safeParse(env);
  if (!parsed.success) {
    throw new Error(`Check the settings.\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
};
