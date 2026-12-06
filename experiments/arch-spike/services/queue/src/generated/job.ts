// GENERATED: contracts/job.schema.json -> json-schema-to-typescript. Do not edit by hand.

/**
 * A job as a worker receives it after starting it (columns returned by services/queue/sql/start.sql and claim-fair.sql). Shared by TypeScript and Python workers; types are generated from this file.
 */
export interface StartedJob {
  /**
   * Job id (bigint carried as a decimal string).
   */
  id: string;
  /**
   * Tenant from trusted server context.
   */
  tenant_id: string;
  /**
   * Provider store, when the job belongs to one.
   */
  store_id: string | null;
  /**
   * Job type, e.g. sync or compute.
   */
  kind: string;
  /**
   * Job input; never contains secrets or personal data.
   */
  payload: {
    [k: string]: unknown;
  };
  /**
   * Starts so far, including this one.
   */
  attempts: number;
  max_attempts: number;
  /**
   * Last progress saved with the data it describes, or null.
   */
  checkpoint: {
    [k: string]: unknown;
  } | null;
}
