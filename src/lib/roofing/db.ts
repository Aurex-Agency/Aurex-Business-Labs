import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";

const TableName = "AurexRoofingVideo";
const day = 86400000;
const lifetime = 90 * day;
let client: DynamoDBDocumentClient | undefined;
function database() {
  const roleArn = process.env.ABL_VIDEO_ROLE;
  if (!roleArn) throw Error("Missing video configuration");
  return (client ??= DynamoDBDocumentClient.from(
    new DynamoDBClient({
      region: "us-east-2",
      maxAttempts: 3,
      credentials: awsCredentialsProvider({ roleArn }),
      requestHandler: { requestTimeout: 4500, connectionTimeout: 2000 },
    }),
  ));
}
async function put(
  Item: Record<string, unknown>,
  ConditionExpression?: string,
) {
  try {
    await database().send(
      new PutCommand({
        TableName,
        Item,
        ConditionExpression,
        ...(Item.seq
          ? { ExpressionAttributeValues: { ":seq": Item.seq } }
          : {}),
      }),
    );
  } catch (e) {
    if (!(e instanceof Error && e.name === "ConditionalCheckFailedException"))
      throw e;
  }
}
export function visit({
  id,
  seq,
  ...snapshot
}: {
  id: string;
  seq: number;
  [k: string]: unknown;
}) {
  const started = Number(id.split(".")[0]);
  return put(
    {
      pk: "visit",
      sk: id,
      seq,
      started,
      updated: Date.now(),
      snapshot,
      expires: Math.floor((started + lifetime) / 1000),
    },
    "attribute_not_exists(pk) OR seq < :seq",
  );
}
export function sale(receipt: string, id: string | null) {
  return put(
    {
      pk: "sale",
      sk: receipt,
      id,
      paid: Date.now(),
      expires: Math.floor((Date.now() + lifetime) / 1000),
    },
    "attribute_not_exists(pk)",
  );
}
type Spend = { day: string; ad: string; cents: number };
export async function spend(rows: Spend[]) {
  for (let n = 0; n < rows.length; n += 12) {
    await Promise.all(
      rows
        .slice(n, n + 12)
        .map((r) => put({ pk: "spend", sk: r.day + "#" + r.ad, ...r })),
    );
  }
}
async function query(pk: string, range?: [string, string]) {
  const items: Record<string, unknown>[] = [];
  let cursor: Record<string, string> | undefined;
  do {
    const result = await database().send(
      new QueryCommand({
        TableName,
        ConsistentRead: true,
        ExclusiveStartKey: cursor,
        KeyConditionExpression:
          "pk = :pk" + (range ? " AND sk BETWEEN :lo AND :hi" : ""),
        ExpressionAttributeValues: {
          ":pk": pk,
          ...(range ? { ":lo": range[0], ":hi": range[1] } : {}),
        },
        ScanIndexForward: false,
      }),
    );
    items.push(...(result.Items || []));
    if (items.length > 3500) throw new RangeError("Shorten the date range");
    cursor = result.LastEvaluatedKey as Record<string, string> | undefined;
  } while (cursor);
  return items;
}
// Central midnight is always 05:00 or 06:00 UTC, including DST change days.
function midnight(date: string) {
  const six = Date.parse(date + "T06:00:00Z");
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    hourCycle: "h23",
  }).format(six);
  return six - Number(hour) * 3600000;
}
export async function report(from: string, to: string) {
  const earliest = Date.now() - lifetime;
  const start = Math.max(earliest, midnight(from));
  const end = midnight(
    new Date(Date.parse(to) + day).toISOString().slice(0, 10),
  );
  const [sessions, orders, costs] = await Promise.all([
    query("visit", [String(start), String(end)]),
    query("sale"),
    query("spend", [from, to + "~"]),
  ]);
  const paid = new Map<string, number>();
  let unmatched = 0;
  for (const o of orders) {
    if (Number(o.paid) < earliest) continue;
    if (o.id) paid.set(String(o.id), (paid.get(String(o.id)) || 0) + 1);
    else if (Number(o.paid) >= start && Number(o.paid) < end) unmatched++;
  }
  const visits = sessions.map(({ sk, started, updated, snapshot }) => {
    const id = String(sk),
      count = paid.get(id) || 0;
    paid.delete(id);
    return { id: id.slice(14, 22), started, updated, snapshot, orders: count };
  });
  for (const [id, count] of paid) {
    const time = Number(id.split(".")[0]);
    if (time >= start && time < end) unmatched += count;
  }
  return {
    visits,
    unmatched,
    spend: costs.map(({ day, ad, cents }) => ({ day, ad, cents })),
  };
}
