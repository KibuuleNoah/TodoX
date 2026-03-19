import { Client, TablesDB } from "appwrite";

const config = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT,
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
  tableTaskId: import.meta.env.VITE_APPWRITE_TABLE_TASK,
  // storageId: import.meta.env.VITE_APPWRITE_STORAGE_ID,
  // userCollectionId: import.meta.env.VITE_APPWRITE_USER_COLLECTION_ID,
};

const client = new Client();

client.setEndpoint(config.endpoint);
client.setProject(config.projectId);

const db = new TablesDB(client);

export { client, db, config };
