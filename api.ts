import ky from "ky";
import { FromSchema, JSONSchema } from "@flender/deno-utils/json_schema";
import { request_json, safe_request } from "@flender/deno-utils/api";
import { read_b64_of_file } from "@flender/deno-utils/file";
import { ConversationRequest, ConversationResponseSchema } from "./schema.ts";

export function create_client({ base_url }: { base_url: string }) {
  const client = ky.create({
    prefixUrl: base_url,
    timeout: 20000,
  });
  return {
    conversation: {
      standard: ({ message, key_conversation, context }: ConversationRequest) =>
        request_json(
          client.post("ai/agent", {
            json: {
              message,
              key_conversation,
              context,
            },
          }).json(),
          ConversationResponseSchema,
        ),
      stream: {},
    },
    extract_schema: <T extends JSONSchema>(schema: T) =>
      safe_request(
        client.post("extract_schema", {
          json: schema,
        }).json<FromSchema<T>>(),
      ),
    clauses: {
      rse: (file: File) =>
        read_b64_of_file(file)
          .andThen((b64) =>
            request_json(
              client.post("clause/rse", {
                json: [
                  { type: "file_b64", content: b64 },
                ],
              }).json(),
              ConversationResponseSchema,
            )
          ),
    },
  };
}
