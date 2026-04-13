import {
  array,
  base64,
  GenericSchema,
  InferOutput,
  literal,
  maxLength,
  minLength,
  object,
  optional,
  picklist,
  pipe,
  regex,
  string,
  union,
} from "valibot";
import { uuidSchema } from "@flender/deno-utils/validator";

type SchemaExtract<T extends GenericSchema> = InferOutput<T>;

const TextContextSchema = object({
  type: literal("text"),
  content: string(),
});

const B64FileContextSchema = object({
  type: literal("file_b64"),
  content: string(),
});

const ArrayContextSchema = object({
  type: literal("array"),
  context: string(),
});

const DataContextSchema = union([
  TextContextSchema,
  B64FileContextSchema,
  ArrayContextSchema,
]);

export const ConversationRequestSchema = object({
  message: string(),
  key_conversation: optional(uuidSchema),
  context: optional(array(DataContextSchema)),
});

const TextResponseDataSchema = object({
  type: literal("text"),
  content: string(),
});

const B64GeneratedFileResponseDataSchema = object({
  type: literal("generated_file_b64"),
  filename: pipe(
    string(),
    minLength(1),
    maxLength(255),
    regex(/\.(docx|pdf|xlsx|png|jpg)$/i, "Extension non supportée"),
  ),
  data: pipe(
    string(),
    base64(),
  ),
  mime_type: picklist([
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/pdf",
    "image/png",
    "image/jpeg",
  ]),
});

const ResponseDataSchema = union([
  TextResponseDataSchema,
  B64GeneratedFileResponseDataSchema,
]);

export const ConversationResponseSchema = object({
  id: string(),
  results: array(ResponseDataSchema),
});

export type DataContext = SchemaExtract<typeof DataContextSchema>;

export type ConversationRequest = SchemaExtract<
  typeof ConversationRequestSchema
>;
export type ConversationResponse = SchemaExtract<
  typeof ConversationResponseSchema
>;
