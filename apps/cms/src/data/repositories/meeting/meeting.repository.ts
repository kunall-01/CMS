import { z } from "zod";
import {
  meetingRoomSchema,
  meetingSchema,
  standupSchema,
  type StandupInput,
} from "@/data/models/meeting/meeting.model";
import { request } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

export const meetingRepository = {
  room(teamId: string) {
    return request(ENDPOINTS.meetingRoom(teamId), meetingRoomSchema);
  },

  async start(teamId: string) {
    return (
      await request(ENDPOINTS.meetingStart(teamId), z.object({ meeting: meetingSchema }), {
        method: "POST",
      })
    ).meeting;
  },

  async end(teamId: string) {
    return (
      await request(ENDPOINTS.meetingEnd(teamId), z.object({ meeting: meetingSchema }), {
        method: "POST",
      })
    ).meeting;
  },

  async postStandup(teamId: string, input: StandupInput) {
    return (
      await request(ENDPOINTS.standups(teamId), z.object({ updates: z.array(standupSchema) }), {
        method: "POST",
        body: input,
      })
    ).updates;
  },
};
