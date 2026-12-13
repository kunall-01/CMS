import { z } from "zod";
import { activitySchema, reportSchema } from "@/data/models/report/report.model";
import { request } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

export const reportRepository = {
  async teamReport(teamId: string, days: number) {
    return (await request(ENDPOINTS.report(teamId, days), z.object({ report: reportSchema })))
      .report;
  },

  async activity(teamId: string, limit = 30) {
    return (
      await request(ENDPOINTS.activity(teamId, limit), z.object({ activity: z.array(activitySchema) }))
    ).activity;
  },
};
