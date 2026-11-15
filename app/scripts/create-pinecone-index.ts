import { Pinecone } from "@pinecone-database/pinecone";

async function main() {
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

  await pc.createIndexForModel({
    name: "mockmind-records", // new name, so it doesn't clash with the old index
    cloud: "aws",
    region: "us-east-1",
    embed: {
      model: "llama-text-embed-v2",
      fieldMap: { text: "chunk_text" }, // the field you send in upsertRecords
    },
    waitUntilReady: true,
  });

  console.log("Index created");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});