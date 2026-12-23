import { ref } from "vue";
import type { innerMediaRecord, mediaRecord, mediaWithHistory, statsResponse } from "./types";

const BASE_URL = import.meta.env.VITE_API_BACKEND_URL;

function useApi() {
  const data = ref<unknown>(null);
  const error = ref<unknown>(null);
  const loading = ref(false);

  // T is the response shape the caller expects. It isn't checked at runtime,
  // so keep the types in ./types in step with what the backend returns.
  async function request<T>(method: string, path: string, body?: object): Promise<T> {
    loading.value = true;
    error.value = null;

    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
      const json = (await res.json()) as T;
      data.value = json;
      return json;
    } catch (e) {
      error.value = e;
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return {
    data,
    error,
    loading,
    get: <T>(path: string) => request<T>("GET", path),
    post: <T>(path: string, body: object) => request<T>("POST", path, body),
    patch: <T>(path: string, body: object) => request<T>("PATCH", path, body),
    del: <T>(path: string) => request<T>("DELETE", path),
  };
}

export function backendAPIRoutes() {
  const api = useApi();
  return {
    ...api,
    fetchMedia: () => api.get<mediaRecord[]>("media"),
    fetchStats: () => api.get<statsResponse>("stats"),
    /** Every watch / read of a title */
    fetchHistory: (media: innerMediaRecord) =>
      api.get<mediaWithHistory>(`${media.type}/${encodeURIComponent(media.externalId)}?include=history`),
    fetchCustom: <T>(custom: string) => api.get<T>(custom),
  };
}
