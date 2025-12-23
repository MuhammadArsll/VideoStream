import axios from "axios";

const STORAGE = process.env.STORAGE_MGMT_URL;
const USAGE = process.env.USAGE_MNTR_URL;
const LOGGING = process.env.LOGGING_URL;

export async function checkStorage(user_id, bytes) {
  return (await axios.post(`${STORAGE}/storage/can-reserve`, { user_id, bytes })).data;
}

export async function addStorage(user_id, bytes) {
  await axios.post(`${STORAGE}/storage/commit-add`, { user_id, bytes });
}

export async function subtractStorage(user_id, bytes) {
  await axios.post(`${STORAGE}/storage/commit-subtract`, { user_id, bytes });
}

export async function consumeBandwidth(user_id, bytes) {
  await axios.post(`${USAGE}/usage/consume`, { user_id, bytes });
}

export async function logEvent(data) {
  try { await axios.post(`${LOGGING}/logs`, data); }
  catch { console.log("Logging failed"); }
}
